import Std

namespace Multiverse.Editor

-- A cut is the number of published commands. Pages are half-open offsets.
def start (stop limit : Nat) := stop - limit

theorem finite_page (stop limit : Nat) :
    stop - start stop limit ≤ limit ∧ start stop limit ≤ stop := by
  unfold start
  omega

theorem progress (stop limit : Nat) (more : 0 < stop) (positive : 0 < limit) :
    start stop limit < stop := by
  unfold start
  omega

theorem retained {α : Type} (events later : List α) (cut limit : Nat)
    (published : cut ≤ events.length) :
    ((events ++ later).take cut).drop (start cut limit) =
    (events.take cut).drop (start cut limit) := by
  rw [List.take_append_of_le_length published]

-- View state has no effect on the cut or its authority.
structure Address where
  subject : String
  branch : String
  cut : Nat
  occurrence : String
  deriving DecidableEq

structure View where
  address : Address
  camera : Nat × Nat
  deriving DecidableEq

def link (sender receiver : View) : View :=
  {receiver with address := {receiver.address with subject := sender.address.subject}}

theorem only_subject (s r : View) :
    (link s r).camera = r.camera ∧ (link s r).address.cut = r.address.cut ∧
    (link s r).address.branch = r.address.branch ∧
    (link s r).address.occurrence = r.address.occurrence := by
  exact ⟨rfl, rfl, rfl, rfl⟩

def disclose {α : Type} (grant : Bool) (issued current : Nat) (value : α) :=
  if grant && issued == current then some value else none

theorem stale {α : Type} (grant : Bool) (issued current : Nat) (v : α)
    (changed : issued ≠ current) : disclose grant issued current v = none := by
  simp [disclose, changed]

end Multiverse.Editor
