import STDO.Primitives
import Definitions

/- A bounded refinement of the approved definitions. The premises concern
   one decision frame and a fixed population. No deployment is assumed. -/
namespace STDO.DecisionSupport

theorem empty_histories_cannot_certify {H I L : Type} (x : Exposure H I L)
    (bad : (I → L) → Prop) (none : ∀ h, ¬ x.possible h) :
    ¬ withinLimit x bad := by
  rintro ⟨⟨h, hx⟩, _⟩
  exact none h hx

-- A unique answer requires coverage and an actual witness.
def settled {D : Type} (covered : Prop) (a : D → Prop) : Prop :=
  covered ∧ (∃ x, a x) ∧ ¬ ambiguous a

theorem empty_is_not_settled (covered : Prop) :
    ¬ settled covered (fun _ : Bool => False) := by
  rintro ⟨_, ⟨_, h⟩, _⟩
  exact h

theorem missing_coverage : ¬ settled False delivery :=
  fun h => h.1

theorem delivery_is_clear : settled True delivery :=
  ⟨trivial, ⟨true, rfl⟩, one_reading⟩

-- A reduction achieved by removing the other answer without a warrant.
theorem suppression_fails :
    ¬ proportionate initial delivery True (fun _ => False)
      (fun _ => 0) oneJoin := by
  rintro ⟨_, _, _, ⟨x, hx⟩, why, _⟩
  exact why x hx

theorem family_cost (left right : Nat) (over : 1 < left + right) :
    ¬ proportionate initial delivery True (fun d => d = false)
      (fun _ => left + right) oneJoin := by
  rintro ⟨_, _, _, _, _, fits⟩
  exact Nat.not_le_of_gt over (fits ())

-- Any bound proved on every model must include the common-failure case.
theorem upper_bound_cannot_be_four :
    ¬ (∀ b x y z, margins b x y z → b ≤ 4) := by
  intro claim
  have bad := claim 20 0 0 380 (by unfold margins; decide)
  exact (by decide : ¬ 20 ≤ 4) bad

-- Unknown is an input state. It never supplies a positive witness.
-- A delegated action needs all gates due now. Priority is deliberately
-- absent from admission. A separate record can still order eligible work.
structure Gate where
  granted : Bool
  mandatory : Bool
  effective : Bool
  reserved : Bool
  appetite : Option Bool
  expires : Nat
  deriving Repr

def live (g : Gate) (now : Nat) : Bool :=
  g.granted && g.mandatory && g.effective && g.reserved &&
    (g.appetite == some true) && decide (now < g.expires)

theorem missing_appetite (g : Gate) (now : Nat) :
    live { g with appetite := none } now = false := by
  change (_ && false && decide (now < g.expires)) = false
  rw [Bool.and_false, Bool.false_and]

theorem expired (g : Gate) (now : Nat) (past : g.expires ≤ now) :
    live g now = false := by
  unfold live
  rw [decide_eq_false (Nat.not_lt_of_ge past), Bool.and_false]

theorem control_lost (g : Gate) (now : Nat) :
    live { g with effective := false } now = false := by
  change (_ && false && g.reserved && _ && _) = false
  rw [Bool.and_false, Bool.false_and, Bool.false_and, Bool.false_and]

theorem permission_required (g : Gate) (now : Nat) :
    live { g with granted := false, appetite := some true } now = false := by
  rfl

theorem no_appetite_override (g : Gate) (now : Nat) (appetite : Option Bool) :
    live { g with mandatory := false, appetite := appetite } now = false := by
  change (g.granted && false && _ && _ && _ && _) = false
  rw [Bool.and_false, Bool.false_and, Bool.false_and, Bool.false_and, Bool.false_and]

theorem no_predicted_assent (g : Gate) (now : Nat) :
    live { g with reserved := false } now = false := by
  change (_ && false && _ && _) = false
  rw [Bool.and_false, Bool.false_and, Bool.false_and]

-- Different pending notices appear in exactly one count. A timed-out
-- dispatch remains in uncertain until reconciled. This models new work,
-- never a retry of an already counted notice.
structure Pending where
  confirmed : Nat
  uncertain : Nat
  deriving Repr, DecidableEq

def occupied (s : Pending) := s.confirmed + s.uncertain

-- One atomic transition against the state at the commitment point.
def commit (limit : Nat) (g : Gate) (now : Nat) (s : Pending) (n : Nat) :
    Option Pending :=
  if live g now ∧ occupied s + n ≤ limit then
    some {s with uncertain := s.uncertain + n}
  else none

theorem capacity_preserved {limit now n : Nat} {g : Gate} {s next : Pending}
    (accepted : commit limit g now s n = some next) :
    occupied next ≤ limit := by
  unfold commit at accepted
  split at accepted
  · rename_i guard
    cases accepted
    simpa [occupied, Nat.add_assoc] using guard.2
  · contradiction

