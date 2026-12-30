import Procedures.Binding
import Lean.Data.Json

open Lean STDO STDO.Builder STDO.Reliance STDO.Builder.Binding

def describe (p : Profile) : Json := Json.mkObj [
  ("name", toJson p.name), ("version", toJson p.version),
  ("stages", toJson (p.stages.map fun s => Json.mkObj [
    ("stage", toJson s.name), ("needs", toJson s.needs), ("kind", toJson s.kind.urn),
    ("member", toJson s.member), ("section", toJson s.heading),
    ("question", toJson s.question), ("independent", toJson s.independent)]))]

def combinations : Nat → List (List Bool)
  | 0 => [[]]
  | n+1 => (combinations n).flatMap fun xs => [false :: xs, true :: xs]

def mask (r : List Bool) := String.ofList (r.map fun x => if x then '1' else '0')

def table (n : Nat) (applyRow : List Bool → Bool) :=
  Json.mkObj ((combinations n).map fun r => (mask r, toJson (applyRow r)))

def label : Option Core → Json
  | none => Json.null
  | some .satisfied => "satisfied"
  | some .falsified => "falsified"
  | some .indeterminate => "indeterminate"
  | some .invalidBasis => "invalid_basis"
  | some .outOfFrame => "out_of_frame"

def main : IO Unit := do
  let verdicts := Json.mkObj ((combinations 5).map fun r =>
    (mask r, label (match r with | [p,b,v,w,c] => judge p b v w c | _ => none)))
  let kinds := Json.mkObj ([Kind.F_D, Kind.F_P, Kind.F_H].map fun k =>
    (k.urn, table 8 fun
      | [i,b,g,e,q,h,p,d] => Calculation.accepts k ⟨i,b,g,e,q,h,p,d⟩
      | _ => false))
  let rules := Json.mkObj [
    ("worldmodel", describe modelling), ("sdlc", describe software),
    ("admit", kinds), ("judge", verdicts),
    ("usable", table 6 fun | [a,b,e,i,w,c] => usable a b e i w c | _ => false),
    ("ready", table 3 fun | [o,p,v] => ready o p v | _ => false),
    ("allowUse", table 3 fun | [a,r,p] => allowUse a r p | _ => false),
    ("reserved", table 4 fun | [h,m,e,b] => reserved h m e b | _ => false),
    ("permissible", table 6 fun | [g,r,p,s,d,x] => permissible g r p s d x | _ => false)]
  IO.println rules.compress
