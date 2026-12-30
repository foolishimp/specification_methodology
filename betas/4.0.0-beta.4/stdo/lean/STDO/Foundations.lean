import STDO.Primitives

/- A proposed formal reading of P1–P6. The application supplies the evidence,
   admissibility and authority predicates. No proposition is postulated here. -/
namespace STDO

/-- Fully scoped identity. The type parameter keeps subjects, observations
and mandates separate even when all local identifiers are strings. -/
structure Ref (α : Type) where
  owner : String
  context : String
  revision : String
  localId : α
  deriving DecidableEq, Repr

inductive Reading where
  | formal | instantiated | hypothetical
  deriving DecidableEq, Repr

/-- Required aspects of a published entity in WORLD_MODEL, Publishing a cut. -/
inductive Surface where
  | identity | boundary | authority | state | evidence | treatment | covariance | ambiguity
  deriving DecidableEq, Repr

/-- The reason for absence or inapplicability is subject to the same
evidence test as a positive assertion. -/
inductive Statement (Value Reason : Type) where
  | value (v : Value)
  | absence (why : Reason)
  | inapplicable (why : Reason)

/-- A working draft may leave a question open. -/
abbrev Draft (Value Reason : Type) := Surface → Option (Statement Value Reason)

/-- Deliberately separate the warrant for a claim from the right to act.
Authority, coverage and subject correspondence come from the adopted interpretation. -/
structure Basis (Purpose Subject Claim Observation Entry Act : Type) where
  relevant : Purpose → Subject → Claim → Prop
  supports : Purpose → Observation → Claim → Prop
  qualified : Entry → Observation → Claim → Prop
  permitted : Purpose → Subject → Act → Prop

variable {P S C O E A : Type}

/-- An entry in an accepted ledger has a trace back to a qualified observation. -/
structure Trace (b : Basis P S C O E A) (purpose : P) (subject : S) (claim : C) where
  entry : E
  observation : O
  relevant : b.relevant purpose subject claim
  support : b.supports purpose observation claim
  qualified : b.qualified entry observation claim

/-- The cut is indexed by its purpose, subject and governing basis.
A different use has its own evidence obligation. -/
structure Cut {V R : Type} (b : Basis P S (Surface × Statement V R) O E A)
    (purpose : P) (subject : S) (draft : Draft V R) where
  statement : Surface → Statement V R
  resolved : ∀ s, draft s = some (statement s)
  trace : ∀ s, Trace b purpose subject (s, statement s)

theorem unresolved_blocks_cut {V R : Type} {b : Basis P S (Surface × Statement V R) O E A}
    {p : P} {s : S} {d : Draft V R} (aspect : Surface) (gap : d aspect = none) :
    ¬ Nonempty (Cut b p s d) := by
  rintro ⟨cut⟩
  have h := cut.resolved aspect
  rw [gap] at h
  contradiction

theorem trace_requires_support {b : Basis P S C O E A} {p : P} {s : S} {c : C}
    (t : Trace b p s c) : b.supports p t.observation c := t.support

end STDO
