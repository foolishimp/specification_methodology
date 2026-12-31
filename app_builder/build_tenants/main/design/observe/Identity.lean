import STDO.Common
import STDO.Projection
namespace Multiverse.Identity

-- A native pre-application observation has no place to store an invented run.
inductive Occurrence where
  | measurement (source : STDO.Ref String)
  | simulation (definition : STDO.Ref String) (invocation : STDO.Ref Nat)
  deriving DecidableEq

def project : Occurrence → STDO.Ref String
  | .measurement source => source
  | .simulation revision _ => revision

theorem invocation_needed (d : STDO.Ref String) (i j : STDO.Ref Nat) (h : i ≠ j) :
    ¬ Function.FactorsThrough id project := by
  intro factor
  have e : Occurrence.simulation d i = Occurrence.simulation d j :=
    @factor (.simulation d i) (.simulation d j) rfl
  cases e
  exact h rfl

theorem distinct_readings (d : STDO.Ref String) (run : STDO.Ref Nat) :
    Occurrence.measurement d ≠ Occurrence.simulation d run := by
  intro h
  cases h

-- A model for a local layout. A resume operation always starts without
-- a grant or an answer, even when the address and branch did not move.
structure Place where
  profile : String
  pane : String
  source : Occurrence
  branch : String
  camera : Nat × Nat

structure Session where
  address : Place
  granted : Bool
  answer : Option Nat

def reopen (v : Place) : Session := ⟨v,false,none⟩

theorem recall_is_private (v : Place) :
    (reopen v).address = v ∧ (reopen v).granted = false ∧ (reopen v).answer = none :=
  ⟨rfl,rfl,rfl⟩

end Multiverse.Identity
