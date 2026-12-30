module
/-
Hypothesis H1 of the method, written out.

FOUNDATIONS, Algebra, Formal fragment (3.3.0-rc.24) carries this as an
unresolved hypothesis:

  "with 𝒜 the free category on typed primitives, ℐ the selected carrier
  sets with total functions and 𝒞_H pairs of functions with additive
  costs, S: 𝒜 → ℐ and R_H: 𝒜 → 𝒞_H would be functors"

and says that S and R_H "are not defined on arrows" and that "no
preservation of identities or composition is proved".

This file defines the three categories and the two maps on objects and on
arrows, and obtains preservation of identities and composition from
Mathlib's free-category construction. It reads the three accounts of a
construction (FOUNDATIONS, Accounts of a construction) as:

* algorithmic description      : 𝒜
* informational interpretation : S : 𝒜 ⥤ ℐ
* computational realisation    : R_H : 𝒜 ⥤ 𝒞_H

What it does NOT establish: the further H1 clause that S is "neither
faithful nor an equivalence" (that needs a particular S), the semantic
adequacy of any chosen S, and anything about a runtime. It is commentary,
not ratified method text.
-/
public import Mathlib.CategoryTheory.PathCategory.Basic
public import Mathlib.CategoryTheory.Types.Basic
public import Mathlib.CategoryTheory.Monad.Kleisli
public import WorldModel.Algebra

@[expose] public section

open CategoryTheory

namespace WorldModel.H1

universe u v w

/- The typed primitives: primitive types as vertices, primitive
operations as edges. -/
variable (Prim : Type u) [Quiver.{v + 1} Prim]

/-- 𝒜: the free category on the typed primitives. An arrow is a finite
sequence of primitive operations; this is the algorithmic description. -/
abbrev 𝒜 : Type u := Paths Prim

/-- ℐ: carrier sets with total functions. -/
abbrev ℐ : Type (u + 1) := Type u

/-- 𝒞_H: an architecture `H` is given as a monad on carrier sets; its
arrows are the computations on that architecture. -/
abbrev 𝒞 (H : Monad (Type u)) : Type (u + 1) := Kleisli H

variable {Prim}

/-- S: the informational interpretation. It is fixed by a carrier set for
each primitive type and a total function for each primitive operation, and
is defined on every arrow of 𝒜. -/
def S (carrier : Prim ⥤q Type u) : 𝒜 Prim ⥤ ℐ :=
  Paths.lift carrier

/-- R_H: the computational realisation on architecture `H`. It is fixed
by a computation for each primitive operation, and is defined on every
arrow of 𝒜. -/
def R (H : Monad (Type u)) (impl : Prim ⥤q 𝒞 H) : 𝒜 Prim ⥤ 𝒞 H :=
  Paths.lift impl

/-- S preserves identities. -/
theorem S_map_id (carrier : Prim ⥤q Type u) (X : 𝒜 Prim) :
    (S carrier).map (𝟙 X) = 𝟙 ((S carrier).obj X) :=
  (S carrier).map_id X

/-- S preserves composition. -/
theorem S_map_comp (carrier : Prim ⥤q Type u) {X Y Z : 𝒜 Prim} (f : X ⟶ Y) (g : Y ⟶ Z) :
    (S carrier).map (f ≫ g) = (S carrier).map f ≫ (S carrier).map g :=
  (S carrier).map_comp f g

/-- R_H preserves identities. -/
theorem R_map_id (H : Monad (Type u)) (impl : Prim ⥤q 𝒞 H) (X : 𝒜 Prim) :
    (R H impl).map (𝟙 X) = 𝟙 ((R H impl).obj X) :=
  (R H impl).map_id X

/-- R_H preserves composition. -/
theorem R_map_comp (H : Monad (Type u)) (impl : Prim ⥤q 𝒞 H) {X Y Z : 𝒜 Prim}
    (f : X ⟶ Y) (g : Y ⟶ Z) :
    (R H impl).map (f ≫ g) = (R H impl).map f ≫ (R H impl).map g :=
  (R H impl).map_comp f g

/-- S is the only functor that sends each primitive to its chosen carrier
and function: the interpretation is determined by the primitives. -/
theorem S_unique (carrier : Prim ⥤q Type u) (Φ : 𝒜 Prim ⥤ ℐ)
    (h : Paths.of Prim ⋙q Φ.toPrefunctor = carrier) : Φ = S carrier :=
  Paths.lift_unique carrier Φ h

/-- Additive cost on the architecture gives additive cost on algorithms:
the cost of a sequence of primitives is the sum of the costs of its
realised steps. -/
def cost {M : Type w} [AddMonoid M] (H : Monad (Type u)) (impl : Prim ⥤q 𝒞 H)
    (c : Measure (𝒞 H) M) : Measure (𝒜 Prim) M :=
  c.along (R H impl)

end WorldModel.H1
