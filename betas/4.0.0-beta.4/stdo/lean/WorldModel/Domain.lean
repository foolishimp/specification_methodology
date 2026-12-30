module
/-
A domain: one definition for a process domain and for a computational
calculus.

The owner: "specialised categories, one the computational calculus is a
world model carrying the algebra and calculus ... Business domain, various
process domain models, trading, finance etc. carry the algebra and
calculus for those domains"; "the category of the world model must account
for the NEEDED abstraction of the real world".

WORLD_MODEL, "The Markov-object construct" (3.3.0-rc.24): a Markov object
is "a stable self-bounding pattern in a constraint structure whose
internal state can be reasoned about through its effective blanket", and
the effective blanket is a "projection ... along which object identity is
preserved under treatment".

Reading used here: the blanket is a functor from the domain's processes
(treatments) to what is visible at boundaries. A functor preserves
identity arrows and composition. Distinct objects can still have the
same image. A use that needs an object distinction must justify its
preservation separately, as in STDO.PreservesAnswers.distinguish.

Commentary, not ratified method text.
-/
public import Mathlib.CategoryTheory.EssentialImage
public import WorldModel.Basic
public import WorldModel.Algebra

@[expose] public section

open CategoryTheory

namespace WorldModel

universe v₁ v₂ v₃ u₁ u₂ u₃

/-- A domain: typed primitives, laws, and a blanket. Trading is one
(deal; book, value, risk-assess, settle; amend then cancel is cancel).
The computational calculus is another (data types; catalogue algorithms;
their laws). Both are values of this one type: they are peers. -/
structure Domain where
  /-- Primitive object types, with primitive processes as edges. -/
  Prim : Type u₁
  [quiver : Quiver.{v₁ + 1} Prim]
  /-- The algebra's laws. -/
  laws : Laws Prim
  /-- What is visible at boundaries. -/
  Bdry : Type u₂
  [bdryCat : Category.{v₂} Bdry]
  /-- The effective blanket: every generated process read at the
  boundary. -/
  blanket : Generated laws ⥤ Bdry

attribute [instance] Domain.quiver Domain.bdryCat

namespace Domain

variable (d : Domain.{v₁, v₂, u₁, u₂})

/-- The domain's category: its generated processes, identified exactly
when the blanket does not tell them apart. -/
abbrev Processes : Type u₁ := Model d.blanket

/-- The full subcategory of boundary objects isomorphic to an image.
Different source objects can have the same boundary image. -/
abbrev Entity : Type u₂ := (atBoundary d.blanket).EssImageSubcategory

/-- Each process of the domain, as a process between entities. -/
def entities : d.Processes ⥤ d.Entity := (atBoundary d.blanket).toEssImage

/-- Every entity is reached up to isomorphism. -/
instance : d.entities.EssSurj := inferInstanceAs (atBoundary d.blanket).toEssImage.EssSurj

/-- Faithfulness reflects equality of parallel processes, with both
endpoints fixed. It does not imply injectivity on objects. -/
instance : d.entities.Faithful := inferInstanceAs (atBoundary d.blanket).toEssImage.Faithful

end Domain

/-! ## The needed abstraction

"Needed" is needed by something: the questions asked of the model
(requirements and measurements). A grain is adequate for a question when
processes it merges get the same answer. The needed abstraction is the
coarsest adequate grain. -/

section Needed

variable {C : Type u₁} [Category.{v₁} C] {α : Type u₃}

/-- A question asked of every process: a requirement's verdict, a
measurement's value. -/
structure Question (C : Type u₁) [Category.{v₁} C] (α : Type u₃) where
  ask : ∀ {X Y : C}, (X ⟶ Y) → α

/-- A grain is adequate for a question when it never merges two processes
the question tells apart. -/
def Question.Adequate (q : Question C α) {B : Type u₂} [Category.{v₂} B] (obs : C ⥤ B) : Prop :=
  ∀ {X Y : C} (f g : X ⟶ Y), obs.map f = obs.map g → q.ask f = q.ask g

/-- The needed grain of a question: two processes are the same when the
question cannot tell them apart in any context. -/
def needed (q : Question C α) : HomRel C := fun X Y f g =>
  ∀ {W Z : C} (h : W ⟶ X) (k : Y ⟶ Z), q.ask (h ≫ f ≫ k) = q.ask (h ≫ g ≫ k)

/-- The needed model of a question. -/
abbrev Needed (q : Question C α) : Type u₁ := CategoryTheory.Quotient (needed q)

