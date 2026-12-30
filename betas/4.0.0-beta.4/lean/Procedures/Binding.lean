import STDO.Reliance
import Procedures.Builder.SDLC
import Procedures.Builder.WorldModel

namespace STDO.Builder.Binding

def software : Profile :=
  let p := STDO.Builder.SDLC.profile
  { p with version := "binding-1", stages := p.stages ++ [
    ⟨"assure", ["code", "tests"], .F_P, "EVALUATION.md", "Independent assessment",
     "Can another assessor reproduce the outcome and its failure controls? Give limits and dissent.", true⟩] }

def modelling : Profile := { STDO.Builder.WorldModel.profile with version := "binding-1" }

set_option maxRecDepth 4096 in
example : software.valid && modelling.valid := by decide

end STDO.Builder.Binding
