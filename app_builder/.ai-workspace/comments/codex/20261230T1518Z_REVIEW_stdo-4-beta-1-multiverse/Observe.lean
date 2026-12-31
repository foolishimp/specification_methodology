import STDO.Common
import Procedures

/- A receiving test only. The two-state model is justified by the separate
   project projection control. No heap, identity service or execution rights. -/
namespace Receiving
open STDO.Builder.Computation

inductive Visit where
  | fromWrong | fromBinding
  deriving DecidableEq

def shared (_ : Visit) : Unit := ()
def back : Visit → String
  | .fromWrong => "wrong"
  | .fromBinding => "binding"

theorem no_shared_back :
    ¬ ∃! read : Set.range shared → String,
        ∀ v, read (Set.rangeFactorization shared v) = back v := by
  rw [← WorldModel.factorsThrough_iff_unique_reader]
  intro h
  have bad : back .fromWrong = back .fromBinding := h (show shared .fromWrong = shared .fromBinding from rfl)
  exact (by decide : back .fromWrong ≠ back .fromBinding) bad

theorem private_back :
    ∃! read : Set.range (@id Visit) → String,
        ∀ v, read (Set.rangeFactorization (@id Visit) v) = back v := by
  rw [← WorldModel.factorsThrough_iff_unique_reader]
  intro a b h
  exact congrArg back (show a = b from h)

set_option maxRecDepth 4096 in
example : STDO.Builder.Binding.modelling.valid = true := by decide

/- A G7 amount-only comparison. Cents per MMBtu and a 1,250 MMBtu delivery.
   A missing price is a local branch result. Calendar work must survive.
   A malformed order stops the adapter. These are different outcomes. -/
structure Trial where
  latest : Bool := false
  history : Bool := true
  compatible : Bool := true
  covered : Bool := true

structure Progress where
  trace : List String := []
  price : Option Nat := none
  day : Option Nat := none
  amount : Option Nat := none
  stopped : Bool := false
  deriving Lean.ToJson

def steps := ["delivery","fixing","calendar","amount"]

def advance (p : Trial) (s : Progress) (name : String) : Except Progress Progress := do
  if steps[s.trace.length]? != some name then throw { s with stopped := true }
  let quote := if !p.compatible || (!p.history && !p.latest) then none
               else some (if p.latest then 360 else 340)
  let t := match name with
    | "fixing" => { s with price := quote }
    | "calendar" => { s with day := if p.covered then some 10 else none }
    | "amount" => { s with amount := s.price.map (· * 1250) }
    | _ => s
  let ok := match name with
    | "fixing" => t.price.isSome
    | "calendar" => t.day.isSome
    | "amount" => t.amount.isSome && t.day.isSome
    | _ => true
  return { t with trace := t.trace ++ [name ++ (if ok then " ok" else " blocked")] }

def run (p : Trial) (order := steps) : Progress :=
  walk order {} (advance p) fun s => { s with stopped := s.trace.length != steps.length }

def observed : List Progress :=
  [run {}, run { latest := true }, run { history := false }, run { compatible := false },
   run { covered := false }, run { covered := false, history := false },
   run {} ["delivery","calendar","fixing","amount"],
   run {} ["delivery","delivery","fixing","calendar","amount"],
   run {} ["delivery","fixing","amount"]]

end Receiving
def main : IO Unit := IO.println (Lean.toJson Receiving.observed).compress
