module
/-
All computation happens in time and space.

The owner, 2026-12-07: "to generalise every domain has a time that its
compuation occurs, the original model represents ETLs and transformations,
where historically business tiime and system are conflated, this address
that by generalising, and modelling that all computation happens in time
and space".

Encoded here:

* Every domain has its own time. The time of a process domain and the
  time of an environment are different types, so one cannot be read as
  the other. They meet only through a declared relation.
* A declared relation checked on each primitive holds on every process.
* Sequence composes in time; parallel composes in space. An extent has
  both, and the two ways of composing are the two rules of the
  computational calculus's grades (latency: add in sequence, max in
  parallel; peak memory: max in sequence, add in parallel).
* Interchange: running two sequences side by side takes no longer than
  synchronising between stages, and synchronising needs no more space.

Commentary, not ratified method text.
-/
public import Mathlib.Algebra.Order.Monoid.Defs
public import Mathlib.Order.Lattice
public import Mathlib.Algebra.Group.Equiv.Defs
public import WorldModel.Realisation

@[expose] public section

open CategoryTheory

namespace WorldModel

universe v₁ v₃ u₁ u₃ w w'

/-! ## Every domain has its own time -/

section DomainTime

variable {V : Type u₁} [Quiver.{v₁ + 1} V] {Env : Type u₃} [Category.{v₃} Env]
  {TP : Type w} {TE : Type w'} [AddMonoid TP] [AddMonoid TE]

/-- A declared relation between the time of one domain and the time of
another: a settlement period against a batch's run, a growing season
against a planning cycle. It is the only way the two are compared. -/
structure TimeRelation (TP : Type w) (TE : Type w') [AddMonoid TP] [AddMonoid TE] where
  holds : TP → TE → Prop
  zero : holds 0 0
  add : ∀ {a a' : TP} {b b' : TE}, holds a b → holds a' b' → holds (a + a') (b + b')

/-- If the declared relation holds for each primitive, between the time
the domain says it takes and the time its realisation takes in the
environment, it holds for every process. One check per primitive. -/
theorem times_related (R : TimeRelation TP TE) (domainTime : Measure (Paths V) TP)
    (runTime : Measure Env TE) (program : Paths V ⥤ Env)
    (perPrimitive : ∀ {a b : V} (e : a ⟶ b),
      R.holds (domainTime.val ((Paths.of V).map e))
        (runTime.val (program.map ((Paths.of V).map e))))
    {a b : Paths V} (p : a ⟶ b) :
    R.holds (domainTime.val p) (runTime.val (program.map p)) := by
  refine Paths.induction_fixed_source
    (P := fun {b} p => R.holds (domainTime.val p) (runTime.val (program.map p))) ?_ ?_ p
  · rw [domainTime.val_id, Functor.map_id, runTime.val_id]
    exact R.zero
  · intro u v p q ih
    rw [domainTime.val_comp, Functor.map_comp, runTime.val_comp]
    exact R.add ih (perPrimitive q)

/-- Two domains' times are different types but can be equivalent. An
equivalence that respects adding durations is a declared relation, and
the strongest one: each time is the other, carried across. -/
def TimeRelation.ofEquiv (e : TP ≃+ TE) : TimeRelation TP TE where
  holds a b := e a = b
  zero := map_zero e
  add := by
    intro a a' b b' h h'
    rw [map_add, h, h']

/-- When the two times are equivalent and agree on each primitive, the
domain's time for any process, carried across, is exactly the time its
realisation takes. -/
theorem times_equivalent (e : TP ≃+ TE) (domainTime : Measure (Paths V) TP)
    (runTime : Measure Env TE) (program : Paths V ⥤ Env)
    (perPrimitive : ∀ {a b : V} (f : a ⟶ b),
      e (domainTime.val ((Paths.of V).map f)) =
        runTime.val (program.map ((Paths.of V).map f)))
    {a b : Paths V} (p : a ⟶ b) :
    e (domainTime.val p) = runTime.val (program.map p) :=
  times_related (TimeRelation.ofEquiv e) domainTime runTime program
    (fun f => perPrimitive f) p

/-- And back: the time the realisation takes, carried the other way, is
the domain's time. Neither side is the master. -/
theorem times_equivalent_symm (e : TP ≃+ TE) (domainTime : Measure (Paths V) TP)
    (runTime : Measure Env TE) (program : Paths V ⥤ Env)
    (perPrimitive : ∀ {a b : V} (f : a ⟶ b),
      e (domainTime.val ((Paths.of V).map f)) =
        runTime.val (program.map ((Paths.of V).map f)))
    {a b : Paths V} (p : a ⟶ b) :
    e.symm (runTime.val (program.map p)) = domainTime.val p := by
  rw [← times_equivalent e domainTime runTime program perPrimitive p]
  exact e.symm_apply_apply _

end DomainTime

/-! ## Time and space: sequence and parallel -/

section Extent

/-- What a computation occupies: how long, and how much room (memory, a
pipeline's width, land under crop). -/
structure Extent (T : Type w) (S : Type w') where
  time : T
  space : S

variable {T : Type w} {S : Type w'}
  [AddCommMonoid T] [LinearOrder T] [IsOrderedAddMonoid T]
  [AddCommMonoid S] [LinearOrder S] [IsOrderedAddMonoid S]

/-- One after the other: times add, and the room needed is the larger. -/
def Extent.seq (a b : Extent T S) : Extent T S := ⟨a.time + b.time, max a.space b.space⟩

/-- Side by side: the time is the longer, and the rooms add. -/
def Extent.par (a b : Extent T S) : Extent T S := ⟨max a.time b.time, a.space + b.space⟩

omit [LinearOrder T] [IsOrderedAddMonoid T] [AddCommMonoid S] [IsOrderedAddMonoid S] in
theorem Extent.seq_assoc (a b c : Extent T S) : (a.seq b).seq c = a.seq (b.seq c) := by
  simp [Extent.seq, add_assoc, max_assoc]

omit [AddCommMonoid T] [IsOrderedAddMonoid T] [LinearOrder S] [IsOrderedAddMonoid S] in
theorem Extent.par_assoc (a b c : Extent T S) : (a.par b).par c = a.par (b.par c) := by
  simp [Extent.par, add_assoc, max_assoc]

omit [AddCommMonoid T] [IsOrderedAddMonoid T] [LinearOrder S] [IsOrderedAddMonoid S] in
/-- Side by side is symmetric. Sequence is not. -/
theorem Extent.par_comm (a b : Extent T S) : a.par b = b.par a := by
  simp [Extent.par, add_comm, max_comm]

omit [IsOrderedAddMonoid S] in
/-- Interchange in time. Two sequences run side by side finish no later
than the same four steps run as two synchronised stages. -/
theorem Extent.interchange_time (a b c d : Extent T S) :
    ((a.seq c).par (b.seq d)).time ≤ ((a.par b).seq (c.par d)).time :=
  max_le (add_le_add (le_max_left _ _) (le_max_left _ _))
    (add_le_add (le_max_right _ _) (le_max_right _ _))

omit [IsOrderedAddMonoid T] in
/-- Interchange in space. The synchronised stages need no more room than
the two sequences side by side. Time is bought with space. -/
theorem Extent.interchange_space (a b c d : Extent T S) :
    ((a.par b).seq (c.par d)).space ≤ ((a.seq c).par (b.seq d)).space :=
  max_le (add_le_add (le_max_left _ _) (le_max_left _ _))
    (add_le_add (le_max_right _ _) (le_max_right _ _))

end Extent

end WorldModel
