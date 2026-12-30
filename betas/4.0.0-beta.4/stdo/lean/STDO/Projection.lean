import STDO.Foundations
import WorldModel.Domain

/-! ### What a set of observed values can determine -/

namespace WorldModel

universe u v w i j

/-- Take X to be the states satisfying the chosen axioms. A total answer
can be read uniquely on the reachable observations exactly when it is
constant on each fibre. No value is prescribed on unreachable inputs. -/
theorem factorsThrough_iff_unique_reader {X : Type u} {V : Type v} {A : Type w}
    (observe : X → V) (answer : X → A) :
    Function.FactorsThrough answer observe ↔
      ∃! read : Set.range observe → A,
        ∀ x, read (Set.rangeFactorization observe x) = answer x := by
  constructor
  · intro same
    let read := fun v : Set.range observe => answer (Classical.choose v.property)
    have spec (x : X) : read (Set.rangeFactorization observe x) = answer x :=
      same (Classical.choose_spec (Set.rangeFactorization observe x).property)
    refine ⟨read, spec, ?_⟩
    intro other agrees
    funext v
    obtain ⟨x, rfl⟩ := Set.rangeFactorization_surjective v
    exact (agrees x).trans (spec x).symm
  · rintro ⟨read, spec, _⟩ x y eq
    exact (spec x).symm.trans ((congrArg read (Subtype.ext eq)).trans (spec y))

/-- The admissibility predicate can relate different coordinates. Only
compare assignments satisfying it. Coordinates may have different types. -/
theorem variables_iff_unique_reader {I : Type i} {Value : I → Type j}
    (admissible : ((i : I) → Value i) → Prop) (s : Set I)
    {A : Type w} (answer : Subtype admissible → A) :
    (∀ x y : Subtype admissible, (∀ i ∈ s, x.val i = y.val i) → answer x = answer y) ↔
      ∃! read : Set.range (fun x : Subtype admissible => s.domRestrict x.val) → A,
        ∀ x, read (Set.rangeFactorization (fun y : Subtype admissible => s.domRestrict y.val) x)
          = answer x := by
  rw [← factorsThrough_iff_unique_reader]
  simp [Function.FactorsThrough, funext_iff, Set.domRestrict]

/-- Requiring one observation to support *every* question includes the
identity question, hence precludes any loss of distinctions between states. -/
theorem all_answers_iff_injective {X : Type u} {V : Type v} (observe : X → V) :
    (∀ (A : Type u) (answer : X → A), Function.FactorsThrough answer observe) ↔
      Function.Injective observe :=
  ⟨fun all => all X id, fun inj _ answer => inj.factorsThrough answer⟩

open CategoryTheory

/-- Apply the same result to each hom-set. The endpoints remain fixed,
so these readers make no claim about distinguishing source objects. -/
theorem Question.adequate_iff_unique_readers {C : Type u} [Category.{v} C]
    {B : Type i} [Category.{j} B] {A : Type w} (q : Question C A) (obs : C ⥤ B) :
    q.Adequate obs ↔ ∀ X Y : C,
      ∃! read : Set.range (fun f : X ⟶ Y => obs.map f) → A,
        ∀ f : X ⟶ Y, read (Set.rangeFactorization obs.map f) = q.ask f := by
  constructor
  · intro h X Y
    exact (factorsThrough_iff_unique_reader obs.map q.ask).mp (fun f g => h f g)
  · intro h X Y f g eq
    exact (factorsThrough_iff_unique_reader obs.map q.ask).mpr (h X Y) eq

end WorldModel

/- A question on parallel arrows alone cannot distinguish two objects.
   A consumer may need both sorts of answers to survive each projection. -/
namespace STDO
open CategoryTheory

universe u v w x y z i j

structure Questions (C : Type u) [Category.{v} C] (I : Type i) (A : Type j) where
  identity : C → I
  process : WorldModel.Question C A

variable {C : Type u} [Category.{v} C] {D : Type w} [Category.{x} D]
  {E : Type y} [Category.{z} E] {I : Type i} {A : Type j}

structure PreservesAnswers (p : Questions C I A) (q : Questions D I A) (F : C ⥤ D) : Prop where
  objects : ∀ X, q.identity (F.obj X) = p.identity X
  arrows : ∀ {X Y : C} (f : X ⟶ Y), q.process.ask (F.map f) = p.process.ask f

namespace PreservesAnswers

theorem identity (p : Questions C I A) : PreservesAnswers p p (𝟭 C) :=
  ⟨fun _ => rfl, fun _ => rfl⟩

variable {p : Questions C I A} {q : Questions D I A} {r : Questions E I A}
  {F : C ⥤ D} {G : D ⥤ E}

theorem comp (first : PreservesAnswers p q F) (second : PreservesAnswers q r G) :
    PreservesAnswers p r (F ⋙ G) where
  objects X := (second.objects (F.obj X)).trans (first.objects X)
  arrows f := (second.arrows (F.map f)).trans (first.arrows f)

theorem adequate (h : PreservesAnswers p q F) : p.process.Adequate F := by
  intro X Y f g eq
  rw [← h.arrows f, ← h.arrows g, eq]

theorem distinguish (h : PreservesAnswers p q F) {X Y : C}
    (separated : p.identity X ≠ p.identity Y) : F.obj X ≠ F.obj Y := by
  intro eq
  exact separated ((h.objects X).symm.trans ((congrArg q.identity eq).trans (h.objects Y)))

theorem in_context (h : PreservesAnswers p q F) {X Y : C} (f g : X ⟶ Y)
    (same : F.map f = F.map g) : WorldModel.needed p.process f g :=
  WorldModel.adequate_le_needed p.process F h.adequate f g same

end PreservesAnswers
end STDO