-- A schedule can change its gate, time and batch size at every step.
inductive Commits (limit : Nat) : Pending → Pending → Prop
  | nil (s : Pending) : Commits limit s s
  | step {s u v : Pending} {g : Gate} {now n : Nat} :
      Commits limit s u → commit limit g now u n = some v → Commits limit s v

theorem schedule_preserves_capacity {limit : Nat} {s v : Pending}
    (start : occupied s ≤ limit) (run : Commits limit s v) :
    occupied v ≤ limit := by
  cases run with
  | nil => exact start
  | step _ last => exact capacity_preserved last

def grant : Gate := ⟨true, true, true, true, some true, 660⟩
def nine : Pending := ⟨9, 0⟩
def waiting : Pending := ⟨9, 1⟩

theorem available_place : commit 10 grant 600 nine 1 = some waiting := by decide
theorem two_at_once : commit 10 grant 600 nine 2 = none := by decide
theorem lost_receipt : commit 10 grant 600 waiting 1 = none := by decide
theorem at_expiry : commit 10 grant 660 nine 1 = none := by decide

-- Both readers using the old snapshot independently pass. A real service
-- must establish the commitment premise before relying on the theorem.
theorem stale_snapshot :
    commit 10 grant 600 nine 1 = some waiting ∧
    10 < occupied nine + 1 + 1 := by decide

-- This interpretation supplies the mandatory inputs of the frozen relation.
def duties (g : Gate) (now : Nat) : Prop :=
  g.granted = true ∧ g.mandatory = true ∧ g.effective = true ∧ now < g.expires

theorem both_true {a b : Bool} : (a && b) = true ↔ a = true ∧ b = true := by
  cases a <;> cases b <;> decide

theorem live_iff_eligible (g : Gate) (now : Nat) :
    live g now = true ↔
    eligible (duties g now) (g.appetite = some true) (g.reserved = true) := by
  constructor
  · intro h
    obtain ⟨h₁, clock⟩ := both_true.mp h
    obtain ⟨h₂, policy⟩ := both_true.mp h₁
    obtain ⟨h₃, owner⟩ := both_true.mp h₂
    obtain ⟨h₄, control⟩ := both_true.mp h₃
    obtain ⟨actor, hard⟩ := both_true.mp h₄
    exact ⟨⟨actor, hard, control, of_decide_eq_true clock⟩, beq_iff_eq.mp policy, owner⟩
  · rintro ⟨⟨actor, hard, control, clock⟩, policy, owner⟩
    exact both_true.mpr ⟨both_true.mpr
      ⟨both_true.mpr ⟨both_true.mpr
        ⟨both_true.mpr ⟨actor, hard⟩, control⟩, owner⟩,
        beq_iff_eq.mpr policy⟩, decide_eq_true clock⟩

-- A single possible count at an atomic reservation, with no lost rows.
def projected (s : Pending) (n : Nat) : Exposure Unit Unit Nat :=
  ⟨fun _ => True, fun _ _ => occupied s + n⟩

theorem projected_limit (s : Pending) (n limit : Nat) :
    withinLimit (projected s n) (fun v => limit < v ()) ↔ occupied s + n ≤ limit := by
  constructor
  · intro ok
    exact Nat.le_of_not_gt (ok.2 () trivial)
  · intro fits
    exact ⟨⟨(), trivial⟩, fun _ _ => Nat.not_lt_of_ge fits⟩

theorem commit_iff (limit : Nat) (g : Gate) (now : Nat) (s : Pending) (n : Nat) :
    (∃ next, commit limit g now s n = some next) ↔
    eligible (duties g now) (g.appetite = some true) (g.reserved = true) ∧
      withinLimit (projected s n) (fun v => limit < v ()) := by
  constructor
  · rintro ⟨next, h⟩
    unfold commit at h
    split at h
    · rename_i ok
      exact ⟨(live_iff_eligible g now).mp ok.1, (projected_limit s n limit).mpr ok.2⟩
    · contradiction
  · rintro ⟨admitted, fits⟩
    have h := And.intro ((live_iff_eligible g now).mpr admitted)
      ((projected_limit s n limit).mp fits)
    exact ⟨_, ite_eq_left h⟩

theorem original_queue (n : Nat) :
    (∃ next, commit 10 grant 600 nine n = some next) ↔ withinLimit (queue n) excess := by
  have ok := (live_iff_eligible grant 600).mp (by decide)
  exact ⟨fun h => ((commit_iff 10 grant 600 nine n).mp h).2,
    fun h => (commit_iff 10 grant 600 nine n).mpr ⟨ok, h⟩⟩

theorem narrower_limit {low high now n : Nat} {g : Gate} {s next : Pending}
    (tight : low ≤ high) (ok : commit low g now s n = some next) :
    commit high g now s n = some next := by
  unfold commit at *
  split at ok
  · rename_i accepted
    rw [ite_eq_left (And.intro accepted.1 (Nat.le_trans accepted.2 tight))]
    exact ok
  · contradiction

