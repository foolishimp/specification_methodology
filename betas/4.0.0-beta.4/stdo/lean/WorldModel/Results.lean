module
/-
The core result algebra and the conjunction of results.

Source: FOUNDATIONS, "Core values" and "Conjunction of results"
(3.3.0-rc.24). Commentary, not ratified method text.

Encoded here:

* the core values supplied by STDO.Primitives;
* a conjunction with its three inputs kept apart: returned results,
  planned assessments without a closed result, and required coverage;
* the reported-value rule for `satisfied`;
* survival: a known failure and a gap of either kind survive every join.

Not encoded: predicates and domain outcomes travelling with each result,
stale results and basis agreement, and the declared rule that chooses
among non-satisfied values.
-/
public import STDO.Primitives
public import Mathlib.Data.Set.Basic
public import Mathlib.Data.List.Basic

@[expose] public section

namespace WorldModel

universe u

/-- A conjunction over obligations `Ob` and planned assessments `Pl`. -/
structure Conjunction (Ob : Type u) (Pl : Type u) where
  /-- The mandatory closed results returned. -/
  results : List STDO.Core
  /-- Planned assessments that have no closed result. -/
  notPerformed : Set Pl
  /-- The obligations the composite requires. -/
  required : Set Ob
  /-- The obligations the planned assessments address. -/
  covered : Set Ob

namespace Conjunction

variable {Ob Pl : Type u}

/-- The uncovered coverage: required obligations no planned assessment
addresses. -/
def uncovered (c : Conjunction Ob Pl) : Set Ob := c.required \ c.covered

/-- The reported value is `satisfied` only when every mandatory result is
satisfied and neither kind of gap remains. -/
def Satisfied (c : Conjunction Ob Pl) : Prop :=
  (∀ r ∈ c.results, r = STDO.Core.satisfied) ∧ c.notPerformed = ∅ ∧ c.uncovered = ∅

/-- Combining conjunctions: results and unperformed assessments are
unioned, and uncovered coverage is recomputed over the combined
obligations. -/
def join (a b : Conjunction Ob Pl) : Conjunction Ob Pl where
  results := a.results ++ b.results
  notPerformed := a.notPerformed ∪ b.notPerformed
  required := a.required ∪ b.required
  covered := a.covered ∪ b.covered

/-- A known failure survives every join. -/
theorem failure_survives (a b : Conjunction Ob Pl) {r : STDO.Core}
    (hr : r ∈ a.results) (hne : r ≠ STDO.Core.satisfied) : ¬ (a.join b).Satisfied := by
  intro h
  exact hne (h.1 r (List.mem_append_left _ hr))

/-- An assessment that was not performed survives every join: nothing
turns it into a result. -/
theorem notPerformed_survives (a b : Conjunction Ob Pl) {p : Pl}
    (hp : p ∈ a.notPerformed) : ¬ (a.join b).Satisfied := by
  intro h
  have h2 : a.notPerformed ∪ b.notPerformed = ∅ := h.2.1
  have : p ∈ a.notPerformed ∪ b.notPerformed := Set.mem_union_left _ hp
  rw [h2] at this
  exact this

/-- An obligation that neither side covers survives the join. An
obligation one side leaves uncovered may be covered by the other, which is
why uncovered coverage is recomputed, not added. -/
theorem uncovered_survives (a b : Conjunction Ob Pl) {o : Ob}
    (ho : o ∈ a.required) (ha : o ∉ a.covered) (hb : o ∉ b.covered) :
    ¬ (a.join b).Satisfied := by
  intro h
  have h3 : (a.required ∪ b.required) \ (a.covered ∪ b.covered) = ∅ := h.2.2
  have : o ∈ (a.required ∪ b.required) \ (a.covered ∪ b.covered) :=
    ⟨Set.mem_union_left _ ho, fun hc => hc.elim ha hb⟩
  rw [h3] at this
  exact this

/-- A satisfied join has no failed result on either side. -/
theorem results_of_join_satisfied (a b : Conjunction Ob Pl) (h : (a.join b).Satisfied) :
    (∀ r ∈ a.results, r = STDO.Core.satisfied) ∧ (∀ r ∈ b.results, r = STDO.Core.satisfied) :=
  ⟨fun r hr => h.1 r (List.mem_append_left _ hr),
   fun r hr => h.1 r (List.mem_append_right _ hr)⟩

end Conjunction

end WorldModel