/-- The needed grain is itself adequate: it answers the question. -/
theorem needed_answers (q : Question C α) {X Y : C} (f g : X ⟶ Y) (h : needed q f g) :
    q.ask f = q.ask g := by
  simpa using h (𝟙 X) (𝟙 Y)

/-- It is the coarsest adequate grain: whatever any adequate grain merges,
the needed grain merges. -/
theorem adequate_le_needed (q : Question C α) {B : Type u₂} [Category.{v₂} B] (obs : C ⥤ B)
    (hq : q.Adequate obs) {X Y : C} (f g : X ⟶ Y) (h : obs.map f = obs.map g) :
    needed q f g := by
  intro W Z h' k
  apply hq
  simp [h]

/-- So every adequate model maps onto the needed model: an adequate model
may carry more detail than is needed, never less. -/
def toNeeded (q : Question C α) {B : Type u₂} [Category.{v₂} B] (obs : C ⥤ B)
    (hq : q.Adequate obs) : Model obs ⥤ Needed q :=
  CategoryTheory.Quotient.lift obs.homRel (CategoryTheory.Quotient.functor (needed q))
    (fun _ _ f g h => CategoryTheory.Quotient.sound _ (adequate_le_needed q obs hq f g h))

/-- Equivalence survives arbitrary composition on either side. Thus forming
the quotient cannot introduce any additional identifications. -/
instance neededCongruence (q : Question C α) : Congruence (needed q) where
  comp_left := by
    intro X Y Z f g g' same W T h k
    simpa only [Category.assoc] using same (h ≫ f) k
  comp_right := by
    intro X Y Z f f' g same W T h k
    simpa only [Category.assoc] using same h (g ≫ k)
  equivalence := {
    refl := by intro f W Z h k; rfl
    symm := by intro f g same W Z h k; exact (same h k).symm
    trans := by intro f g l fg gl W Z h k; exact (fg h k).trans (gl h k)
  }

/-- The quotient merges exactly the pairs that agree in every context. -/
theorem needed_map_eq_iff (q : Question C α) {X Y : C} (f g : X ⟶ Y) :
    (CategoryTheory.Quotient.functor (needed q)).map f =
      (CategoryTheory.Quotient.functor (needed q)).map g ↔ needed q f g :=
  CategoryTheory.Quotient.functor_map_eq_iff (needed q) f g

theorem needed_adequate (q : Question C α) :
    q.Adequate (CategoryTheory.Quotient.functor (needed q)) :=
  fun f g eq => needed_answers q f g ((needed_map_eq_iff q f g).mp eq)

variable {B : Type u₂} [Category.{v₂} B]

/-- The comparison commutes with the two quotient projections from C. -/
theorem abstracts_comp_toNeeded (q : Question C α) (obs : C ⥤ B) (hq : q.Adequate obs) :
    abstracts obs ⋙ toNeeded q obs hq = CategoryTheory.Quotient.functor (needed q) :=
  CategoryTheory.Quotient.lift_spec _ _ _

/-- Any such factor already suffices for recovering the answers. -/
theorem Question.adequate_of_factor (q : Question C α) (obs : C ⥤ B)
    (F : Model obs ⥤ Needed q)
    (factor : abstracts obs ⋙ F = CategoryTheory.Quotient.functor (needed q)) :
    q.Adequate obs := by
  have hq : q.Adequate (CategoryTheory.Quotient.functor (needed q)) := needed_adequate q
  rw [← factor] at hq
  intro X Y f g eq
  exact hq f g (congrArg F.map ((abstracts_map_eq_iff obs f g).mpr eq))

/-- Universal property for parallel processes. The comparison starts at
the quotient induced by the observation, retaining the objects of C. -/
theorem Question.adequate_iff_unique_factor (q : Question C α) (obs : C ⥤ B) :
    q.Adequate obs ↔ ∃! F : Model obs ⥤ Needed q,
      abstracts obs ⋙ F = CategoryTheory.Quotient.functor (needed q) := by
  constructor
  · intro hq
    have commutes := abstracts_comp_toNeeded q obs hq
    exact ⟨toNeeded q obs hq, commutes, fun F eq =>
      CategoryTheory.Quotient.lift_unique' obs.homRel F _ (eq.trans commutes.symm)⟩
  · rintro ⟨F, factor, _⟩
    exact q.adequate_of_factor obs F factor

end Needed

end WorldModel
