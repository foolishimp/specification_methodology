import Lean
import STDO.Common
import Procedures

/- Collect dependencies from the elaborated candidate, excluding imported libraries.
   Report public declarations. Generated/private references are folded to the nearest
   reported owner when present. Kernel axiom checks follow the entire proof. -/
open Lean in
run_cmd do
  let env ← getEnv
  let mut selected : Array Name := #[]
  for (n, c) in env.constants do
    unless (`STDO).isPrefixOf n || (`WorldModel).isPrefixOf n do continue
    if n.isInternal || n.isImplementationDetail then continue
    match c with
    | .defnInfo _ | .thmInfo _ | .inductInfo _ | .opaqueInfo _ | .axiomInfo _ =>
      selected := selected.push n
    | _ => pure ()
  let names := selected.qsort Name.quickLt
  for n in names do
    let some c := env.find? n | throwError "Missing declaration {n}"
    let some m := env.getModuleIdxFor? n | throwError "Missing module {n}"
    let moduleName := env.header.moduleNames[m.toNat]!
    let mut refs := c.type.getUsedConstants
    if let some value := c.value? (allowOpaque := true) then
      refs := refs ++ value.getUsedConstants
    if let .inductInfo ind := c then
      for ctor in ind.ctors do
        if let some k := env.find? ctor then refs := refs ++ k.type.getUsedConstants
    let mut edges := #[]
    for ref in refs do
      let mut target := ref
      while target != .anonymous && !names.contains target do
        target := target.getPrefix
      if target != .anonymous && target != n && !edges.contains target.toString then
        edges := edges.push target.toString
    let axs ← Lean.collectAxioms n
    for ax in axs do
      unless #[`propext, `Classical.choice, `Quot.sound].contains ax do
        throwError "Unreviewed axiom {ax} in {n}"
    let proof := match c with | .thmInfo _ => true | _ => false
    IO.println (Json.mkObj [("name", toJson n.toString), ("module", toJson moduleName.toString),
      ("proof", toJson proof), ("axioms", toJson ((axs.map Name.toString).qsort (· < ·))),
      ("uses", toJson (edges.qsort (· < ·)))]).compress
