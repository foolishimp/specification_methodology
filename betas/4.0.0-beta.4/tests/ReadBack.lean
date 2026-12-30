import Back
import Lean.Data.Json
open Lean

def main : IO Unit := do
  let key := Back.observation.key.subject
  let scope := Back.scope.subject
  let reference := fun (r : STDO.Ref String) =>
    Json.mkObj [("owner",toJson r.owner), ("context",toJson r.context),
      ("revision",toJson r.revision), ("subject",toJson r.localId)]
  IO.println (Json.mkObj [("control",reference Back.control),
    ("observation", reference key), ("scope",reference scope),
    ("question",toJson Back.scope.purpose), ("basis",toJson Back.scope.basis),
    ("sourceRevision", toJson Back.observation.sourceRevision),
    ("counts",toJson Back.observation.value)]).compress
