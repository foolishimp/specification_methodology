import Procedures
import STDO.Projection

namespace Multiverse.Recourse
open Lean STDO STDO.Moral

/- Sender evidence is fixed in both histories. Only a fresh permitted
   inspection of the receiver can support the positive answer. -/
structure History where
  request : String
  accepted : Bool
  inspect : Bool

def answer (h : History) : Option Bool :=
  if h.accepted && h.inspect then some true else none

theorem no_sender_answer :
    ¬ Function.FactorsThrough answer History.request := by
  intro h
  have eq := @h (⟨"return-01",false,true⟩ : History) ⟨"return-01",true,true⟩ rfl
  exact (by decide : (none : Option Bool) ≠ some true) eq

theorem unknown_when_offline (h : History) (no : h.inspect = false) : answer h = none := by
  simp [answer,no]

structure Facts where
  objective : Bool
  means : Bool
  protectedPeople : Bool
  authenticated : Bool
  mandated : Bool
  grant : Bool
  now : Nat
  population : Bool
  alternatives : Bool
  decision : String
  deriving FromJson

-- All evidence is synthetic. The host supplies exact payload identity and
-- facts. Quantifying over these inputs does not authenticate a decision.
def proposed : Use String String :=
  {subject := {owner := "review office", context := "receipt", revision := "r1", localId := "comparison"}
   purpose := "propose only", act := "examine", goal := "correct an attribution", means := "isolated replay"}

def hearing (f : Facts) : Option (Decision String String) :=
  if f.decision == "absent" then none else
  some {use := if f.decision == "other" then {proposed with act := "publish"} else proposed
        actor := "local examiner", event := "hearing-01", kind := .F_H, atTime := 3
        result := if f.decision == "approve" || f.decision == "other" then some .satisfied else some .falsified}

def basis (f : Facts) : Basis String String :=
  {objective := fun _ => if f.objective then some .satisfied else some .falsified
   realisation := fun _ => if f.means && f.alternatives then some .satisfied else none
   covered := fun _ => f.population
   protectedPeople := fun _ => f.protectedPeople
   authenticatedHuman := fun _ => f.authenticated
   mandated := fun _ t => f.mandated && t < 6
   executionGrant := fun _ e t => e == "local writer" && f.grant && t < 6}

def eligible (f : Facts) := mayUse (basis f) proposed "local writer" f.now (hearing f)

-- Local routing for the negative results. STDO supplies the permission bit.
def route (f : Facts) : String :=
  if eligible f then "eligible in fixture"
  else if !f.objective then "return goal"
  else if !(f.means && f.population && f.protectedPeople && f.alternatives) then "refer"
  else "withheld"

theorem no_event (f : Facts) :
    mayUse (basis f) proposed "local writer" f.now none = false :=
  STDO.Moral.no_event _ _ _ _

theorem wrong_use (f : Facts) (d : Decision String String) (bad : d.use ≠ proposed) :
    mayUse (basis f) proposed "local writer" f.now (some d) = false :=
  STDO.Moral.no_substitute _ _ _ _ _ (.inr bad)

theorem revoked (f : Facts) (h : f.grant = false) : eligible f = false := by
  simp [eligible, mayUse, basis, Reliance.permissible, h]

end Multiverse.Recourse

def main (args : List String) : IO Unit := do
  let [file] := args | throw (IO.userError "Supply fixture facts")
  let raw ← IO.FS.readFile file
  let facts ← IO.ofExcept (Lean.Json.parse raw >>= Lean.fromJson? (α := List Multiverse.Recourse.Facts))
  IO.println (Lean.toJson (facts.map Multiverse.Recourse.route)).compress
