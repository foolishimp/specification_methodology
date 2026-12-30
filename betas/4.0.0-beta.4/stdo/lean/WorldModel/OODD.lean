module
/-
Organisation Outcome Driven Development: cells.

Source: `specification_methodology/v2/strategy/OODD_future_strategy.md`
(supporting strategy, not constitutional). Commentary.

The paper's claims encoded here:

* "The strongest way to think about a cell is as a bounded context or
  Markov blanket": internal state, an exposed interface, controlled
  signals across the boundary.
* "The parent does not need the child's full internal noise. It needs the
  boundary contract and the proof that the contract closed."
* "The boundary can stay strict while the execution inside it stays
  elastic."
* "recursion lets the same method operate at every scale."
* "Delegation in OODD should be contractual."

Not encoded: hierarchy as authority distinct from the dependency graph,
custody, organisational memory, the registry of work vectors.
-/
public import Mathlib.CategoryTheory.PathCategory.Basic
public import WorldModel.Basic
public import WorldModel.Realisation

@[expose] public section

open CategoryTheory

namespace WorldModel.OODD

universe v₁ v₂ v₃ u₁ u₂ u₃

/-- A cell: what happens inside it, what crosses its boundary, and the
reading of the inside at the boundary. This is the Markov object with
content: the inside is itself a category of processes. -/
structure Cell where
  Inside : Type u₁
  [insideCat : Category.{v₁} Inside]
  Boundary : Type u₂
  [boundaryCat : Category.{v₂} Boundary]
  /-- What of the inside is visible across the boundary. -/
  obs : Inside ⥤ Boundary

attribute [instance] Cell.insideCat Cell.boundaryCat

/-- What a parent sees of a cell: the cell at the grain of its boundary.
Drafts, revisions and local iteration that the boundary does not tell
apart are one process to the parent. -/
abbrev Cell.Seen (c : Cell.{v₁, v₂, u₁, u₂}) : Type u₁ := Model c.obs

/-- The parent's reading of a cell is faithful to the boundary: it holds
exactly the distinctions the boundary carries. -/
example (c : Cell.{v₁, v₂, u₁, u₂}) : (atBoundary c.obs).Faithful := inferInstance

/-! ### Work delegated to a cell

A parent's work is a graph of vectors `V`. Delegating it gives each
vector a workflow inside a cell. -/

section Delegation

variable {V : Type u₁} [Quiver.{v₁} V]

/-- Strict boundary, elastic execution. Two execution bodies for the same
work, in two different insides, that read the same at the boundary on
every single vector read the same at the boundary on every traversal. The
parent cannot tell them apart, so one may replace the other. -/
theorem elastic {C : Type u₂} [Category.{v₂} C] {C' : Type u₂} [Category.{v₂} C']
    {B : Type u₃} [Category.{v₃} B]
    (body : V ⥤q C) (obs : C ⥤ B) (body' : V ⥤q C') (obs' : C' ⥤ B)
    (same : body ⋙q obs.toPrefunctor = body' ⋙q obs'.toPrefunctor) :
    Paths.lift body ⋙ obs = Paths.lift body' ⋙ obs' := by
  rw [lift_comp, lift_comp, same]

/-- Delegation is contractual. A contract stated at the boundary that one
body fulfils is fulfilled by every body that reads the same at the
boundary on each vector. -/
theorem contract_transfers {C : Type u₂} [Category.{v₂} C] {C' : Type u₂} [Category.{v₂} C']
    {B : Type u₃} [Category.{v₃} B]
    (contract : (Paths V ⥤ B) → Prop)
    (body : V ⥤q C) (obs : C ⥤ B) (body' : V ⥤q C') (obs' : C' ⥤ B)
    (same : body ⋙q obs.toPrefunctor = body' ⋙q obs'.toPrefunctor)
    (fulfils : contract (Paths.lift body ⋙ obs)) :
    contract (Paths.lift body' ⋙ obs') := by
  rw [← elastic body obs body' obs' same]
  exact fulfils

end Delegation

/-! ### Recursion

A child cell delegates in turn. Refining a refinement is a refinement, so
the same method holds at every scale. -/

section Recursion

variable {V : Type u₁} [Quiver.{v₁} V] {W : Type u₂} [Quiver.{v₂} W]
  {X : Type u₃} [Category.{v₃} X]

/-- A parent delegates its vectors to workflows over a child's vectors;
the child delegates its vectors further. Doing both in turn is one
delegation of the parent's vectors, fixed on each parent vector. -/
theorem recursion (toChild : V ⥤q Paths W) (toGrandchild : W ⥤q X) :
    Paths.lift toChild ⋙ Paths.lift toGrandchild =
      Paths.lift (toChild ⋙q (Paths.lift toGrandchild).toPrefunctor) :=
  lift_comp toChild (Paths.lift toGrandchild)

end Recursion

end WorldModel.OODD
