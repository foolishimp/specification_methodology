module
/-
The axiomatic calculus: functor kinds, typed composition, material
closure and layers.

Source: AXIOMATIC_CALCULUS (3.3.0-rc.24), "Traversals and functor kinds",
AC-010, AC-015, AC-016 and AC-020. Commentary, not ratified method text.

Encoded here:

* AC-015: every application binds exactly one functor kind and one
  traversal identity;
* AC-016: composition retains both traversal identities and does not
  flatten kinds into one undifferentiated operation;
* `F_D`: total deterministic processing into a result-or-stop domain; its
  applications compose, and a stop is never turned into a result;
* AC-010: material closure as a least fixed point;
* AC-020: interpretation and encoding are separate proof obligations.

Not encoded: the signature and model tuple with reference closure
(AC-001 to AC-004; the finite model, closure and projection are proved
separately in `a_c/build_tenants/lean`), authority, basis, latitude,
residuals, overlay, judgment records.
-/
public import Mathlib.CategoryTheory.Category.KleisliCat
public import Mathlib.CategoryTheory.PathCategory.Basic
public import Mathlib.CategoryTheory.Functor.FullyFaithful
public import Mathlib.Order.FixedPoints
public import WorldModel.Results

@[expose] public section

open CategoryTheory

namespace WorldModel.Calculus

universe u v

/-! ### AC-015 and AC-016: classification and typed composition -/

section Composition

variable {T : Type u} [Quiver.{v} T] {Id : Type}

/-- AC-015: a classification gives every application exactly one kind and
one traversal identity. Being a function, it cannot give none or two. -/
structure Classification (T : Type u) [Quiver.{v} T] (Id : Type) where
  kind : ∀ {a b : T}, (a ⟶ b) → STDO.Kind
  ident : ∀ {a b : T}, (a ⟶ b) → Id

variable (c : Classification T Id)

/-- What a composition retains: the kind and identity of every
application, in order. -/
def trace : ∀ {a b : T}, Quiver.Path a b → List (STDO.Kind × Id)
  | _, _, .nil => []
  | _, _, .cons p e => trace p ++ [(c.kind e, c.ident e)]

/-- AC-016: composition retains both traversal identities. -/
theorem trace_comp {a b d : T} (p : Quiver.Path a b) (q : Quiver.Path b d) :
    trace c (p.comp q) = trace c p ++ trace c q := by
  induction q with
  | nil => simp [trace]
  | cons q e ih => simp [trace, ih]

/-- One application has one entry. -/
theorem trace_single {a b : T} (e : a ⟶ b) :
    trace c e.toPath = [(c.kind e, c.ident e)] := by
  simp [Quiver.Hom.toPath, trace]

/-- No flattening: two composed applications are never one application,
whatever kind and identity that one is given. A proposal followed by a
decision stays a proposal and a decision. -/
theorem no_flatten {a b d : T} (e₁ : a ⟶ b) (e₂ : b ⟶ d) (k : STDO.Kind × Id) :
    trace c (e₁.toPath.comp e₂.toPath) ≠ [k] := by
  rw [trace_comp, trace_single, trace_single]
  simp

end Composition

/-! ### `F_D`: total deterministic processing

"For every domain input it terminates with exactly one declared outcome":
a function into the result-or-stop domain. -/

section Deterministic

/-- The category of deterministic applications: types, and total
functions into result-or-stop. -/
abbrev Det : Type 1 := KleisliCat (Except STDO.Stop)

/-- Deterministic applications extend to every composition of them, in
one way. -/
def interpret {P : Type u} [Quiver.{v} P] (impl : P ⥤q Det) : Paths P ⥤ Det :=
  Paths.lift impl

/-- "The signature and traversal bind each stop to exactly one core
value, never satisfied": a stop in the first application is the outcome
of the composition; the second cannot turn it into a result. -/
theorem stop_propagates {X Y Z : Type} (f : X → Except STDO.Stop Y) (g : Y → Except STDO.Stop Z)
    (x : X) (st : STDO.Stop) (h : f x = .error st) : (f x >>= g) = .error st := by
  rw [h]
  rfl

/-- A result is passed on unchanged. -/
theorem result_passes {X Y Z : Type} (f : X → Except STDO.Stop Y) (g : Y → Except STDO.Stop Z)
    (x : X) (y : Y) (h : f x = .ok y) : (f x >>= g) = g y := by
  rw [h]
  rfl

end Deterministic

/-! ### AC-010: material closure -/

section Closure

variable {α : Type u} (required : Set α →o Set α) (Z : Set α)

/-- One step of closure: the seed together with what the current set
requires. -/
def closureStep : Set α →o Set α where
  toFun Q := Z ∪ required Q
  monotone' _ _ h := Set.union_subset_union_right Z (required.monotone h)

/-- `closure_R(M, Z) = lfp(λ Q. Z ∪ required_R(M, Q))`. -/
def closure : Set α := OrderHom.lfp (closureStep required Z)

/-- The closure contains its seed. -/
theorem seed_subset : Z ⊆ closure required Z := by
  intro x hx
  have h := OrderHom.map_lfp (closureStep required Z)
  have : x ∈ closureStep required Z (OrderHom.lfp (closureStep required Z)) := Or.inl hx
  rw [h] at this
  exact this

/-- The closure is closed: everything it requires is in it. -/
theorem closed : required (closure required Z) ⊆ closure required Z := by
  intro x hx
  have h := OrderHom.map_lfp (closureStep required Z)
  have : x ∈ closureStep required Z (OrderHom.lfp (closureStep required Z)) := Or.inr hx
  rw [h] at this
  exact this

/-- The closure is the least such set: nothing immaterial is in it. -/
theorem least (Q : Set α) (hZ : Z ⊆ Q) (hr : required Q ⊆ Q) : closure required Z ⊆ Q :=
  OrderHom.lfp_le (closureStep required Z) (Set.union_subset hZ hr)

/-- A larger seed has a larger closure. -/
theorem closure_mono {Z Z' : Set α} (h : Z ⊆ Z') : closure required Z ⊆ closure required Z' :=
  least required Z _ (h.trans (seed_subset required Z')) (closed required Z')

/-- Closing a closure adds nothing. -/
theorem closure_idem : closure required (closure required Z) = closure required Z :=
  Set.Subset.antisymm (least required _ _ subset_rfl (closed required Z))
    (seed_subset required _)

end Closure

/-! ### AC-020: layers

`a_c.X` interprets a subject `X` in a model; `a_c.X.C` encodes the model
in a carrier. -/

section Layers

variable {X : Type*} [Category X] {M : Type*} [Category M] {C : Type*} [Category C]

/-- Faithful interpretation followed by faithful encoding is faithful end
to end. -/
theorem layers_compose (interpretation : X ⥤ M) (encoding : M ⥤ C)
    [interpretation.Faithful] [encoding.Faithful] :
    (interpretation ⋙ encoding).Faithful := inferInstance

/-- An end-to-end check establishes the interpretation. It does not
establish the encoding on its own, which is why the two layers keep
separate proof obligations. -/
theorem interpretation_of_end_to_end (interpretation : X ⥤ M) (encoding : M ⥤ C)
    [(interpretation ⋙ encoding).Faithful] : interpretation.Faithful :=
  Functor.Faithful.of_comp interpretation encoding

end Layers

end WorldModel.Calculus
