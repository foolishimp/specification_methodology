module
/-
Outcome-Driven Development: the graph model.

Source: ODD, "Graph model", "Core law" and "Cumulative environment law is
mandatory" (3.3.0-rc.24). Commentary, not ratified method text.

Encoded here:

* nodes name bounded states of typed assets; a vector is a lawful
  transition that declares the upstream assets it requires and its target;
* the cumulative typed environment: composition is not "the last output
  feeds the next input"; a later step may require anything carried so far;
* "the graph is the declared program space of the product": the free
  category on the traversal steps;
* a graph function realises a vector, directly or as an inner workflow,
  and the outer vector stays the callable contract;
* traversal with evaluation: each step returns a result, and a stop ends
  the traversal with that stop.

Not encoded: evaluators and gates as separate declarations, functor kinds,
lineage and provenance, the runtime, projections.
-/
public import Mathlib.CategoryTheory.PathCategory.Basic
public import Mathlib.Data.Set.Insert
public import WorldModel.Results

@[expose] public section

open CategoryTheory

namespace WorldModel.ODD

universe u v w

/-- A vector over node names `N`: the upstream assets it requires and the
asset it produces. -/
structure GraphVector (N : Type u) where
  requires : Set N
  target : N

variable {N : Type u}

/-- One traversal of a declared vector, from the environment `s` to the
environment that also carries the vector's target. It is admissible only
when the vector is in the declared graph and everything it requires is
already carried. -/
inductive Step (G : Set (GraphVector N)) : Set N → Set N → Type u
  | traverse (s : Set N) (v : GraphVector N) (hv : v ∈ G) (h : v.requires ⊆ s) :
      Step G s (insert v.target s)

/-- The cumulative environments of a declared graph: the sets of assets
carried so far. -/
def Env (_G : Set (GraphVector N)) : Type u := Set N

/-- The assets an environment carries. -/
def Env.carried {G : Set (GraphVector N)} (s : Env G) : Set N := s

/-- A traversal step between two cumulative environments. -/
def Env.Hom {G : Set (GraphVector N)} (s t : Env G) : Type u := Step G s.carried t.carried

instance (G : Set (GraphVector N)) : Quiver.{u} (Env G) := ⟨Env.Hom⟩

/-- The declared program space of the product: every finite traversal of
its declared vectors. -/
abbrev ProgramSpace (G : Set (GraphVector N)) : Type u := Paths (Env G)

variable {G : Set (GraphVector N)}

/-- A step only adds: everything carried before is carried after. -/
theorem Step.subset {s t : Set N} (e : Step G s t) : s ⊆ t := by
  cases e
  exact Set.subset_insert _ _

/-- A step carries its target afterwards. -/
theorem Step.target_carried {s t : Set N} (e : Step G s t) :
    ∃ v ∈ G, v.requires ⊆ s ∧ v.target ∈ t := by
  cases e with
  | traverse v hv h => exact ⟨v, hv, h, Set.mem_insert _ _⟩

/-- The cumulative environment law: along any traversal the environment
only grows. -/
theorem carried_mono {s t : Env G} (p : Quiver.Path s t) : s.carried ⊆ t.carried := by
  induction p with
  | nil => exact subset_rfl
  | cons _ e ih => exact ih.trans (Step.subset (G := G) (show Step G _ _ from e))

/-- So a later function may require any binding available earlier, not
only the immediately previous output: what a vector requires, once
carried, stays carried along every further traversal. -/
theorem requires_stay_carried {s t : Env G} (v : GraphVector N) (h : v.requires ⊆ s.carried)
    (p : Quiver.Path s t) : v.requires ⊆ t.carried :=
  h.trans (carried_mono p)

/-! ### Graph functions and refinement -/

section Refinement

variable {I : Type w} [Quiver.{v} I]

/-- A graph-function assignment gives each traversal step of the outer
graph an inner workflow. It extends to every traversal of the outer
graph, and the extension preserves sequencing: the refined inner chain of
a composed traversal is the composition of the refined chains. -/
def refine (gf : Env G ⥤q Paths I) : ProgramSpace G ⥤ Paths I :=
  Paths.lift gf

/-- On a single vector the refinement is exactly its graph function: the
outer vector stays the callable contract. -/
theorem refine_vector (gf : Env G ⥤q Paths I) {s t : Env G} (e : s ⟶ t) :
    (refine gf).map e.toPath = gf.map e :=
  Paths.lift_toPath gf e

/-- The refinement is determined by the graph functions alone. -/
theorem refine_unique (gf : Env G ⥤q Paths I) (Φ : ProgramSpace G ⥤ Paths I)
    (h : Paths.of (Env G) ⋙q Φ.toPrefunctor = gf) : Φ = refine gf :=
  Paths.lift_unique gf Φ h

end Refinement

/-! ### Traversal with evaluation -/

section Evaluation

/-- The result of a traversal: it closed, or it stopped with a stop. -/
abbrev Outcome := Except STDO.Stop Unit

variable (eval : ∀ {s t : Env G}, (s ⟶ t) → Outcome)

/-- Run a traversal: evaluate each step in order. Total: every traversal
has an outcome. -/
def run : ∀ {s t : Env G}, Quiver.Path s t → Outcome
  | _, _, .nil => .ok ()
  | _, _, .cons p e => run p >>= fun _ => eval e

/-- Running a composed traversal is running the first part and then the
second. -/
theorem run_comp {s t r : Env G} (p : Quiver.Path s t) (q : Quiver.Path t r) :
    run @eval (p.comp q) =
      run @eval p >>= fun _ => run @eval q := by
  induction q with
  | nil =>
    simp only [Quiver.Path.comp_nil, run]
    cases run @eval p <;> rfl
  | cons q e ih =>
    simp only [Quiver.Path.comp_cons, run, ih, bind_assoc]

/-- A stop ends the traversal with that stop: nothing after it runs, and
no later step can turn it into success. -/
theorem run_stop {s t r : Env G} (p : Quiver.Path s t) (q : Quiver.Path t r) (st : STDO.Stop)
    (h : run @eval p = .error st) :
    run @eval (p.comp q) = .error st := by
  rw [run_comp, h]
  rfl

end Evaluation

end WorldModel.ODD
