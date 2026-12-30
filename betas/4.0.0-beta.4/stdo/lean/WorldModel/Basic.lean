module
/-
World model, domains, programs and applications.

An encoding of the owner's statements of 2026-12-06 in category theory.
It is commentary, not ratified method text. Lean validates that the
statements below follow from the definitions; whether the definitions say
what the owner means is for the owner to judge.

Names (the owner's unless marked):

* World model: the real world at the needed abstraction.
* Markov object: an entity known through its boundary.
* Domain: a specialised world model, a category of algorithms.
* Process domain: what is done (trading, finance, delivery).
* Computational calculus: a declared set of executable operations with
  their composition laws (SPEC_METHOD, Build-tenant binding).
* Execution environment: a technology stack, a human process or both
  (same section). In this file, `Environment`.
* Calculus binding, execution binding: the two parts of a build-tenant
  binding (same section).
* Program: the encoded realisation of a domain in an execution
  environment.
* Application: a program that fulfils a stated function; it has
  requirements.
* Computation: an arrow of an execution environment, and only that.
* Intent: where an application starts. INTENT -> Application.

Relations: abstracts, calculus binding, execution binding, stacks,
instance of, constrains.

Every construction used is Mathlib's: quotient categories, Kleisli
categories, monad morphisms, full subcategories.
-/
public import Mathlib.CategoryTheory.Quotient
public import Mathlib.CategoryTheory.Monad.Kleisli
public import Mathlib.CategoryTheory.ObjectProperty.FullSubcategory
public import Mathlib.CategoryTheory.Functor.FullyFaithful

@[expose] public section

open CategoryTheory

namespace WorldModel

universe w v₁ v₂ v₃ u₁ u₂ u₃

/-! ## 1. The world model: the real world at the needed abstraction

`Real` stands for the world in whatever detail it has. `obs` is what can
be told apart at the boundaries of its Markov objects. The world model
keeps the same objects and identifies two processes exactly when no
boundary tells them apart. -/

section Abstraction

variable {Real : Type u₁} [Category.{v₁} Real] {Bdry : Type u₂} [Category.{v₂} Bdry]
variable (obs : Real ⥤ Bdry)

/-- The world model fixed by an observation at the boundaries. -/
abbrev Model : Type u₁ := CategoryTheory.Quotient obs.homRel

/-- `abstracts`: the real world, read at the model's grain. -/
def abstracts : Real ⥤ Model obs := CategoryTheory.Quotient.functor obs.homRel

/-- A process of the world model, read at the boundaries. -/
def atBoundary : Model obs ⥤ Bdry :=
  CategoryTheory.Quotient.lift obs.homRel obs (fun _ _ _ _ h => h)

/-- Abstracting and then reading at the boundary is the observation. -/
theorem abstracts_comp_atBoundary : abstracts obs ⋙ atBoundary obs = obs :=
  CategoryTheory.Quotient.lift_spec _ _ _

/-- Every process of the world model is the abstraction of a real one:
the model contains nothing that is not in the world. -/
instance : (abstracts obs).Full := inferInstanceAs (CategoryTheory.Quotient.functor obs.homRel).Full

/-- Every object of the world model is the abstraction of a real one. -/
instance : (abstracts obs).EssSurj := inferInstanceAs (CategoryTheory.Quotient.functor obs.homRel).EssSurj

/-- Two real processes are the same process of the world model exactly
when no boundary tells them apart. -/
theorem abstracts_map_eq_iff {X Y : Real} (f g : X ⟶ Y) :
    (abstracts obs).map f = (abstracts obs).map g ↔ obs.map f = obs.map g :=
  CategoryTheory.Quotient.functor_map_eq_iff obs.homRel f g

/-- Equality in the world model is equality at the boundaries, no finer
and no coarser. -/
instance : (atBoundary obs).Faithful where
  map_injective {X Y} f g h := by
    obtain ⟨f, rfl⟩ := (abstracts obs).map_surjective (X := X.as) (Y := Y.as) f
    obtain ⟨g, rfl⟩ := (abstracts obs).map_surjective (X := X.as) (Y := Y.as) g
    simp only [atBoundary, abstracts] at h
    exact (abstracts_map_eq_iff obs f g).2 h

/-- Anything defined on the real world that respects the grain is, strictly,
a functor on the world model. No "up to approximation" clause is needed:
the grain is in the model. -/
def onModel {D : Type u₃} [Category.{v₃} D] (F : Real ⥤ D)
    (respects : ∀ {X Y : Real} (f g : X ⟶ Y), obs.map f = obs.map g → F.map f = F.map g) :
    Model obs ⥤ D :=
  CategoryTheory.Quotient.lift obs.homRel F (fun _ _ f g h => respects f g h)

theorem abstracts_comp_onModel {D : Type u₃} [Category.{v₃} D] (F : Real ⥤ D)
    (respects : ∀ {X Y : Real} (f g : X ⟶ Y), obs.map f = obs.map g → F.map f = F.map g) :
    abstracts obs ⋙ onModel obs F respects = F :=
  CategoryTheory.Quotient.lift_spec _ _ _

end Abstraction

/-! ## 2. Domains, platforms, programs

A domain is a category of algorithms. A process domain `P` and an
execution domain `E` are the same kind of thing. A platform is the
Kleisli category of a monad on an execution domain: the monad is the
manner of carrying out (refusal, state, cost, time, chance, a person). -/

section Programs

variable {P : Type u₁} [Category.{v₁} P] {E : Type u₂} [Category.{v₂} E]

/-- A platform over an execution domain. Its arrows are computations. -/
abbrev Environment (T : Monad E) : Type u₂ := Kleisli T

/-- `executionBinding`: an algorithm of the execution domain, placed on the platform. -/
def executionBinding (T : Monad E) : E ⥤ Environment T := Kleisli.Adjunction.toKleisli T

/-- Binding is the left adjoint of reading a platform back into its
execution domain. -/
def executionBindingAdj (T : Monad E) : executionBinding T ⊣ Kleisli.Adjunction.fromKleisli T :=
  Kleisli.Adjunction.adj T

/-- `stacks`: a platform is again a category of algorithms, so a platform
can be built over a platform. -/
example (T : Monad E) (S : Monad (Environment T)) : Category (Environment S) := inferInstance

/-- A program: a process domain realised in an execution domain and bound
to a platform. `calculusBinding` is a functor, so sequencing and the domain's laws
are preserved strictly. -/
def program (calculusBinding : P ⥤ E) (T : Monad E) : P ⥤ Environment T :=
  calculusBinding ⋙ executionBinding T

variable {T T' : Monad E}

/-- A change of platform over the same execution domain. -/
def rebindExecution (φ : MonadHom T T') : Environment T ⥤ Environment T' where
  obj X := .mk T' X.of
  map {X Y} f := .mk (f.of ≫ φ.app Y.of)
  map_id X := by
    apply Kleisli.hom_ext
    exact φ.app_η X.of
  map_comp {X Y Z} f g := by
    apply Kleisli.hom_ext
    change (f.of ≫ T.map g.of ≫ T.μ.app Z.of) ≫ φ.app Z.of =
      (f.of ≫ φ.app Y.of) ≫ T'.map (g.of ≫ φ.app Z.of) ≫ T'.μ.app Z.of
    have hμ := φ.app_μ Z.of
    have hn := φ.naturality (g.of ≫ φ.app Z.of)
    simp only [Category.assoc, Functor.map_comp] at hμ hn ⊢
    have hn' := congrArg (· ≫ T'.μ.app Z.of) hn
    simp only [Category.assoc] at hn'
    rw [hμ, hn']

/-- The same algorithms on two platforms: moving a program to another
platform changes only the binding. The realisation is untouched. -/
theorem rebind_program_map (φ : MonadHom T T') (calculusBinding : P ⥤ E) {X Y : P} (f : X ⟶ Y) :
    (rebindExecution φ).map ((program calculusBinding T).map f) = (program calculusBinding T').map f := by
  apply Kleisli.hom_ext
  change (calculusBinding.map f ≫ T.η.app _) ≫ φ.app _ = calculusBinding.map f ≫ T'.η.app _
  rw [Category.assoc, φ.app_η]

end Programs

/-! Section 3, requirements and applications, is in `Application.lean`. -/

/-! ## 4. Tiers and instances

A higher tier may hold refined instances and further detail. Each of its
entities is an instance of an object of the model below. -/

section Tiers

variable {W : Type u₁} [Category.{v₁} W] {A : Type u₂} [Category.{v₂} A]

/-- If realising into a tier and then reading back what each entity is an
instance of returns the model, the realisation conflates nothing: distinct
processes of the model stay distinct. A tier may distinguish more than the
model; it may not distinguish less. -/
theorem binding_faithful (calculusBinding : W ⥤ A) (instanceOf : A ⥤ W)
    (back : calculusBinding ⋙ instanceOf ≅ 𝟭 W) : calculusBinding.Faithful :=
  Functor.Faithful.of_comp_iso back

/-- Under the same condition every object of the model has an instance in
the tier: nothing of the model is lost. -/
theorem instanceOf_essSurj (calculusBinding : W ⥤ A) (instanceOf : A ⥤ W)
    (back : calculusBinding ⋙ instanceOf ≅ 𝟭 W) : instanceOf.EssSurj :=
  ⟨fun w => ⟨calculusBinding.obj w, ⟨back.app w⟩⟩⟩

end Tiers

end WorldModel
