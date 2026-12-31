import STDO.Common

namespace Multiverse.Valuation
open Lean

/- T-044. Attestation relates a named source, branch and revision to the recorded
   times. The fixture has two independent desk ticks per trade minute and
   separate recorded receipt times. -/
structure Cut where
  effective : Nat
  known : Nat
  branch : String
  deriving DecidableEq, FromJson

structure Quote where
  branch : String
  effective : Nat
  received : Nat
  attested : Bool
  cents : Nat

def usable (q : Quote) (c : Cut) : Bool :=
  q.attested && (q.branch == "main" || q.branch == c.branch) &&
    decide (q.effective ≤ c.effective) && decide (q.received ≤ c.known)

theorem late (q : Quote) (c : Cut) (h : c.known < q.received) :
    usable q c = false := by
  simp [usable, Nat.not_le_of_lt h]

theorem unsigned (q : Quote) (c : Cut) (h : q.attested = false) :
    usable q c = false := by
  simp [usable,h]

structure Conversion where
  scale : Nat
  offset : Nat
  numerator : Nat
  denominator : Nat
  deriving FromJson

def join (amount : Nat) (ms : List Conversion) : Option Nat :=
  match ms with
  | [m] =>
    if m.denominator != 0 && amount * m.numerator % m.denominator == 0
    then some (amount * m.numerator / m.denominator) else none
  | _ => none

theorem none_without_mapping (amount : Nat) : join amount [] = none := rfl
theorem no_choice (amount : Nat) (m n : Conversion) (rest : List Conversion) :
    join amount (m :: n :: rest) = none := rfl

def mapped (c : Cut) (m : Conversion) : Cut :=
  ⟨c.effective * m.scale + m.offset, c.known * m.scale + m.offset, c.branch⟩

theorem invert_cut (c : Cut) (m : Conversion) (h : 0 < m.scale) :
    ((mapped c m).known - m.offset) / m.scale = c.known ∧
    ((mapped c m).effective - m.offset) / m.scale = c.effective := by
  simp [mapped,Nat.mul_div_cancel _ h]

example : join 425000 [⟨2,90,3,2⟩] = some 637500 := by decide
example : join 450000 [⟨2,90,3,2⟩] = some 675000 := by decide

-- T-045. All witnesses of a claim must be permitted. Combining two paths
-- does not turn an unavailable prerequisite into support.
def allowed {α : Type} (read : α → Bool) (support : List α) :=
  !support.isEmpty && support.all read

theorem no_empty {α : Type} (read : α → Bool) : allowed read [] = false := rfl

theorem both {α : Type} (read : α → Bool) (a b : List α) (ha : a ≠ []) (hb : b ≠ []) :
    allowed read (a ++ b) = true ↔ allowed read a = true ∧ allowed read b = true := by
  cases a <;> cases b <;> simp_all [allowed, and_assoc]

theorem repeated {α : Type} (read : α → Bool) (a : List α) :
    allowed read (a ++ a) = allowed read a := by
  unfold allowed
  rw [List.all_append, Bool.and_self]
  cases a <;> rfl

structure Check where
  rights : List String
  needs : List String
  cut : Cut
  rate : Conversion
  amount : Nat
  deriving FromJson

def compare (q : Check) :=
  (allowed (fun k => q.rights.contains k) q.needs,
    (mapped q.cut q.rate).known, join q.amount [q.rate])

end Multiverse.Valuation

def main (args : List String) : IO Unit := do
  let [file] := args | throw (IO.userError "Provide the valuation checks")
  let data ← IO.FS.readFile file
  let qs ← IO.ofExcept (Lean.Json.parse data >>= Lean.fromJson? (α := List Multiverse.Valuation.Check))
  IO.println (Lean.toJson (qs.map Multiverse.Valuation.compare)).compress
