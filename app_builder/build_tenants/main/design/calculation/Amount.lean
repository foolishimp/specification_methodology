import STDO.Common
import Procedures

/- A bounded G7 model. This is logical step work in an offline amount plan,
   not CPU time, physical calls or measured performance. -/
namespace Multiverse.Amount
open Lean STDO.Builder.Computation

structure Trial where
  cutoff : String
  fixing : String
  price : String
  monday : String
  order : List String
  failAfter : Option Nat
  grant : Bool
  deriving FromJson

structure Receipt where
  trace : List String := []
  gap : Option String := none
  cents : Option Nat := none
  due : Option String := none
  amount : Option Nat := none
  units : String := "USD cents"
  work : Nat := 0
  stop : Option String := none
  commands : List String := []
  deriving ToJson, DecidableEq, Repr

def declared := ["delivery", "fixing", "calendar", "amount"]

def refusal (q : Trial) : Option String :=
  if q.price == "unbound" then some "disconnected"
  else if q.price == "cycle" then some "cycle"
  else if q.price == "barrel" then some "unit"
  else if q.cutoff == "16:00" && (q.price == "missing" || q.fixing == "B") then some "late"
  else none

def advance (q : Trial) (r : Receipt) (key : String) : Except Receipt Receipt :=
  if !q.grant then .error {r with stop := some "withheld"}
  else if q.failAfter == some r.work then .error {r with stop := some "interrupted"}
  else if declared[r.work]? != some key then .error {r with stop := some "order"}
  else
    let price := if (refusal q).isSome then none
                 else some (if q.cutoff == "16:10" then 360 else 340)
    let next := match key with
      | "fixing" => {r with cents := price, gap := refusal q}
      | "calendar" => {r with due := if q.monday == "covered" then some "Tue, 10 Mar" else none}
      | "amount" => {r with amount := r.cents.map (· * 1250)}
      | _ => r
    let ok := match key with
      | "fixing" => next.cents.isSome
      | "calendar" => next.due.isSome
      | "amount" => next.amount.isSome && next.due.isSome
      | _ => true
    .ok {next with work := r.work + 1, trace := r.trace ++ [key ++ if ok then " ok" else " blocked"]}

def finish (r : Receipt) :=
  if r.work == declared.length then r else {r with stop := some "incomplete"}

def calculate (q : Trial) :=
  if ["16:00","16:10"].contains q.cutoff && ["A","B"].contains q.fixing &&
    ["history","missing","barrel","unbound","cycle"].contains q.price &&
    ["covered","unknown"].contains q.monday then walk q.order {} (advance q) finish
  else {stop := some "outside contract"}

theorem refused (q : Trial) (r : Receipt) (k : String) (ks : List String) (h : q.grant = false) :
    walk (k :: ks) r (advance q) finish = {r with stop := some "withheld"} := by
  exact stop_first k ks r (advance q) finish _ (by simp [advance, h])

theorem interruption_preserves_prefix (q : Trial) (r : Receipt) (k : String) (ks : List String)
    (h : q.grant = true) (cut : q.failAfter = some r.work) :
    walk (k :: ks) r (advance q) finish = {r with stop := some "interrupted"} := by
  exact stop_first k ks r (advance q) finish _ (by simp [advance,h,cut])

theorem stopped_after_prefix (q : Trial) (pre rest : List String) (r : Receipt)
    (k : String) (reached : pre.foldlM (advance q) {} = .ok r)
    (permitted : q.grant = true) (cut : q.failAfter = some r.work) :
    walk (pre ++ k :: rest) {} (advance q) finish = {r with stop := some "interrupted"} := by
  unfold walk
  rw [List.foldlM_append, reached]
  exact interruption_preserves_prefix q r k rest permitted cut

-- Missing price is not a traversal failure. Calendar remains independently known.
example : (calculate ⟨"16:00","A","missing","covered",declared,none,true⟩).due = some "Tue, 10 Mar" := by decide
example : (calculate ⟨"16:00","A","history","unknown",declared,none,true⟩).amount = some 425000 := by decide

end Multiverse.Amount

def main (args : List String) : IO Unit := do
  let [file] := args | throw (IO.userError "Provide the workload")
  let raw ← IO.FS.readFile file
  let qs ← IO.ofExcept (Lean.Json.parse raw >>= Lean.fromJson? (α := List Multiverse.Amount.Trial))
  IO.println (Lean.toJson (qs.map Multiverse.Amount.calculate)).compress
