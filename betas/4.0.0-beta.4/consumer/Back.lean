import STDO.Common
import Procedures

/- A downstream project. No import from STDO's application, audit, or test tree.
   All nine observations are synthetic.
   The host tests below use hypothetical grants, never a live mandate. -/
namespace Back
open STDO STDO.Builder
open STDO.Builder.Computation

def control : Ref String := ⟨"BetaExample", "restored-project", "fixture-r1", "Back"⟩
def route : Reliance.ClaimKey String :=
  ⟨"keyboard", "Tab presses from restored evidence on the first forward visit", control⟩

def observation : Reliance.Observation String (List Nat) :=
  ⟨route, "fixture-r1", "observation.json#/counts",
    [5, 4, 7, 9, 8, 6, 8, 4, 6], 0, 0⟩

/-- Zero is the read step in this experiment. It is not a historical timestamp. -/
def supported (o : Reliance.Observation String (List Nat)) : Bool :=
  o.key == route && o.sourceRevision == control.revision &&
    o.locator == observation.locator && o.observed ≤ o.known

inductive Question where
  | firstTab | shortest | humanEffort

def answer (source : Option (Reliance.Observation String (List Nat))) :
    Question → Option Nat
  | .firstTab => do
      let o ← source
      guard (supported o)
      o.value.head?
  | .shortest | .humanEffort => none

example : answer (some observation) .firstTab = some 5 := by decide
example : observation.value.sum = 57 := by decide
example : answer (some observation) .shortest = none := rfl
example : answer (some observation) .humanEffort = none := rfl
example : answer none .humanEffort = none := rfl
example : answer none .firstTab = none := rfl
example : answer (some { observation with sourceRevision := "r2" }) .firstTab = none := by decide

/-- Select the executable binding, whose version also appears in the CLI catalog. -/
def scope : Scope := ⟨Binding.modelling.name, Binding.modelling.version, control,
  "How many Tab presses reached Back?", "stdo://releases/v4.0.0-rc.4/"⟩
def proposal : Calculation.Facts := ⟨true, true, true, false, true, false, true, false⟩
def present (rs : List Return) (stage : String) (independent : Bool := false) :=
  (offer Binding.modelling scope rs stage proposal true independent).map Stage.name

def discovery : Return := ⟨scope, "discover", some .satisfied⟩
set_option maxRecDepth 8192
example : present [discovery] "observe" = some "observe" := by decide
example : present [] "observe" = none := by decide
example : present [discovery, discovery] "observe" = none := by decide
example : present [{ discovery with result := some .indeterminate }] "observe" = none := by decide
example : present [{ discovery with scope := { scope with basis := "another" }}] "observe" = none := by decide
example : offer Binding.modelling scope [] "discover" { proposal with grant := false }
    true false = none := no_grant_no_offer _ _ _ _ _ _ _ rfl

/-- This shortcut remains hypothetical. Do not infer effort or disclose a history. -/
def proposed : STDO.Reading := .hypothetical
def useRoute (stableTarget stableFocus noAdditionalWrite permitted : Bool) : Tri :=
  Computation.all [if stableTarget then .yes else .no, if stableFocus then .yes else .no,
    if noAdditionalWrite then .yes else .no, if permitted then .yes else .no]

example : useRoute true true true true = .yes := rfl
example : useRoute false true true true = .no := rfl
example : useRoute true false true true = .no := rfl
example : useRoute true true false true = .no := rfl
example : useRoute true true true false = .no := rfl

end Back
