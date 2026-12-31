import STDO.Common

/- Multiverse · selected producer, model revision mv.return.2
   A scoped proposal about an already disclosed G7 record. The host supplies
   scope, completeness of the disclosed relations, current rights and snapshot
   fidelity. This theorem does not authenticate inputs or certify a browser. -/
namespace Multiverse.Return
open Lean

namespace Record
structure Scope where
  project : String
  revision : String
  branch : String
  role : String
  position : Nat
  deriving FromJson, DecidableEq

structure Cut where
  scope : Scope
  session : String
  pane : String
  generation : Nat
  deriving FromJson, DecidableEq

structure Relation where
  event : String
  kind : String
  producer : String
  deriving FromJson, DecidableEq

def eventId (c : Scope) (id : String) : STDO.Ref String :=
  ⟨"Multiverse.G7", c.project, c.revision, id⟩

/-- Only producer relations on the selected event in this disclosed cut. -/
def eligible (c src : Scope) (selected : String) (r : Relation) : Bool :=
  decide (r.kind = "producer" ∧ eventId src r.event = eventId c selected ∧
          c = src ∧ selected ≠ "" ∧ r.producer ≠ "")

def targets (c src : Scope) (selected : String) (rows : List Relation) : List String :=
  ((rows.filter (eligible c src selected)).map Relation.producer).eraseDups

theorem target_has_witness (c src : Scope) (s : String) (rows : List Relation) (id : String)
    (h : id ∈ targets c src s rows) :
    ∃ r ∈ rows, r.event = s ∧ r.kind = "producer" ∧ r.producer = id := by
  simp only [targets, List.mem_eraseDups, List.mem_map, List.mem_filter] at h
  obtain ⟨r, ⟨mem, accepted⟩, eq⟩ := h
  have claim := of_decide_eq_true accepted
  exact ⟨r, mem, congrArg STDO.Ref.localId claim.2.1, claim.1, eq⟩
theorem target_complete (c : Scope) (s : String) (rows : List Relation)
    (r : Relation) (mem : r ∈ rows) (ev : r.event = s) (kind : r.kind = "producer")
    (live : s ≠ "") (valid : r.producer ≠ "") : r.producer ∈ targets c c s rows := by
  simp only [targets, List.mem_eraseDups, List.mem_map, List.mem_filter]
  exact ⟨r, ⟨mem, by simp [eligible, ev, kind, live, valid]⟩, rfl⟩

theorem other_scope (c src : Scope) (s : String) (rows : List Relation)
    (h : c ≠ src) : targets c src s rows = [] := by
  have empty : rows.filter (eligible c src s) = [] := by
    induction rows with
    | nil => rfl
    | cons r rest ih =>
        have no : eligible c src s r = false := by simp [eligible, h]
        simp [List.filter, no, ih]
  simp [targets, empty]
end Record

namespace Visits
/-- The snapshot labels all remaining view fields, including path, focus and camera.
    It contains no grant. Returning to the address does not disclose the answer. -/
structure Place where
  selected : String
  snapshot : String
  deriving DecidableEq, FromJson

structure Visit where
  here : Place
  past : List Place
  deriving DecidableEq

def enter (v : Visit) (next : Place) : Visit := ⟨next, v.here :: v.past⟩
def back (v : Visit) : Visit :=
  match v.past with
  | [] => v
  | p :: ps => ⟨p, ps⟩

theorem back_enter (v : Visit) (next : Place) : back (enter v next) = v := rfl
end Visits

namespace Inspection
open Record Visits

structure Request where
  current : Cut
  disclosed : Scope
  offered : Cut
  offeredEvent : String
  available : Bool
  place : Place
  rows : List Relation
  choice : Option String
  deriving FromJson

def menu (q : Request) : List String :=
  if q.available then targets q.current.scope q.disclosed q.place.selected q.rows else []

/-- The concrete key carries the read identity and the unique producer label.
    This model projects a key to a cut and destination for one event selection. -/
def resolve (q : Request) : Option String :=
  if q.current = q.offered ∧ q.place.selected = q.offeredEvent then q.choice.filter (fun id => decide (id ∈ menu q))
  else none

theorem stale (q : Request) (h : q.current ≠ q.offered) : resolve q = none := by
  simp [resolve, h]

theorem different_event (q : Request) (h : q.place.selected ≠ q.offeredEvent) :
    resolve q = none := by simp [resolve, h]

theorem unavailable (q : Request) (h : q.available = false) : resolve q = none := by
  cases hx : q.choice <;> simp [resolve, menu, hx, h]

theorem exact_source (q : Request) (id : String) (ok : resolve q = some id) :
    ∃ r ∈ q.rows, r.event = q.place.selected ∧ r.kind = "producer" ∧ r.producer = id := by
  apply target_has_witness q.current.scope q.disclosed
  by_cases c : q.current = q.offered ∧ q.place.selected = q.offeredEvent
  · cases hx : q.choice <;> cases ha : q.available <;>
      simp [resolve, c, hx, menu, ha, Option.filter] at ok
    rw [c.1, c.2, ← ok.2]
    exact ok.1
  · simp [resolve, c] at ok

theorem live_choice (q : Request) (r : Relation)
    (same : q.current = q.offered) (scope : q.disclosed = q.current.scope)
    (sel : q.place.selected = q.offeredEvent) (live : q.available = true)
    (choice : q.choice = some r.producer) (mem : r ∈ q.rows)
    (ev : r.event = q.place.selected) (kind : r.kind = "producer")
    (present : q.place.selected ≠ "") (valid : r.producer ≠ "") :
    resolve q = some r.producer := by
  have member : r.producer ∈ menu q := by
    rw [menu, ite_eq_left live, scope]
    exact target_complete _ _ _ _ mem ev kind present valid
  rw [resolve, ite_eq_left ⟨same, sel⟩, choice]
  simp [Option.filter, member]

def follow (q : Request) (history : List Place) : Visit :=
  let v : Visit := ⟨q.place, history⟩
  match resolve q with
  | none => v
  | some target => enter v ⟨target, "systems"⟩

theorem refusal_stays (q : Request) (history : List Place) (h : resolve q = none) :
    follow q history = ⟨q.place, history⟩ := by simp [follow, h]

theorem return_exact (q : Request) (history : List Place) (id : String)
    (h : resolve q = some id) : back (follow q history) = ⟨q.place, history⟩ := by
  simp [follow, h, back_enter]

def decideVisit (q : Request) : Json :=
  let after := follow q []
  let restored := if (resolve q).isSome then back after else after
  Json.mkObj [("targets", toJson (menu q)), ("moved", toJson (resolve q).isSome),
    ("selected", toJson after.here.selected), ("returned", toJson restored.here.selected)]
end Inspection
end Multiverse.Return

open Multiverse.Return
def main (args : List String) : IO Unit := do
  let [file] := args | throw (IO.userError "Expected one request batch")
  let raw ← IO.FS.readFile file
  let qs ← IO.ofExcept (Lean.Json.parse raw >>= Lean.fromJson? (α := List Inspection.Request))
  IO.println (Lean.toJson (qs.map Inspection.decideVisit)).compress
