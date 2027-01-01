import STDO.Foundations

namespace Multiverse.Selection

-- Context and owner are supplied by the caller for ONE open history.
-- No project-wide identity can be recovered from the display name.
structure Occurrence where
  run : Nat
  index : Nat
  step : String
  producer : String
  deriving DecidableEq

structure Subject where
  application : STDO.Ref String
  instanceId : Option String
  model : Option (STDO.Ref String)
  occurrence : Option Occurrence
  deriving DecidableEq

inductive Perspective where
  | world | systems | timeline

structure Viewer where
  subject : Subject
  perspective : Perspective
  zoom : Nat
  position : Int × Int

inductive Inspect where
  | perspective (p : Perspective)
  | zoom (z : Nat)
  | pan (point : Int × Int)

def change (v : Viewer) : Inspect → Viewer
  | .perspective p => {v with perspective := p}
  | .zoom z => {v with zoom := z}
  | .pan p => {v with position := p}

-- Inspection has no edit or evaluation constructor. Test the actual binding separately.
theorem preserves (moves : List Inspect) (v : Viewer) :
    (moves.foldl change v).subject = v.subject := by
  induction moves generalizing v with
  | nil => rfl
  | cons move rest ih =>
    rw [List.foldl_cons, ih]
    cases move <;> rfl

-- A candidate reduction keeps the application and step but drops the run.
def visible (app : STDO.Ref String) (o : Occurrence) :=
  (app, o.index, o.step, o.producer)

theorem runIsMaterial (app : STDO.Ref String) (o : Occurrence) :
    ¬ ∃ recover : (STDO.Ref String × Nat × String × String) → Nat,
      ∀ event : Occurrence, recover (visible app event) = event.run := by
  rintro ⟨recover, h⟩
  have h0 := h {o with run := 0}
  have h1 := h {o with run := 1}
  exact Nat.zero_ne_one (h0.symm.trans h1)

-- Equal local names at different revisions cannot establish the same subject.
theorem revisionIsMaterial (a b : Subject)
    (different : a.application.revision ≠ b.application.revision) : a ≠ b := by
  intro same
  exact different (congrArg (fun s => s.application.revision) same)

-- Within one application's history the greatest issued revision survives
-- navigation and undo. The selected revision alone can go backwards.
def nextRevision (selected issued : Nat) : Nat := max selected issued + 1

theorem newerThanSelected (selected issued : Nat) :
    selected < nextRevision selected issued := by
  unfold nextRevision
  omega

theorem noReuseAfterUndo (restored issued previous : Nat) (h : previous ≤ issued) :
    previous ≠ nextRevision restored issued := by
  unfold nextRevision
  omega

end Multiverse.Selection
