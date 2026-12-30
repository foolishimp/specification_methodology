module
/-
Calendars: time as position.

The owner, 2026-12-07: "i should support calendars from the get go".

`SpaceTime.lean` has durations only. A calendar adds positions: a
duration moves a position, a process that starts at one position ends at
another, positions fall into periods, and a fact carries the position it
is about and the position at which it became known.

Encoded here:

* A calendar is a domain's positions moved by that domain's durations.
  Each domain has its own.
* Where a process ends, and that ends compose along a process.
* A map between two domains' calendars that respects their durations. If
  the times agree on each primitive, every process ends at the
  corresponding position in the other calendar. An equivalence of
  calendars carries both ways.
* Periods (day, month, season) and coarser periods over them.
* A fact has the position it is about and the position it became known.
  They are different types. What is visible stays visible.

Commentary, not ratified method text.
-/
public import Mathlib.Algebra.Group.Action.Defs
public import Mathlib.Algebra.Group.Hom.Defs
public import Mathlib.Order.Hom.Basic
public import WorldModel.SpaceTime

@[expose] public section

open CategoryTheory

namespace WorldModel

universe v₁ v₃ u₁ u₃ w w' x x' y y' z

/-! ## Positions and where a process ends -/

section Position

variable {V : Type u₁} [Quiver.{v₁ + 1} V] {Env : Type u₃} [Category.{v₃} Env]
  {D : Type w} {D' : Type w'} [AddCommMonoid D] [AddCommMonoid D']
  {P : Type x} {P' : Type x'} [AddAction D P] [AddAction D' P']

/-- Where a process ends on the domain's calendar, given where it starts. -/
def endsAt (time : Measure (Paths V) D) {a b : Paths V} (p : a ⟶ b) (start : P) : P :=
  time.val p +ᵥ start

/-- A process that does nothing ends where it starts. -/
theorem endsAt_id (time : Measure (Paths V) D) (a : Paths V) (start : P) :
    endsAt time (𝟙 a) start = start := by
  simp [endsAt, time.val_id]

/-- The second part of a process starts where the first part ends. -/
theorem endsAt_comp (time : Measure (Paths V) D) {a b c : Paths V}
    (p : a ⟶ b) (q : b ⟶ c) (start : P) :
    endsAt time (p ≫ q) start = endsAt time q (endsAt time p start) := by
  simp only [endsAt, time.val_comp]
  rw [add_comm, add_vadd]

/-- A map of durations that respects adding them is a declared relation
between two domains' times. -/
def TimeRelation.ofHom (e : D →+ D') : TimeRelation D D' where
  holds a b := e a = b
  zero := map_zero e
  add := by
    intro a a' b b' h h'
    rw [map_add, h, h']

/-- A map from one domain's calendar to another's: positions go to
positions, and moving by a duration on one side is moving by the
corresponding duration on the other. A trading calendar against a batch
schedule; a growing season against a planning year. -/
structure CalendarMap (e : D →+ D') (P : Type x) (P' : Type x')
    [AddAction D P] [AddAction D' P'] where
  toFun : P → P'
  shift : ∀ (d : D) (p : P), toFun (d +ᵥ p) = e d +ᵥ toFun p

/-- If the two times agree on each primitive, every process ends, on the
other domain's calendar, where its realisation ends. One check per
primitive. -/
theorem ends_carried {e : D →+ D'} (c : CalendarMap e P P')
    (domainTime : Measure (Paths V) D) (runTime : Measure Env D')
    (program : Paths V ⥤ Env)
    (perPrimitive : ∀ {a b : V} (f : a ⟶ b),
      e (domainTime.val ((Paths.of V).map f)) =
        runTime.val (program.map ((Paths.of V).map f)))
    {a b : Paths V} (p : a ⟶ b) (start : P) :
    c.toFun (endsAt domainTime p start) =
      runTime.val (program.map p) +ᵥ c.toFun start := by
  have h : e (domainTime.val p) = runTime.val (program.map p) :=
    times_related (TimeRelation.ofHom e) domainTime runTime program
      (fun f => perPrimitive f) p
  rw [endsAt, c.shift, h]

/-- Two calendars are equivalent: different types, the same positions. -/
structure CalendarEquiv (e : D ≃+ D') (P : Type x) (P' : Type x')
    [AddAction D P] [AddAction D' P'] where
  toEquiv : P ≃ P'
  shift : ∀ (d : D) (p : P), toEquiv (d +ᵥ p) = e d +ᵥ toEquiv p

/-- An equivalence of calendars is a calendar map. -/
def CalendarEquiv.toMap {e : D ≃+ D'} (c : CalendarEquiv e P P') :
    CalendarMap e.toAddMonoidHom P P' where
  toFun := c.toEquiv
  shift := c.shift

/-- And it is one the other way. Neither calendar is the master. -/
def CalendarEquiv.symm {e : D ≃+ D'} (c : CalendarEquiv e P P') :
    CalendarEquiv e.symm P' P where
  toEquiv := c.toEquiv.symm
  shift := by
    intro d p
    apply c.toEquiv.injective
    rw [c.shift]
    simp

end Position

/-! ## Periods -/

section Periods

/-- Positions fall into periods: a day, a month, a season, a settlement
period. A later position is never in an earlier period. -/
structure Periods (P : Type x) (Per : Type y) [Preorder P] [Preorder Per] where
  of : P →o Per

variable {P : Type x} {Per : Type y} {Per' : Type y'}
  [Preorder P] [Preorder Per] [Preorder Per']

/-- Coarser periods over finer ones: days into months, months into
seasons. -/
def Periods.coarsen (c : Periods P Per) (g : Per →o Per') : Periods P Per' :=
  ⟨g.comp c.of⟩

/-- Two positions in the same finer period are in the same coarser one. -/
theorem Periods.coarsen_same (c : Periods P Per) (g : Per →o Per') {p q : P}
    (h : c.of p = c.of q) : (c.coarsen g).of p = (c.coarsen g).of q := by
  simp [Periods.coarsen, h]

end Periods

/-! ## What a fact is about, and when it was known -/

section Known

/-- A fact carries the position it is about and the position at which it
became known. They are different types: a business date cannot be read
as a knowledge time. -/
structure Fact (A : Type x) (K : Type x') (α : Type z) where
  asof : A
  known : K
  value : α

variable {A : Type x} {K : Type x'} {α : Type z} [Preorder K]

/-- A computation running at a knowledge position sees only what was
known by then. -/
def Fact.visible (now : K) (f : Fact A K α) : Prop := f.known ≤ now

/-- What is visible stays visible. A rerun as of an earlier knowledge
position sees no more than the first run did. -/
theorem Fact.visible_mono {now later : K} (h : now ≤ later) (f : Fact A K α)
    (hv : f.visible now) : f.visible later :=
  le_trans hv h

end Known

end WorldModel
