module
/-
Requirements, applications and intent.

The owner: "an app is a program, a program is usually an app";
"applicaitons have requirements"; "AND requirements is what makes it all
useful"; "INTENT -> Application"; and

  "algorthims have real world performance characteristics, everything
  happens in the real world, oil needs to be shipped and refined,
  agriculture grown and sold seasonly, memory has bandwidth, CPU have
  performance characteristics, some architectures have memory boundries,
  some are io optimised, this is part of the requirements of the
  computation in reality"

Requirements have three parts:

* select: the primitives `V` the application must cover, and what each
  must do at the boundary;
* choose: which realisations are admitted;
* bound: a budget for each primitive in the environment's
  characteristics.

Characteristics are measurements of the environment in an ordered monoid
`M`. The monoid's operation is how the characteristic combines along a
process: sum for elapsed time, cost, fuel or energy; maximum for peak
memory or peak load. Several characteristics at once are a product
(`Measure.prod`). This holds for a refinery or a growing season as for a
processor: every realisation ends in an environment that has them.

Commentary, not ratified method text.
-/
public import Mathlib.Algebra.Order.Monoid.Defs
public import Mathlib.Algebra.Group.Prod
public import WorldModel.Realisation

@[expose] public section

open CategoryTheory

namespace WorldModel

universe v₁ v₂ v₃ v₄ u₁ u₂ u₃ u₄ w w'

/-- Several characteristics measured together: time and peak memory,
cost and elapsed days. -/
def Measure.prod {D : Type u₁} [Category.{v₁} D] {M : Type w} {N : Type w'}
    [AddMonoid M] [AddMonoid N] (m : Measure D M) (n : Measure D N) : Measure D (M × N) where
  val f := (m.val f, n.val f)
  val_id X := by rw [m.val_id, n.val_id]; rfl
  val_comp f g := by rw [m.val_comp, n.val_comp]; rfl

section

variable (V : Type u₁) [Quiver.{v₁ + 1} V] (Env : Type u₃) [Category.{v₃} Env]
  (B : Type u₄) [Category.{v₄} B] (M : Type w) [AddCommMonoid M]

/-- Requirements over selected primitives `V`. -/
structure Requirements where
  /-- Select: what each selected primitive must do, at the boundary. -/
  function : V ⥤q B
  /-- Bound: the budget, in the environment's characteristics. It is a
  measurement of the selected part, so a budget per primitive fixes it. -/
  budget : Measure (Paths V) M
  /-- Choose: which programs are admitted (a named catalogue entry, an
  architecture of a given kind, a season in which the step can run). -/
  admits : (Paths V ⥤ Env) → Prop

variable {V Env B M} [Preorder M] [IsOrderedAddMonoid M]

/-- An application: a program with the evidence that it fulfils its
requirements. `read` is the environment at the domain's boundary;
`characteristics` is what the environment really costs. -/
structure Application (R : Requirements V Env B M) (read : Env ⥤ B)
    (characteristics : Measure Env M) where
  /-- An application is a program. -/
  program : Paths V ⥤ Env
  /-- Each selected primitive does what is required. -/
  correct : Paths.of V ⋙q (program ⋙ read).toPrefunctor = R.function
  /-- Each selected primitive is within its budget. -/
  within : ∀ {a b : V} (e : a ⟶ b),
    characteristics.val (program.map ((Paths.of V).map e)) ≤ R.budget.val ((Paths.of V).map e)
  /-- The program is one the requirements admit. -/
  admitted : R.admits program

variable {R : Requirements V Env B M} {read : Env ⥤ B} {characteristics : Measure Env M}

omit [IsOrderedAddMonoid M] in
/-- An application does what is required on every process built from the
selected primitives, not only on each primitive. -/
theorem Application.fulfils (app : Application R read characteristics) :
    app.program ⋙ read = Paths.lift R.function :=
  Paths.lift_unique _ _ app.correct

/-- An application is within budget on every process: per-primitive
bounds compose. It is a bound, not an equality. -/
theorem Application.within_total (app : Application R read characteristics)
    {a b : Paths V} (p : a ⟶ b) :
    characteristics.val (app.program.map p) ≤ R.budget.val p := by
  refine Paths.induction_fixed_source
    (P := fun {b} p => characteristics.val (app.program.map p) ≤ R.budget.val p) ?_ ?_ p
  · rw [Functor.map_id, characteristics.val_id, R.budget.val_id]
  · intro u v p q ih
    rw [Functor.map_comp, characteristics.val_comp, R.budget.val_comp]
    exact add_le_add ih (app.within q)

/-- Everything happens in the real world: an environment has limits (a
memory boundary, a pipeline's capacity, the length of a season). A process
whose budget is within the limit really fits. -/
theorem Application.fits (app : Application R read characteristics) (limit : M)
    {a b : Paths V} (p : a ⟶ b) (h : R.budget.val p ≤ limit) :
    characteristics.val (app.program.map p) ≤ limit :=
  le_trans (app.within_total p) h

/-- A program in the two-step form is an application once each primitive
is checked: correct at the boundary, within budget, admitted. -/
def Application.ofRealisation {K : Type u₂} [Quiver.{v₂ + 1} K]
    (cb : V ⥤q Paths K) (eb : K ⥤q Env)
    (perPrimitive : cb ⋙q (Paths.lift eb ⋙ read).toPrefunctor = R.function)
    (within : ∀ {a b : V} (e : a ⟶ b),
      characteristics.val ((realise cb eb).map ((Paths.of V).map e)) ≤ R.budget.val ((Paths.of V).map e))
    (admitted : R.admits (realise cb eb)) : Application R read characteristics where
  program := realise cb eb
  correct := by
    rw [realise_correct cb eb read R.function perPrimitive, Paths.lift_spec]
  within := within
  admitted := admitted

/-! ### INTENT -> Application

An intent is the coarsest statement of what is wanted: a property of the
behaviour at the boundary. Requirements refine an intent when the function
they require has that property. -/

omit [IsOrderedAddMonoid M] in
/-- INTENT -> Application. An application of requirements that refine an
intent satisfies the intent. Without requirements there is nothing to
check a program against, which is why requirements make it useful. -/
theorem Application.meets_intent (intent : (Paths V ⥤ B) → Prop)
    (refines : intent (Paths.lift R.function)) (app : Application R read characteristics) :
    intent (app.program ⋙ read) := by
  rw [app.fulfils]
  exact refines

end

end WorldModel
