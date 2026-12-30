module
/-
Programs that compose in sequence and side by side.

The owner, 2026-12-08: "lean is just a proof of encoded information, why
does it not allow parallelism". It does. The earlier files encoded a
program as a chain of steps; that was the encoding's limit. Here a
program is built from primitive steps by "then" and "beside", and its
extent in time and space is computed from its shape.

Encoded here:

* `Prog`: a program from several inputs to several outputs, built from
  primitives, doing nothing, sequence and parallel.
* `Prog.extent`: sequence composes in time, parallel in space.
* A chain of steps is a program (`Prog.ofPath`).
* Interchange, on programs: two sequences side by side finish no later
  than synchronised stages; the stages need no more room.
* Side by side is symmetric in what it occupies.

Not here: steps beside each other that contend for one resource.

Commentary, not ratified method text.
-/
public import WorldModel.SpaceTime

@[expose] public section

namespace WorldModel

universe v u w w'

/-- A program from several inputs to several outputs. -/
inductive Prog (V : Type u) [Quiver.{v} V] : List V → List V → Type (max u v)
  | step {a b : V} (e : a ⟶ b) : Prog V [a] [b]
  | idle (l : List V) : Prog V l l
  | seq {a b c : List V} : Prog V a b → Prog V b c → Prog V a c
  | par {a b c d : List V} : Prog V a b → Prog V c d → Prog V (a ++ c) (b ++ d)

namespace Prog

variable {V : Type u} [Quiver.{v} V]

/-- A chain of steps is a program. -/
def ofPath {a : V} : {b : V} → Quiver.Path a b → Prog V [a] [b]
  | _, .nil => idle [a]
  | _, .cons p e => seq (ofPath p) (step e)

variable {T : Type w} {S : Type w'}
  [AddCommMonoid T] [LinearOrder T] [IsOrderedAddMonoid T]
  [AddCommMonoid S] [LinearOrder S] [IsOrderedAddMonoid S]

/-- What a program occupies, from what each primitive occupies. Doing
nothing takes no time and no room. -/
def extent (prim : ∀ {a b : V}, (a ⟶ b) → Extent T S) :
    {l m : List V} → Prog V l m → Extent T S
  | _, _, step e => prim e
  | _, _, idle _ => ⟨0, 0⟩
  | _, _, seq p q => (extent prim p).seq (extent prim q)
  | _, _, par p q => (extent prim p).par (extent prim q)

variable (prim : ∀ {a b : V}, (a ⟶ b) → Extent T S)

omit [IsOrderedAddMonoid S] in
/-- Two sequences run side by side finish no later than the same four
programs run as two synchronised stages. -/
theorem interchange_time {a b c d e f : List V}
    (p : Prog V a b) (q : Prog V b c) (r : Prog V d e) (s : Prog V e f) :
    (extent prim (par (seq p q) (seq r s))).time ≤
      (extent prim (seq (par p r) (par q s))).time :=
  Extent.interchange_time _ _ _ _

omit [IsOrderedAddMonoid T] in
/-- The synchronised stages need no more room. Time is bought with
space. -/
theorem interchange_space {a b c d e f : List V}
    (p : Prog V a b) (q : Prog V b c) (r : Prog V d e) (s : Prog V e f) :
    (extent prim (seq (par p r) (par q s))).space ≤
      (extent prim (par (seq p q) (seq r s))).space :=
  Extent.interchange_space _ _ _ _

omit [IsOrderedAddMonoid T] [IsOrderedAddMonoid S] in
/-- Which side a program stands on does not change what the pair
occupies. -/
theorem par_comm {a b c d : List V} (p : Prog V a b) (q : Prog V c d) :
    extent prim (par p q) = extent prim (par q p) :=
  Extent.par_comm _ _

omit [IsOrderedAddMonoid S] in
/-- Running side by side takes no longer than running one after the
other, when no time is negative. -/
theorem par_time_le_seq {a : List V} (p q : Prog V a a)
    (hp : 0 ≤ (extent prim p).time) (hq : 0 ≤ (extent prim q).time) :
    (extent prim (par p q)).time ≤ (extent prim (seq p q)).time :=
  max_le (le_add_of_nonneg_right hq) (le_add_of_nonneg_left hp)

end Prog

end WorldModel
