import STDO.Computational

/- A private binding of the proposed constraints. An interpretation supplies
   the truth of an observation and the standing of the attesting party. -/
namespace STDO.Reliance

variable {S V : Type}

structure ClaimKey (S : Type) where
  scope : S
  claim : String
  subject : Ref String
  deriving DecidableEq

structure Observation (S V : Type) where
  key : ClaimKey S
  sourceRevision : String
  locator : String
  value : V
  observed : Nat
  known : Nat

structure Qualified (valid : ClaimKey S → Observation S V → Prop) (k : ClaimKey S) where
  seen : Observation S V
  bound : seen.key = k
  ordered : seen.observed ≤ seen.known
  warrant : valid k seen

theorem same_observation_same_key {v : ClaimKey S → Observation S V → Prop} {a b : ClaimKey S}
    (x : Qualified v a) (y : Qualified v b) (h : x.seen = y.seen) : a = b :=
  x.bound.symm.trans ((congrArg Observation.key h).trans y.bound)

structure Assignment (S : Type) where
  scope : S
  procedureDigest : String
  id : String
  stage : String
  predicate : String
  producer : String
  kind : Kind
  evidence : String
  deriving DecidableEq

structure Receipt (S : Type) where
  assignment : Assignment S
  result : Option Core
  artifact : String

-- One logical result per planned assessment. Membership never authenticates a row.
def covers (trust : Receipt S → Prop) (plan : List (Assignment S)) (rows : List (Receipt S)) : Prop :=
  plan ≠ [] ∧ (plan.map Assignment.id).Nodup ∧
    (rows.map (fun r => r.assignment.id)).Nodup ∧
    (∀ r ∈ rows, r.assignment ∈ plan) ∧
    ∀ a ∈ plan, ∃ r ∈ rows, r.assignment = a ∧ trust r ∧
      r.artifact ≠ "" ∧ r.result = some .satisfied

theorem no_empty_coverage (trust : Receipt S → Prop) (a : Assignment S) (rest : List (Assignment S)) :
    ¬ covers trust (a :: rest) [] := by
  rintro ⟨_, _, _, _, h⟩
  obtain ⟨r, mem, _⟩ := h a (by simp)
  simp at mem

theorem covered_needs_producer {trust : Receipt S → Prop} {plan : List (Assignment S)}
    {rows : List (Receipt S)} (covered : covers trust plan rows) (a : Assignment S) (ha : a ∈ plan) :
    ∃ r ∈ rows, trust r ∧ r.assignment.producer = a.producer ∧ r.result = some .satisfied := by
  obtain ⟨r, mem, eq, endorsed, _, ok⟩ := covered.2.2.2.2 a ha
  exact ⟨r, mem, endorsed, congrArg Assignment.producer eq, ok⟩

-- Preserve the refined reason as well as the projection to the common algebra.
structure Halt where
  cause : Cause
  residual : String

def Halt.core (h : Halt) := h.cause.stop.core

theorem reasons_survive (x y : String) :
    (Halt.mk .gap x).core = (Halt.mk .refusalBasis y).core ∧
    Halt.mk .gap x ≠ Halt.mk .refusalBasis y := by
  exact ⟨rfl, by intro h; cases h⟩

-- Presence, authentication, completeness, a known violation and an actual
-- positive witness answer different questions. Never infer a negative
-- solely from a missing witness in an incomplete population.
def judge (performed basis violated witnessed complete : Bool) : Option Core :=
  if !performed then none
  else if !basis then some .invalidBasis
  else if violated then some .falsified
  else if witnessed then some .satisfied
  else if complete then some .falsified else some .indeterminate

theorem incomplete_search : judge true true false false false = some .indeterminate := rfl
theorem exhausted_search : judge true true false false true = some .falsified := rfl

-- The interpreter checks the identities, event records and access rules.
-- These masks only combine the resulting predicates.
def usable (assigned bound endorsed separate artifact current : Bool) : Bool :=
  assigned && bound && endorsed && separate && artifact && current

def reserved (human mandate event matching : Bool) : Bool :=
  human && mandate && event && matching

def permissible (goal route population protections decision grant : Bool) : Bool :=
  goal && route && population && protections && decision && grant

theorem usable_requires_provenance {a b e i w c : Bool} (ok : usable a b e i w c = true) :
    a = true ∧ b = true ∧ e = true ∧ i = true ∧ w = true ∧ c = true := by
  simpa only [usable, Bool.and_eq_true, and_assoc] using ok

theorem no_prediction (m e b : Bool) : reserved false m e b = false := rfl

theorem both_and_human {g r p s h m e b x : Bool}
    (ok : permissible g r p s (reserved h m e b) x = true) :
    g = true ∧ r = true ∧ h = true ∧ x = true := by
  simp only [permissible, reserved, Bool.and_eq_true] at ok
  exact ⟨ok.1.1.1.1.1, ok.1.1.1.1.2, ok.1.2.1.1.1, ok.2⟩

structure Duty where
  person : String
  event : String
  obligor : String
  basis : String
  trigger : Nat
  due : Nat
  deriving DecidableEq

structure Delivery where
  duty : Duty
  observed : Nat

def discharged (d : Duty) (receipts : List Delivery) : Prop :=
  ∃ r ∈ receipts, r.duty = d ∧ d.trigger ≤ r.observed ∧ r.observed ≤ d.due

theorem another_person_cannot_discharge (d : Duty) (r : Delivery)
    (different : r.duty.person ≠ d.person) : ¬ discharged d [r] := by
  rintro ⟨x, mem, eq, _⟩
  have hx : x = r := List.mem_singleton.mp mem
  exact different (congrArg Duty.person ((congrArg Delivery.duty hx.symm).trans eq))

def outstanding (history : List Duty) (receipts : List Delivery) (d : Duty) : Prop :=
  d ∈ history ∧ ¬ discharged d receipts

theorem correction_does_not_cancel {history : List Duty} {receipts : List Delivery}
    {d : Duty} (h : outstanding history receipts d) (later : List Duty) :
    outstanding (history ++ later) receipts d :=
  ⟨List.mem_append_left _ h.1, h.2⟩

-- Collapsing two subjects cannot preserve a reading that separates them.
theorem object_fidelity {X Y V : Type} (observe : X → Y) (answer : X → V) (read : Y → V)
    (faithful : ∀ x, read (observe x) = answer x) {a b : X} (diff : answer a ≠ answer b) :
    observe a ≠ observe b := fun eq => diff ((faithful a).symm.trans ((congrArg read eq).trans (faithful b)))

-- A valid human event can survive withdrawal of the execution grant.
-- Combine this predicate only after checking the scoped predicates.
def allowUse (assessed actual permitted : Bool) : Bool :=
  assessed && actual && permitted

theorem separate_permissions (assessed actual goal route population protections h m e b : Bool) :
    allowUse assessed actual
      (permissible goal route population protections (reserved h m e b) false) = false := by
  simp [allowUse, permissible]

theorem no_unassessed_action (actual permission : Bool) :
    allowUse false actual permission = false := rfl

theorem offer_requires_grant {openStep parents visible licensed : Bool}
    (ok : ready openStep parents (visible && licensed) = true) :
    openStep = true ∧ parents = true ∧ licensed = true := by
  simp only [ready, Bool.and_eq_true] at ok
  exact ⟨ok.1.1, ok.1.2, ok.2.2⟩

end STDO.Reliance
