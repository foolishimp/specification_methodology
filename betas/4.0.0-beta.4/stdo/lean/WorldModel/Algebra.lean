module
/-
Algebra and calculus, each with its mathematical meaning.

* Algebra: a presentation. Primitive objects and primitive processes
  (generators), and laws (equations between composites). The domain is
  the category they generate.
* Calculus: total measurements over the algebra that are additive along
  composition, so the measure of a whole process is the sum over its
  steps.

Commentary, not ratified method text.
-/
public import Mathlib.CategoryTheory.PathCategory.Basic
public import Mathlib.CategoryTheory.Quotient
public import Mathlib.Algebra.Group.Defs

@[expose] public section

open CategoryTheory

namespace WorldModel

universe v₁ v₂ v₃ u₁ u₂ u₃

/-! ## Algebra: generators and laws -/

section Algebra

variable (V : Type u₁) [Quiver.{v₁} V]

/-- The laws of an algebra: which composites of primitive processes are
declared equal. -/
abbrev Laws := HomRel (Paths V)

variable {V}

/-- The domain an algebra generates: all composites of the primitive
processes, identified exactly as the laws require. -/
abbrev Generated (laws : Laws V) : Type u₁ := CategoryTheory.Quotient laws

variable {E : Type u₂} [Category.{v₂} E] (laws : Laws V)

/-- A realisation is fixed by where the primitives go. If that assignment
satisfies every law, it extends to the whole domain. So lawfulness is one
check per law. -/
def realiseFromPrimitives (prim : V ⥤q E)
    (lawful : ∀ (x y : Paths V) (f g : x ⟶ y), laws f g →
      (Paths.lift prim).map f = (Paths.lift prim).map g) :
    Generated laws ⥤ E :=
  CategoryTheory.Quotient.lift laws (Paths.lift prim) lawful

/-- Two realisations that agree on the generated paths are the same
realisation: nothing beyond the primitives and the laws is left to choose. -/
theorem realise_unique (F G : Generated laws ⥤ E)
    (h : CategoryTheory.Quotient.functor laws ⋙ F = CategoryTheory.Quotient.functor laws ⋙ G) :
    F = G :=
  CategoryTheory.Quotient.lift_unique' laws F G h

end Algebra

/-! ## Calculus: additive total measurements -/

section Calculus

variable {D : Type u₁} [Category.{v₁} D] (M : Type u₂) [AddMonoid M]

/-- A term of the calculus: a total measurement of every process of the
domain, zero on doing nothing and additive along sequencing. Profit and
loss over a period is such a measurement. -/
structure Measure (D : Type u₁) [Category.{v₁} D] (M : Type u₂) [AddMonoid M] where
  /-- The value measured on a process. It is total: every process has one. -/
  val : ∀ {X Y : D}, (X ⟶ Y) → M
  val_id : ∀ X : D, val (𝟙 X) = 0
  val_comp : ∀ {X Y Z : D} (f : X ⟶ Y) (g : Y ⟶ Z), val (f ≫ g) = val f + val g

variable {M}

/-- The explain: over three steps the whole equals the sum of the parts,
with no unexplained remainder. -/
theorem Measure.explain (m : Measure D M) {W X Y Z : D}
    (f : W ⟶ X) (g : X ⟶ Y) (h : Y ⟶ Z) :
    m.val (f ≫ g ≫ h) = m.val f + m.val g + m.val h := by
  rw [m.val_comp, m.val_comp, add_assoc]

/-- A measurement is carried to any tier that can be read back: measuring
through the reading gives a measurement again. A calculus term defined
once on the domain is thereby defined on every tier above it. -/
def Measure.along {A : Type u₃} [Category.{v₃} A] (m : Measure D M) (instanceOf : A ⥤ D) :
    Measure A M where
  val f := m.val (instanceOf.map f)
  val_id X := by rw [instanceOf.map_id, m.val_id]
  val_comp f g := by rw [instanceOf.map_comp, m.val_comp]

end Calculus

end WorldModel
