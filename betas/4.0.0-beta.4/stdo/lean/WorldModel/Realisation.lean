module
/-
Realisation: a process domain into a computational calculus, then into an
execution environment, primitive by primitive.

The owner: "the computational domain of IT has its own set of algorithms
to realise a function in the domain of business into the domain of IT and
then binds to a technology stack to realise it"; "the programs within each
category are unrealised until they hit a material computational model ...
the same algorithms can be conded as IT or manual labor".

* `V`: the primitives of the process domain (book, value, settle).
* `K`: the catalogue of the computational calculus.
* Calculus binding: each business primitive as a composite of catalogue
  algorithms.
* Execution binding: each catalogue algorithm as a step of the
  environment. A step may cost, refuse, wait or ask a person; the
  environment is any category, a Kleisli category in particular.
* `read`: the environment read back at the domain's boundary.

Commentary, not ratified method text.
-/
public import Mathlib.CategoryTheory.PathCategory.Basic
public import WorldModel.Algebra

@[expose] public section

open CategoryTheory

namespace WorldModel

universe v₁ v₂ v₃ v₄ u₁ u₂ u₃ u₄ w v₅ v₆ u₅ u₆

/-- Extending an assignment on primitives and then applying a functor is
extending the composed assignment. -/
theorem lift_comp {V : Type u₁} [Quiver.{v₁} V] {C : Type u₂} [Category.{v₂} C]
    {D : Type u₃} [Category.{v₃} D] (φ : V ⥤q C) (F : C ⥤ D) :
    Paths.lift φ ⋙ F = Paths.lift (φ ⋙q F.toPrefunctor) := by
  apply Paths.lift_unique
  rw [← Functor.toPrefunctor_comp, ← Prefunctor.comp_assoc, Paths.lift_spec]

section Realisation

variable {V : Type u₁} [Quiver.{v₁} V] {K : Type u₂} [Quiver.{v₂} K]
  {Env : Type u₃} [Category.{v₃} Env] {B : Type u₄} [Category.{v₄} B]

/-- A program: the calculus binding followed by the execution binding.
Both are given on primitives only. -/
def realise (calculusBinding : V ⥤q Paths K) (executionBinding : K ⥤q Env) : Paths V ⥤ Env :=
  Paths.lift calculusBinding ⋙ Paths.lift executionBinding

/-- Correctness, one check per primitive. If each realised primitive,
read back at the boundary, is what the domain says it does, then every
program is. -/
theorem realise_correct (calculusBinding : V ⥤q Paths K) (executionBinding : K ⥤q Env)
    (read : Env ⥤ B) (spec : V ⥤q B)
    (perPrimitive :
      calculusBinding ⋙q (Paths.lift executionBinding ⋙ read).toPrefunctor = spec) :
    realise calculusBinding executionBinding ⋙ read = Paths.lift spec := by
  rw [realise, Functor.assoc, lift_comp, perPrimitive]

/-- IT or manual labour. Two realisations of the same domain, through two
different calculi into two different environments, each correct per
primitive, read the same at the domain's boundary on every process. They
differ only in what their environments measure. A mixed realisation, a
person for some primitives and a machine for others, is one more binding
and is covered by the same check. -/
theorem same_at_boundary {K' : Type u₅} [Quiver.{v₅} K'] {Env' : Type u₆}
    [Category.{v₆} Env']
    (cb : V ⥤q Paths K) (eb : K ⥤q Env) (read : Env ⥤ B)
    (cb' : V ⥤q Paths K') (eb' : K' ⥤q Env') (read' : Env' ⥤ B) (spec : V ⥤q B)
    (h : cb ⋙q (Paths.lift eb ⋙ read).toPrefunctor = spec)
    (h' : cb' ⋙q (Paths.lift eb' ⋙ read').toPrefunctor = spec) :
    realise cb eb ⋙ read = realise cb' eb' ⋙ read' := by
  rw [realise_correct cb eb read spec h, realise_correct cb' eb' read' spec h']

/-- A realisation that satisfies the domain's laws is a functor on the
domain itself. One check per law. -/
def realiseOnDomain (laws : Laws V) (cb : V ⥤q Paths K) (eb : K ⥤q Env)
    (lawful : ∀ (x y : Paths V) (f g : x ⟶ y), laws f g →
      (realise cb eb).map f = (realise cb eb).map g) :
    Generated laws ⥤ Env :=
  CategoryTheory.Quotient.lift laws (realise cb eb) lawful

/-- "Unrealised until they hit a material computational model": cost and
time are measurements of the environment. A program has them only once it
is bound; they are the environment's measurement read through the
realisation. -/
def programMeasure {M : Type w} [AddMonoid M] (m : Measure Env M)
    (cb : V ⥤q Paths K) (eb : K ⥤q Env) : Measure (Paths V) M :=
  m.along (realise cb eb)

end Realisation

end WorldModel
