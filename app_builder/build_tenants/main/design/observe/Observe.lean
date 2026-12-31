import STDO.Common
import STDO.Projection
import Procedures

/- Multiverse Observe. The host establishes the public pins, assigned reader,
   authenticity, current right and read epoch. This model can compare supplied
   values. It cannot manufacture their provenance or establish noninterference
   of an operating service. -/
namespace Multiverse.Observe
open Lean

structure Cut where
  subject : String
  trial : String
  branch : String
  role : String
  position : Nat
  effective : Nat
  known : Nat
  deriving DecidableEq, FromJson

structure Address where
  owner : String
  reading : String
  question : Cut
  event : String
  deriving DecidableEq, FromJson

structure Finding where
  owner : String
  model : String
  revision : String
  item : String
  deriving DecidableEq, FromJson

structure Visit where
  finding : Finding
  path : List String
  occurrence : Option Address

def pinned : Finding := ⟨"Multiverse · Phase 0 review", "mv.record", "mv.return.2", "corrected"⟩
def cited : Address := ⟨"G7 local replay", "simulation",
  ⟨"G7.trade@2", "run-51/hard@1", "main", "record", 1352, 1352, 1352⟩, "P.in"⟩
def back (v : Visit) := v.path.head?

-- Exactly the retained pair, with or without its source. Restricting the
-- witness space rules out counterexamples using arbitrary invented paths.
def allowed (v : Visit) :=
  v.finding = pinned ∧ (v.path = ["wrong"] ∨ v.path = ["binding"]) ∧
    (v.occurrence = some cited ∨ v.occurrence = none)
abbrev LocalVisit := {v : Visit // allowed v}
def first : LocalVisit := ⟨⟨pinned, ["wrong"], some cited⟩, rfl, .inl rfl, .inl rfl⟩
def second : LocalVisit := ⟨⟨pinned, ["binding"], some cited⟩, rfl, .inr rfl, .inl rfl⟩
def missing : LocalVisit := ⟨⟨pinned, ["wrong"], none⟩, rfl, .inl rfl, .inr rfl⟩

-- Neither answer is a function of the portable selection. Even fixing one
-- answer does not determine the other. Missing evidence is an admissible case.
theorem private_path_needed :
    ¬ Function.FactorsThrough (fun v : LocalVisit => back v.val)
      (fun v => (v.val.finding, v.val.occurrence)) := by
  intro h
  have eq := @h first second rfl
  exact (by decide : (some "wrong" : Option String) ≠ some "binding") eq

theorem relation_needed :
    ¬ Function.FactorsThrough (fun v : LocalVisit => v.val.occurrence)
      (fun v => (v.val.finding, v.val.path)) := by
  intro h
  have eq := @h first missing rfl
  exact Option.some_ne_none cited eq

-- A return destination needs just the private head for this particular
-- question. Reconstructing the next Back or camera is a different question.
theorem return_reader :
    ∃! read : Set.range (fun v : Visit => (v.finding, v.path.head?)) → Option String,
      ∀ v, read (Set.rangeFactorization (fun w : Visit => (w.finding, w.path.head?)) v) = back v := by
  apply (WorldModel.factorsThrough_iff_unique_reader _ _).mp
  intro x y h
  exact congrArg Prod.snd h

structure Query where
  selection : Finding
  target : Address
  evidence : Address
  producers : List String
  granted : Bool
  sameEpoch : Bool
  intact : Bool
  complete : Bool
  deriving FromJson

def answer (q : Query) : Option (List String) :=
  if q.granted && q.sameEpoch && q.intact && q.complete &&
      decide (q.selection = pinned) && decide (q.target = cited) &&
      decide (q.target = q.evidence) && decide (q.producers = [])
  then some q.producers else none

theorem exact (q : Query) (xs : List String) :
    answer q = some xs ↔
      q.granted = true ∧ q.sameEpoch = true ∧ q.intact = true ∧ q.complete = true ∧
      q.selection = pinned ∧ q.target = cited ∧ q.target = q.evidence ∧
      q.producers = [] ∧ q.producers = xs := by
  simp [answer, and_assoc]

theorem only_receipt (q : Query) (xs : List String) (h : answer q = some xs) :
    q.target = cited ∧ xs = [] := by
  obtain ⟨_,_,_,_,_,ht,_,hp,rfl⟩ := (exact q xs).mp h
  exact ⟨ht,hp⟩

theorem stale (q : Query) (h : q.sameEpoch = false) : answer q = none := by
  simp [answer,h]

theorem withdrawn (q : Query) (h : q.granted = false) : answer q = none := by
  simp [answer,h]

theorem no_jump (q : Query) (h : q.target.event ≠ q.evidence.event) : answer q = none := by
  have d : q.target ≠ q.evidence := fun e => h (congrArg Address.event e)
  simp [answer,d]

-- Use the public binding as an additional control. A missing grant prevents
-- the model builder offering a stage. An offer is not evidence access.
open STDO STDO.Builder
example (s : Scope) (rs : List Return) (facts : Calculation.Facts) :
    offer Binding.modelling s rs "observe" {facts with grant := false} true false = none :=
  no_grant_no_offer _ _ _ _ _ _ _ rfl

end Multiverse.Observe

def main (args : List String) : IO Unit := do
  let [file] := args | throw (IO.userError "Provide the query file")
  let raw ← IO.FS.readFile file
  let qs ← IO.ofExcept (Lean.Json.parse raw >>= Lean.fromJson? (α := List Multiverse.Observe.Query))
  IO.println (Lean.toJson (qs.map Multiverse.Observe.answer)).compress