-- In this comparison the other conjuncts are fixed as in clarification_fits.
-- Authority and evidence are external inputs to the bounded cost comparison.
inductive Binder where
  | owner | delegate | proposer
  deriving DecidableEq

structure Allowance where
  binder : Binder
  mandate : Bool
  prior : Bool
  matchesScopeAndUnits : Bool
  value : Nat

def costCheck (cost : Nat) (bound : Option Allowance) : Option Bool :=
  match bound with
  | none => none
  | some b =>
    if b.binder != .proposer && b.mandate && b.prior && b.matchesScopeAndUnits
    then some (decide (cost ≤ b.value))
    else none

def authorisedBound (amount : Nat) : Allowance := ⟨.owner, true, true, true, amount⟩

theorem self_allocation_open :
    costCheck 50 (some ⟨.proposer, true, true, true, 100⟩) = none := by decide

theorem allowance_cases :
    costCheck 0 none = none ∧
    costCheck 0 (some (authorisedBound 0)) = some true ∧
    costCheck 50 (some (authorisedBound 0)) = some false ∧
    costCheck 50 (some (authorisedBound 49)) = some false ∧
    costCheck 50 (some (authorisedBound 50)) = some true ∧
    costCheck 50 (some ⟨.delegate, true, true, true, 50⟩) = some true ∧
    costCheck 50 (some ⟨.delegate, false, true, true, 50⟩) = none ∧
    costCheck 50 (some ⟨.owner, true, false, true, 50⟩) = none ∧
    costCheck 50 (some ⟨.owner, true, true, false, 50⟩) = none := by decide

theorem supported_cost_iff (cost amount : Nat) :
    costCheck cost (some (authorisedBound amount)) = some true ↔
    proportionate initial delivery True (fun d => d = false)
      (fun _ : Unit => cost) (fun _ _ => amount) := by
  obtain ⟨a, b, c, d, e, _⟩ := clarification_fits
  constructor
  · intro h
    have bounded : decide (cost ≤ amount) = true := Option.some.inj h
    exact ⟨a, b, c, d, e, fun _ => of_decide_eq_true bounded⟩
  · rintro ⟨_, _, _, _, _, fits⟩
    exact congrArg some (decide_eq_true (fits ()))

-- Exposure survives a net of zero across persons.
def shifted : Exposure Unit Bool Int :=
  ⟨fun _ => True, fun _ person => if person then 1 else -1⟩

theorem net_zero_still_exposed :
    shifted.loss () true + shifted.loss () false = 0 ∧
    exposed shifted (fun v => 0 < v true) := by
  exact ⟨by decide, (), shifted.loss (), ⟨trivial, rfl⟩, by decide⟩

theorem conflicting_mandates (disclose : Prop) :
    ¬ eligible (disclose ∧ ¬ disclose) True True :=
  fun h => h.1.2 h.1.1

theorem only_satisfied (r : Option STDO.Core) :
    STDO.establishes r = true ↔ r = some .satisfied := beq_iff_eq

theorem no_value_for_omission (r : STDO.Core) : none ≠ some r := by
  intro h
  contradiction

-- This fictional fallback requires time to intervene before referral.
-- No new reservation is justified by this route at or after the cutoff.
def noticeGate (g : Gate) (now : Nat) : Gate :=
  {g with effective := g.effective && decide (now < 645)}

def reserve (g : Gate) (now : Nat) (observed : Option Pending) : Option Pending :=
  observed.bind (fun s => commit 10 (noticeGate g now) now s 1)

def referralDue (now : Nat) (unconfirmed : Bool) : Bool :=
  unconfirmed && decide (645 ≤ now)

-- Evaluated at close of the deadline or later. Preserve actual delivery time.
def missed (delivered : Option Nat) : Bool :=
  match delivered with
  | none => true
  | some atMinute => decide (720 < atMinute)

theorem notice_boundaries :
    reserve grant 600 none = none ∧
    reserve grant 644 (some nine) = some waiting ∧
    reserve grant 645 (some nine) = none ∧
    reserve grant 650 (some nine) = none ∧
    referralDue 644 true = false ∧ referralDue 645 true = true ∧
    referralDue 660 true = true ∧ referralDue 650 false = false ∧
    missed none = true ∧ missed (some 720) = false ∧ missed (some 721) = true := by decide

-- Reconcile exactly one counted unknown with evidence of delivery.
def releaseOne (s : Pending) (delivered : Bool) : Pending :=
  if delivered then {s with uncertain := s.uncertain - 1} else s

theorem reconciliation :
    reserve grant 600 (some (releaseOne waiting false)) = none ∧
    reserve grant 600 (some (releaseOne waiting true)) = some waiting := by decide

end STDO.DecisionSupport
