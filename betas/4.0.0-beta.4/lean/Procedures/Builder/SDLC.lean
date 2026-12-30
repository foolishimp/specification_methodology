import Procedures.Builder

namespace STDO.Builder.SDLC

private def work (name : String) (needs : List String) (heading question : String) : Stage :=
  ⟨name, needs, .F_P, "SPEC_METHOD.md", heading, question, false⟩

/-- A bounded specimen for a new software change. No repository or host is selected. -/
def profile : Profile := ⟨"stdo.builder.SDLC", "trial-1", [
  work "intent" [] "Outcome conservation"
    "Who needs the change and which observable outcome would establish it?",
  work "product" ["intent"] "Spec-drivenness litmus"
    "State the Product boundary, owner, existing promise and exclusions.",
  work "requirements" ["product"] "Requirement categories and classification"
    "Give the required behaviour, evidence, failure conditions and an adverse case.",
  work "design" ["requirements"] "Design rule"
    "Bind each obligation to a procedure, dependencies, limits and an authorised performer.",
  work "tests" ["requirements", "design"] "Trace closure and anti-drift"
    "Design checks that distinguish compliance from a plausible wrong implementation.",
  work "code" ["design", "tests"] "Build-tenant binding"
    "Return the permitted implementation, checks, evidence and unresolved effects."
]⟩

theorem well_formed : profile.valid = true := by decide

end STDO.Builder.SDLC
