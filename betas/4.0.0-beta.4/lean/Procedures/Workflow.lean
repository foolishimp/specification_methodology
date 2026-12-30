import Procedures.Computations

/- Finite Builder decisions over already checked graph and board observations.
   A result selects work for presentation. No vector, command or check runs here. -/
namespace STDO.Builder.Workflow
open Computation

structure Ticket where
  name : String
  simplest : Bool := false
  deriving DecidableEq, Repr

structure Board where
  active : List Ticket
  backlog : List Ticket
  done : List Ticket := []
  held : List String := []
  owed : Option String := none
  named : Option String := none
  limit : Nat
  mainDone : Bool
  hasFirst : Bool

inductive Reason where
  | held | limit | nothing
  deriving DecidableEq, Repr

inductive Selection where
  | active (name : String)
  | backlog (name : String)
  | simplest
  | wait (reason : Reason) (onlySimplest : Bool)
  deriving DecidableEq, Repr

/-- REQ-ALG-010. Owed work counts as active in whichever lane it was stored.
    An ordinary ticket cannot be inducted on a graph with no first vector. -/
def takeUp (b : Board) : Selection :=
  let other := fun t : Ticket => some t.name != b.owed
  let owed := b.owed.map fun n =>
    ((b.active ++ b.backlog ++ b.done).find? (·.name == n)).getD { name := n }
  let active := b.active.filter other ++ owed.toList
  let backlog := b.backlog.filter other
  let eligible := fun t : Ticket => (b.hasFirst || t.simplest) && b.named.all (· == t.name)
  let free := fun t : Ticket => eligible t && !b.held.contains t.name
  let waiting := backlog.filter eligible
  let pick := fun xs => ((firstByName xs Ticket.name).map Ticket.name).getD ""
  let rules : List (Rule Unit Selection) := [
    ⟨fun _ => owed.any free, fun _ => .active (b.owed.getD "")⟩,
    ⟨fun _ => active.any free, fun _ => .active (pick (active.filter free))⟩,
    ⟨fun _ => active.length < b.limit && !waiting.isEmpty, fun _ => .backlog (pick waiting)⟩,
    ⟨fun _ => b.named.isNone && active.isEmpty && !b.mainDone, fun _ => .simplest⟩]
  firstMatch rules () fun _ =>
    let reason := if active.any eligible then Reason.held else if !waiting.isEmpty then .limit else .nothing
    .wait reason (!b.hasFirst && (active ++ backlog).any (!·.simplest))

/-- A checked vector with its observed aggregate. No inference about unrun checks. -/
structure VectorResult where
  name : String
  first : Bool
  result : Tri
  deriving DecidableEq, Repr

def takesPart (simplest top : Bool) (order : List String) (v : VectorResult) : Bool :=
  if v.first then !simplest else !top || order.contains v.name

def isOpen (v : VectorResult) : Bool := v.result != .yes

/-- REQ-ALG-006. Supply the governing order or the inner dependency order. -/
def next (simplest top : Bool) (order : List String) (vs : List VectorResult) : Option VectorResult :=
  let taking := vs.filter (takesPart simplest top order)
  match taking.find? (·.first) with
  | some v => if isOpen v then some v else byOrder taking
  | none => byOrder taking
where
  byOrder (taking : List VectorResult) :=
    (order.flatMap fun k => taking.filter (·.name == k)).find? isOpen

def done (simplest top : Bool) (order : List String) (vs : List VectorResult) : Bool :=
  Computation.all ((vs.filter (takesPart simplest top order)).map VectorResult.result) == .yes

/-- REQ-ALG-009. Missing previous session and an observed empty session differ. -/
def progress (before : Option (List Tri)) (now : List Tri) : Bool :=
  let failing := fun xs : List Tri => (xs.filter (· != .yes)).length
  before.all fun previous => failing now < failing previous

theorem first_attempt (xs : List Tri) : progress none xs = true := rfl

theorem cannot_is_open (name : String) (first : Bool) :
    isOpen ⟨name, first, .cannot⟩ = true := rfl

end STDO.Builder.Workflow
