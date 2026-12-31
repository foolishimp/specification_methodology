import STDO.Common

/- T-041. The caller supplies the required path, the authentic evidence, and the
   current authority decision. The scope and clocks here are fictional. -/
namespace Multiverse
open STDO STDO.Reliance CategoryTheory WorldModel WorldModel.ODD

structure Scope where
  principal : String
  role : String
  instanceId : String
  branch : String
  subject : String
  revision : String
  deriving DecidableEq, Lean.FromJson

structure Row where
  scope : Scope
  label : String
  observed : Nat
  known : Nat
  recorded : Nat
  deriving Lean.FromJson

structure Query where
  scope : Scope
  current : Bool
  cut : Nat
  need : List String
  rows : List Row
  deriving Lean.FromJson

def Row.evidence (r : Row) : Observation Scope Nat :=
  { key := ⟨r.scope, r.label, ⟨"Supply", "Harbour", r.scope.revision, "r7"⟩⟩
    sourceRevision := r.scope.revision, locator := r.label,
    value := r.recorded, observed := r.observed, known := r.known }

/-- A consumer may rely on a subclaim only at the consumer's own knowledge
    horizon. Every subsequent edge can tighten that horizon. -/
def supported (s : Scope) : Nat → List Row → Bool
  | _, [] => true
  | bound, r :: rest =>
    let e := r.evidence
    decide (e.key.scope = s ∧ e.observed ≤ e.known ∧ e.known ≤ r.recorded ∧
            r.recorded ≤ bound) && supported s e.known rest

theorem every_link {s : Scope} {bound : Nat} {rows : List Row}
    (h : supported s bound rows = true) (r : Row) (mem : r ∈ rows) :
    r.scope = s ∧ r.observed ≤ r.known ∧ r.known ≤ r.recorded ∧ r.recorded ≤ bound := by
  induction rows generalizing bound with
  | nil => simp at mem
  | cons a tail ih =>
    simp only [supported, Row.evidence, Bool.and_eq_true] at h
    have valid := of_decide_eq_true h.1
    rcases List.mem_cons.mp mem with eq | inside
    · subst r
      exact valid
    · obtain ⟨sc, obs, known, earlier⟩ := ih h.2 inside
      exact ⟨sc, obs, known, earlier.trans (valid.2.2.1.trans valid.2.2.2)⟩

def witnessed (q : Query) : Bool :=
  !q.need.isEmpty && decide (q.rows.map Row.label = q.need) && supported q.scope q.cut q.rows

def Row.fact (r : Row) : Fact (String × Nat) Nat (Observation Scope Nat) :=
  ⟨(r.scope.instanceId, r.observed), r.known, r.evidence⟩

theorem visible_at_decision {q : Query} {r : Row} (mem : r ∈ q.rows)
    (ok : witnessed q = true) : r.fact.visible q.cut := by
  have valid := every_link (Bool.and_eq_true _ _ |>.mp ok).2 r mem
  exact valid.2.2.1.trans valid.2.2.2

theorem late_link {q : Query} {r : Row} (mem : r ∈ q.rows) (later : q.cut < r.known) :
    witnessed q = false := by
  apply Bool.eq_false_iff.mpr
  intro h
  exact Nat.not_lt_of_ge (visible_at_decision mem h) later

-- The first step checks present authority. A refused read discloses no finding.
def access : GraphVector String := ⟨{"request"}, "permitted"⟩
def assess : GraphVector String := ⟨{"permitted"}, "supported"⟩
def graph : Set (GraphVector String) := {access, assess}
def start : Env graph := ({"request"} : Set String)
def checked : Env graph := (insert access.target start.carried : Set String)
def finish : Env graph := (insert assess.target checked.carried : Set String)

def first : start ⟶ checked :=
  Step.traverse (G := graph) start.carried access (by simp [graph])
    (by simp [access, start, Env.carried])
def second : checked ⟶ finish :=
  Step.traverse (G := graph) checked.carried assess (by simp [graph])
    (by simp [assess, access, checked, start, Env.carried])
def path := first.toPath.comp second.toPath

def target {x y : Env graph} (edge : x ⟶ y) : String :=
  match (show Step graph x.carried y.carried from edge) with
  | .traverse _ v _ _ => v.target

def evidenceResult (q : Query) : Outcome :=
  match judge true true false (witnessed q) false with
  | some .satisfied => .ok ()
  | _ => .error Cause.hold.stop

def evaluate (q : Query) {x y : Env graph} (edge : x ⟶ y) : Outcome :=
  if target edge == "permitted" then
    if q.current then .ok () else .error Cause.refusalConstraint.stop
  else evidenceResult q

theorem refused (q : Query) (h : q.current = false) :
    run (@evaluate q) path = .error Cause.refusalConstraint.stop := by
  apply run_stop
  simp only [Quiver.Hom.toPath, run]
  change (if q.current then _ else _) = _
  rw [h]
  rfl

def status (q : Query) : String :=
  match run (@evaluate q) path with
  | .ok _ => "supported"
  | .error stop => match stop.core with
    | .indeterminate => "unknown"
    | _ => "withheld"

theorem status_exact (q : Query) :
    status q = if q.current then (if witnessed q then "supported" else "unknown") else "withheld" := by
  have accessResult : run (@evaluate q) first.toPath =
      (if q.current then .ok () else .error Cause.refusalConstraint.stop) := by
    simp only [Quiver.Hom.toPath, run]
    change (if q.current then _ else _) = _
    cases q.current <;> rfl
  have supportResult : run (@evaluate q) second.toPath = evidenceResult q := by
    simp only [Quiver.Hom.toPath, run]
    rfl
  unfold status path
  simp only [run_comp, accessResult, supportResult, evidenceResult]
  cases q.current <;> cases witnessed q <;> rfl

theorem no_late_support {q : Query} {r : Row} (mem : r ∈ q.rows) (late : q.cut < r.known) :
    status q ≠ "supported" := by
  rw [status_exact, late_link mem late]
  cases q.current <;> decide

theorem withheld (q : Query) (revoked : q.current = false) : status q = "withheld" := by
  rw [status_exact, revoked]
  rfl

end Multiverse

def main (args : List String) : IO Unit := do
  let [file] := args | throw (IO.userError "Supply one query file")
  let raw ← IO.FS.readFile file
  let qs ← IO.ofExcept (Lean.Json.parse raw >>= Lean.fromJson? (α := List Multiverse.Query))
  IO.println (Lean.toJson (qs.map Multiverse.status)).compress
