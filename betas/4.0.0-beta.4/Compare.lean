import Procedures
import Lean.Data.Json

open Lean STDO.Builder STDO.Builder.Computation STDO.Builder.Workflow

def words (alphabet : List Nat) : Nat → List (List Nat)
  | 0 => [[]]
  | n+1 => alphabet.flatMap fun a => (words alphabet n).map (a :: ·)

def through (base : Nat) := (List.range 7).flatMap (words (List.range base))

def tri : Nat → Tri
  | 0 => .yes
  | 1 => .no
  | _ => .cannot

def label : Tri → String
  | .yes => "yes"
  | .no => "no"
  | .cannot => "cannot"

def pick (xs : List Nat) : Nat :=
  let rs : List (Rule Unit Nat) := xs.zipIdx.map fun (n,i) => ⟨fun _ => n == 1, fun _ => i⟩
  firstMatch rs () (fun _ => xs.length)

def position (names : List String) :=
  ((firstByName names.zipIdx Prod.fst).map Prod.snd).getD names.length

def picked : Selection → String
  | .active n => "active/" ++ n
  | .backlog n => "backlog/" ++ n
  | .simplest => "simplest"
  | .wait r flag =>
    let why := match r with | .held => "held" | .limit => "limit" | .nothing => "nothing"
    why ++ (if flag then "/note" else "")

def selection (i : Nat) :=
  let bit := fun k => i.testBit k
  let b : Board := {
    active := if bit 0 then [⟨"b",false⟩,⟨"a",bit 1⟩] else []
    backlog := if bit 2 then [⟨"d",false⟩,⟨"c",bit 3⟩] else []
    held := if bit 4 then ["a", "e"] else []
    owed := if bit 5 then some "e" else none
    done := [⟨"e",bit 6⟩]
    named := if bit 7 then some "b" else none
    limit := if bit 8 then 3 else 1
    mainDone := bit 9
    hasFirst := bit 10 }
  picked (takeUp b)

def flow (i : Nat) : String :=
  let code := i / 27
  let simplest := code.testBit 0
  let order := if code.testBit 1 then ["b","a"] else ["a","b"]
  let vs : List VectorResult := [⟨"first",true,tri (i % 3)⟩,⟨"a",false,tri (i / 3 % 3)⟩,
    ⟨"b",false,tri (i / 9 % 3)⟩]
  let selected := ((Workflow.next simplest true order vs).map VectorResult.name).getD "none"
  selected ++ (if done simplest true order vs then "/done" else "/open")

def main : IO Unit := do
  let triads := through 3
  let rules := through 2
  let names := (triads.map fun xs => xs.map toString) ++ [["","😀"],["β","β","δ"],["z","a","a"]]
  let progressRows := (through 3).map fun xs =>
    progress (some (xs.take 2 |>.map tri)) ((xs.drop 2).map tri)
  IO.println (Json.mkObj [
    ("all", toJson (triads.map fun xs => label (Computation.all (xs.map tri)))),
    ("match", toJson (rules.map pick)),
    ("first", toJson (names.map position)),
    ("progress", toJson progressRows),
    ("flow", toJson ((List.range 108).map flow)),
    ("ticket", toJson ((List.range 2048).map selection))]).compress
