import STDO.Policy

namespace STDO

section Admission
variable {k k' : Kind} {i b g e q h p d : Bool}

theorem deterministic :
    admit .F_D i b g e q h p d = true ↔ i ∧ b ∧ g ∧ e ∧ ¬h ∧ ¬p ∧ ¬d := by
  simp [admit, and_assoc]

theorem probabilistic :
    admit .F_P i b g e q h p d = true ↔ i ∧ b ∧ g ∧ q ∧ ¬h ∧ p ∧ ¬d := by
  simp [admit, and_assoc]

theorem adjudication :
    admit .F_H i b g e q h p d = true ↔ i ∧ b ∧ g ∧ h ∧ ¬p ∧ d := by
  simp [admit, and_assoc]

-- AC-015 on a single observed role. No choice of kind bypasses its grant.
theorem granted (a : admit k i b g e q h p d = true) : i ∧ b ∧ g := by
  simp only [admit, Bool.and_eq_true] at a
  exact ⟨a.1.1.1, a.1.1.2, a.1.2⟩

theorem exclusive (a : admit k i b g e q h p d = true)
    (a' : admit k' i b g e q h p d = true) : k = k' := by
  cases k <;> cases k' <;> simp [admit] at * <;> grind
end Admission

theorem composition {p t c r n : Bool} :
    compose p t c r n = true ↔ p ∧ t ∧ c ∧ r ∧ n := by
  simp [compose, and_assoc]

-- A finite pattern extension can narrow permitted operations and effects.
structure Scope (α : Type) where
  operations : List α
  effects : List α

structure Extension (α : Type) where
  listed : Bool
  scope : Scope α
  precedence : Bool

section Refinement
variable {α : Type} [DecidableEq α]

def subset (new old : List α) : Bool := new.all fun a => decide (a ∈ old)

def refinements (parent : Scope α) : List (Extension α) → Bool
  | [] => true
  | e :: rest =>
    refine e.listed (subset e.scope.operations parent.operations)
      (subset e.scope.effects parent.effects) e.precedence &&
      refinements e.scope rest

theorem noWeakening {parent : Scope α} {xs : List (Extension α)}
    (ok : refinements parent xs = true) (e : Extension α) (mem : e ∈ xs) :
    e.listed ∧ e.precedence ∧ e.scope.operations ⊆ parent.operations ∧
      e.scope.effects ⊆ parent.effects := by
  induction xs generalizing parent with
  | nil => contradiction
  | cons a rest ih =>
    simp only [refinements, refine, subset, Bool.and_eq_true, List.all_eq_true,
      decide_eq_true_eq] at ok
    have op : a.scope.operations ⊆ parent.operations := fun _ m => ok.1.1.1.2 _ m
    have eff : a.scope.effects ⊆ parent.effects := fun _ m => ok.1.1.2 _ m
    rcases List.mem_cons.mp mem with rfl | tail
    · exact ⟨ok.1.1.1.1, ok.1.2, op, eff⟩
    · obtain ⟨l, p, o, f⟩ := ih ok.2 tail
      exact ⟨l, p, List.Subset.trans o op, List.Subset.trans f eff⟩
end Refinement

theorem readyAll {α : Type} (accept : α → Bool) (inputs : List α) (o v : Bool) :
    ready o (inputs.all accept) v = true ↔
      o ∧ (∀ a ∈ inputs, accept a = true) ∧ v := by
  simp [ready, List.all_eq_true, and_assoc]

-- From the queried row out to the root. The empty chain permits entry.
structure RowFacts where
  isOpen : Bool
  inputs : Bool
  visible : Bool

def effective : List RowFacts → Bool
  | [] => true
  | row :: parents => ready row.isOpen (row.inputs && effective parents) row.visible

theorem readyThroughAncestors (path : List RowFacts) :
    effective path = true ↔
      ∀ row ∈ path, ready row.isOpen row.inputs row.visible = true := by
  induction path with
  | nil => simp [effective]
  | cons row parents ih =>
    simp [effective, ready, ih]
    grind

theorem retention {c m p b i s : Bool} :
    retain c m p b i s = true ↔ c ∧ ¬m ∧ p ∧ b ∧ ¬i ∧ s := by
  simp [retain, and_assoc]
end STDO
