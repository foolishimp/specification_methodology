import STDO.Reliance

/- A consumer supplies the interpretation of evidence, including mandate,
   identity, judgment, population, protection and effect-time grants.
   These predicates do not authenticate the evidence or perform the effect. -/
namespace STDO.Moral
open Reliance

structure Use (Goal Means : Type) where
  subject : Ref String
  purpose : String
  act : String
  goal : Goal
  means : Means
  deriving DecidableEq

variable {G M : Type}

structure Decision (Goal Means : Type) where
  use : Use Goal Means
  actor : String
  event : String
  kind : Kind
  atTime : Nat
  result : Option Core

structure Basis (Goal Means : Type) where
  objective : Use Goal Means → Option Core
  realisation : Use Goal Means → Option Core
  covered : Use Goal Means → Bool
  protectedPeople : Use Goal Means → Bool
  authenticatedHuman : Decision Goal Means → Bool
  mandated : Decision Goal Means → Nat → Bool
  executionGrant : Use Goal Means → String → Nat → Bool

variable [DecidableEq G] [DecidableEq M]

def adjudicated (b : Basis G M) (u : Use G M) (now : Nat) (d : Decision G M) : Bool :=
  reserved (d.kind == .F_H && b.authenticatedHuman d)
    (b.mandated d d.atTime && b.mandated d now)
    (!d.actor.isEmpty && !d.event.isEmpty && decide (d.atTime ≤ now))
    (decide (d.use = u))

def considered (b : Basis G M) (u : Use G M) (now : Nat) (d : Option (Decision G M)) :
    Option Core :=
  d.bind fun row => if adjudicated b u now row then row.result else none

def mayUse (b : Basis G M) (u : Use G M) (executor : String) (now : Nat)
    (d : Option (Decision G M)) : Bool :=
  permissible (establishes (b.objective u)) (establishes (b.realisation u))
    (b.covered u) (b.protectedPeople u) (establishes (considered b u now d))
    (!executor.isEmpty && b.executionGrant u executor now)

theorem no_event (b : Basis G M) (u : Use G M) (executor : String) (now : Nat) :
    mayUse b u executor now none = false := by
  simp [mayUse, permissible, considered, establishes]

theorem no_substitute (b : Basis G M) (u : Use G M) (executor : String) (now : Nat)
    (d : Decision G M) (bad : d.kind ≠ .F_H ∨ d.use ≠ u) :
    mayUse b u executor now (some d) = false := by
  rcases bad with h | h <;>
    simp [mayUse, permissible, considered, adjudicated, reserved, establishes, h]

theorem needs_both (b : Basis G M) (u : Use G M) (executor : String) (now : Nat)
    (d : Option (Decision G M)) (ok : mayUse b u executor now d = true) :
    b.objective u = some .satisfied ∧ b.realisation u = some .satisfied ∧
    considered b u now d = some .satisfied ∧ b.executionGrant u executor now = true := by
  simp [mayUse, permissible, establishes] at ok
  exact ⟨ok.1.1.1.1.1, ok.1.1.1.1.2, ok.1.2, ok.2.2⟩

end STDO.Moral
