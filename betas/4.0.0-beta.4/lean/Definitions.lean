/- STDO 4.0 decision support, revision 1. Review example only.
   Lean 4.35.0. Run with lean Definitions.lean. No external packages.
   Each application fixes its basis, question, population and horizon.
   possible, meaning, authorised, justified, cost and allowance are inputs.
   The examples do not establish the completeness or truth of those inputs. -/
namespace STDO.DecisionSupport

-- Risk is a relation between possible histories and joint losses.
-- Indexing the losses by interest keeps e.g. two people's harms separate.
structure Exposure (History Interest Loss : Type) where
  possible : History → Prop
  loss : History → Interest → Loss

def risk {H I L : Type} (r : Exposure H I L) (h : H) (v : I → L) : Prop :=
  r.possible h ∧ v = r.loss h

def exposed {H I L : Type} (r : Exposure H I L) (bad : (I → L) → Prop) : Prop :=
  ∃ h v, risk r h v ∧ bad v

-- This is one possible appetite policy. A different policy may rely on
-- a separately justified probability model. No such model is assumed here.
def withinLimit {H I L : Type} (r : Exposure H I L)
    (bad : (I → L) → Prop) : Prop :=
  (∃ h, r.possible h) ∧ ∀ h, r.possible h → ¬ bad (r.loss h)

theorem within_excludes_exposure {H I L : Type} (r : Exposure H I L)
    (bad : (I → L) → Prop) (ok : withinLimit r bad) : ¬ exposed r bad := by
  rintro ⟨h, v, ⟨hp, rfl⟩, violation⟩
  exact ok.2 h hp violation

-- A disagreement needs two distinct material answers, not two labels.
def answers {I D : Type} (live : I → Prop) (meaning : I → D) (d : D) : Prop :=
  ∃ i, live i ∧ meaning i = d

def ambiguous {D : Type} (a : D → Prop) : Prop :=
  ∃ x y, a x ∧ a y ∧ x ≠ y

def removed {D : Type} (a b : D → Prop) (x : D) : Prop :=
  a x ∧ ¬ b x

-- One candidate bounded test for a new method obligation.
-- justified requires a warrant for excluding EACH discarded answer.
-- Missing authority, an empty remainder and a mere duplicate all fail.
def proportionate {D K : Type} (a b : D → Prop) (authorised : Prop)
    (justified : D → Prop) (cost : K → Nat)
    (allowance : (D → Prop) → K → Nat) : Prop :=
  authorised ∧
  (∃ x, b x) ∧
  (∀ x, b x → a x) ∧
  (∃ x, removed a b x) ∧
  (∀ x, removed a b x → justified x) ∧
  (∀ k, cost k ≤ allowance (removed a b) k)

theorem proportionate_requires_ambiguity {D K : Type} {a b : D → Prop}
    {auth : Prop} {why : D → Prop} {c : K → Nat}
    {budget : (D → Prop) → K → Nat}
    (p : proportionate a b auth why c budget) : ambiguous a := by
  obtain ⟨_, ⟨x, bx⟩, sub, ⟨y, ay, nby⟩, _, _⟩ := p
  exact ⟨x, y, sub x bx, ay, fun eq => nby (eq ▸ bx)⟩

theorem duplicate_fails {D K : Type} (a : D → Prop) (auth : Prop)
    (why : D → Prop) (c : K → Nat) (budget : (D → Prop) → K → Nat) :
    ¬ proportionate a a auth why c budget := by
  rintro ⟨_, _, _, ⟨x, ax, nax⟩, _, _⟩
  exact nax ax

-- The fixture starts with "confirm by noon". Both readings are initially
-- available. The competent owner then specifies delivery. The answers are
-- criteria, true = require delivery and false = accept submission.
def initial := answers (fun _ : Bool => True) (fun i => i)
def delivery (d : Bool) := d = true
def oneJoin (_ : Bool → Prop) (_ : Unit) := 1

theorem two_readings : ambiguous initial := by
  exact ⟨true, false, ⟨true, trivial, rfl⟩, ⟨false, trivial, rfl⟩, by decide⟩

theorem one_reading : ¬ ambiguous delivery := by
  rintro ⟨x, y, hx, hy, ne⟩
  exact ne (hx.trans hy.symm)

theorem two_labels_one_answer :
    ¬ ambiguous (answers (fun _ : Bool => True) (fun _ => true)) := by
  rintro ⟨_, _, ⟨_, _, rfl⟩, ⟨_, _, rfl⟩, ne⟩
  exact ne rfl

theorem clarification_fits :
    proportionate initial delivery True (fun d => d = false)
      (fun _ => 1) oneJoin := by
  refine ⟨trivial, ⟨true, rfl⟩, fun x _ => ⟨x, trivial, rfl⟩,
    ⟨false, ⟨false, trivial, rfl⟩, (by decide : false ≠ true)⟩, ?_, fun _ => Nat.le_refl _⟩
  intro d removedD
  cases d with
  | false => rfl
  | true => exact False.elim (removedD.2 rfl)

theorem two_joins_exceed :
    ¬ proportionate initial delivery True (fun d => d = false)
      (fun _ => 2) oneJoin := by
  rintro ⟨_, _, _, _, _, fits⟩
  exact (by decide : ¬ (2 ≤ 1)) (fits ())

-- A missed delivery remains possible even under a unique interpretation.
-- History true = late. There is one interest in this small projection.
def notice : Exposure Bool Unit Bool :=
  ⟨fun _ => True, fun late _ => late⟩

theorem clear_and_exposed :
    ¬ ambiguous delivery ∧ exposed notice (fun v => v () = true) := by
  exact ⟨one_reading, true, notice.loss true, ⟨trivial, rfl⟩, rfl⟩

-- Shared capacity. Each proposed batch has exactly one resulting count.
def queue (added : Nat) : Exposure Unit Unit Nat :=
  ⟨fun _ => True, fun _ _ => 9 + added⟩

def excess (v : Unit → Nat) := 10 < v ()

theorem two_individual_checks_do_not_compose :
    withinLimit (queue 1) excess ∧ ¬ withinLimit (queue (1 + 1)) excess := by
  constructor
  · exact ⟨⟨(), trivial⟩, fun _ _ => (by decide : ¬ (10 < 10))⟩
  · intro joint
    exact joint.2 () trivial (by decide : 10 < 11)

-- A finite likelihood example. Counts in 400 equally weighted histories
-- are ordered both fail, first only, second only, neither. Each channel
-- fails in 20 histories. The cap for this example is 4 in 400.
def margins (both first second neither : Nat) : Prop :=
  both + first + second + neither = 400 ∧
  both + first = 20 ∧ both + second = 20

theorem overlap_upper {both first second neither : Nat}
    (m : margins both first second neither) : both ≤ 20 :=
  m.2.1 ▸ Nat.le_add_right both first

theorem same_margins_opposite_decisions :
    (margins 0 20 20 360 ∧ 0 ≤ 4) ∧
    (margins 1 19 19 361 ∧ 1 ≤ 4) ∧
    (margins 20 0 0 380 ∧ ¬ 20 ≤ 4) := by
  unfold margins
  decide

-- A broader appetite cannot supply a missing mandatory condition.
def eligible (mandatory appetite reserved : Prop) : Prop :=
  mandatory ∧ appetite ∧ reserved

theorem no_waiver {mandatory : Prop} (stop : ¬ mandatory)
    (appetite reserved : Prop) : ¬ eligible mandatory appetite reserved :=
  fun admitted => stop admitted.1

end STDO.DecisionSupport
