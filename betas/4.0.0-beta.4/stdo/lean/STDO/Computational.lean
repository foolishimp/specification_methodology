import STDO.Foundations
import STDO.Laws
import WorldModel.Calculus
import WorldModel.Realisation

namespace STDO
open WorldModel CategoryTheory

-- AC-007 for applied operations only. Preserve the cause alongside its core value.
inductive Cause where
  | hold | gap | refusalBasis | refusalConstraint

def Cause.stop : Cause → Stop
  | .hold => ⟨.indeterminate, by decide⟩
  | .gap | .refusalBasis => ⟨.invalidBasis, by decide⟩
  | .refusalConstraint => ⟨.falsified, by decide⟩

def hasResult {α : Type} : Except Stop α → Bool
  | .ok _ => true
  | .error _ => false

theorem rejectStop {X Y Z : Type} (f : X → Except Stop Y) (g : Y → Except Stop Z)
    (x : X) (c : Cause) (h : f x = .error c.stop) (t p r n : Bool) :
    compose (hasResult (f x)) t p r n = false ∧
      (f x >>= g) = .error c.stop ∧ c.stop.core ≠ .satisfied := by
  refine ⟨?_, Calculus.stop_propagates f g x _ h, c.stop.not_satisfied⟩
  rw [h]
  rfl

section Trace
universe u v
variable {T : Type u} [Quiver.{v} T] {Id : Type} {a b d : T}
  (c : Calculus.Classification T Id)

def observed (p : Quiver.Path a b) : List (Kind × Id) :=
  Calculus.trace c p

theorem observed_comp (p : Quiver.Path a b) (q : Quiver.Path b d) :
    observed c (p.comp q) = observed c p ++ observed c q := by
  simp [observed, Calculus.trace_comp]

theorem keepBoth [DecidableEq Id] (e : a ⟶ b) (f : b ⟶ d)
    (recorded : List (Kind × Id)) {ok types pre safe : Bool}
    (accepted : compose ok types pre
      (decide (recorded = observed c (e.toPath.comp f.toPath))) safe = true) :
    recorded = [(c.kind e, c.ident e), (c.kind f, c.ident f)] := by
  have h := of_decide_eq_true (composition.mp accepted).2.2.2.1
  rw [observed_comp] at h
  simpa [observed, Calculus.trace_single] using h
end Trace

namespace Intake

open WorldModel.Calculus

/- One material basis and a fixed monotone dependency relation. A key
represents one obligation under an externally justified interpretation.
The existing set records obligations already represented, including open
work. Membership proves neither fulfilment nor permission to act. -/
universe u
variable {α : Type u} (needs : Set α →o Set α) (existing request : Set α)

/-- Include dependencies exposed only by composing the two uses. -/
def residual : Set α := closure needs (existing ∪ request) \ existing

/-- Each previously unrepresented requested obligation must survive intake. -/
theorem progress : request \ existing ⊆ residual needs existing request :=
  fun _ h => ⟨seed_subset needs _ (Or.inr h.1), h.2⟩

/-- No existing key is offered a second time. -/
theorem reuse : Disjoint existing (residual needs existing request) :=
  Set.disjoint_left.mpr fun _ hx h => h.2 hx

/-- Any adequate extension must cover the residual. This allows requirements
that arise only when an existing capability and a new one are combined. -/
theorem minimal (extra : Set α) (covers : request ⊆ existing ∪ extra)
    (composes : needs (existing ∪ extra) ⊆ existing ∪ extra) :
    residual needs existing request ⊆ extra := by
  have h := least needs (existing ∪ request) (existing ∪ extra)
    (Set.union_subset Set.subset_union_left covers) composes
  exact fun _ hx => (h hx.1).resolve_left hx.2

theorem complete : existing ∪ residual needs existing request =
    closure needs (existing ∪ request) := by
  exact Set.union_sdiff_cancel (Set.subset_union_left.trans (seed_subset needs _))

/-- The second request may use different seeds. Its interpreted obligations
must already follow from the first under the same dependency relation. -/
theorem replay (again : Set α) (covered : again ⊆ closure needs request) :
    residual needs (existing ∪ residual needs existing request) again = ∅ := by
  rw [complete]
  have h : again ⊆ closure needs (existing ∪ request) :=
    covered.trans (closure_mono needs Set.subset_union_right)
  unfold residual
  rw [Set.union_eq_self_of_subset_right h, closure_idem, Set.sdiff_self]

end Intake

-- A sound overapproximation suffices. The adapter must cover seeds and propagate
-- to every required consumer. The theorem does not assume a DAG or a search order.
theorem disjointImpact {α : Type} (needs : Set α →o Set α) (seeds : Set α)
    (affected : α → Bool) (uses : List α)
    (starts : seeds ⊆ {a | affected a = true})
    (spreads : needs {a | affected a = true} ⊆ {a | affected a = true})
    {c m p b s : Bool} (kept : retain c m p b (uses.any affected) s = true) :
    ∀ a ∈ uses, a ∉ Calculus.closure needs seeds := by
  intro a mem reached
  have marked : affected a = true := Calculus.least needs seeds _ starts spreads reached
  exact (retention.mp kept).2.2.2.2.1 (List.any_eq_true.mpr ⟨a, mem, marked⟩)

end STDO

namespace STDO.Calculation

/-- Inputs belong to the caller's evidence contract. These fields never grant an effect. -/
structure Facts where
  identified : Bool
  basis : Bool
  grant : Bool
  evidence : Bool
  bounded : Bool
  human : Bool
  proposal : Bool
  decision : Bool

def accepts (k : Kind) (x : Facts) : Bool :=
  admit k x.identified x.basis x.grant x.evidence x.bounded x.human x.proposal x.decision

theorem requires_grant {k : Kind} {x : Facts} (ok : accepts k x = true) :
    x.grant = true := (granted ok).2.2

theorem no_substitution {k k' : Kind} {x : Facts} (left : accepts k x = true)
    (right : accepts k' x = true) : k = k' := exclusive left right

end STDO.Calculation
