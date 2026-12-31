import STDO.Common
import STDO.Projection

namespace Multiverse.Capacity
open Lean

-- Two non-preemptive jobs, ordered by release then declaration. The first
-- already owns its lane when it is stopped. The stop is not service.
structure Trial where
  first : Nat
  second : Nat
  delay : Nat
  stop : Nat
  shared : Bool
  deriving FromJson

def beginSecond (t : Trial) :=
  if t.shared then max t.delay (t.first + t.stop) else t.delay

def answer (t : Trial) : List Nat :=
  [t.first + t.stop, beginSecond t, beginSecond t + t.second,
    beginSecond t - t.delay, 2 * (t.first + t.second)]

theorem no_overlap (t : Trial) (h : t.shared = true) :
    t.first + t.stop ≤ beginSecond t := by
  simp [beginSecond,h]

theorem separate (t : Trial) (h : t.shared = false) :
    beginSecond t - t.delay = 0 := by simp [beginSecond,h]

theorem paused (t : Trial) (h : t.shared = true) (q : Nat) :
    beginSecond t ≤ beginSecond {t with stop := t.stop + q} := by
  simp only [beginSecond,h,ite_true]
  omega

theorem charge_independent (t : Trial) (d s : Nat) (b : Bool) :
    (answer t)[4]? = (answer {t with delay := d, stop := s, shared := b})[4]? := rfl

-- Seeing the wait alone cannot tell a planner who owns the resource.
inductive History where
  | otherJob
  | offline
  deriving DecidableEq

def firstAvailable : History → Nat
  | .otherJob => beginSecond ⟨3,2,1,0,true⟩
  | .offline => [1,2].foldl (fun t blocked => if t = blocked then t + 1 else t) 1

def waitTicks (h : History) := firstAvailable h - 1

def withoutCargo : History → Nat
  | .otherJob => 1 + 2
  | .offline => firstAvailable .offline + 2

theorem distinguish : waitTicks .otherJob = 2 ∧ waitTicks .offline = 2 ∧
    withoutCargo .otherJob = 3 ∧ withoutCargo .offline = 5 := by decide

theorem missing_cause : ¬ Function.FactorsThrough id waitTicks := by
  intro factor
  have eq := @factor History.otherJob History.offline rfl
  cases eq

end Multiverse.Capacity

def main (args : List String) : IO Unit := do
  let [file] := args | throw (IO.userError "Provide the capacity trials")
  let data ← IO.FS.readFile file
  let qs ← IO.ofExcept (Lean.Json.parse data >>= Lean.fromJson? (α := List Multiverse.Capacity.Trial))
  IO.println (Lean.toJson (qs.map Multiverse.Capacity.answer)).compress
