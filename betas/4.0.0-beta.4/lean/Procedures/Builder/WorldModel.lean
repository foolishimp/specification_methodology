import Procedures.Builder

namespace STDO.Builder.WorldModel

private def work (name : String) (needs : List String) (heading question : String) : Stage :=
  ⟨name, needs, .F_P, "WORLD_MODEL.md", heading, question, false⟩

/-- First traversal of T-049. Formal cut obligations live below both profiles. -/
def profile : Profile := ⟨"stdo.builder.worldmodel", "trial-1", [
  work "discover" [] "What a world model is"
    "Whose question are we answering? Record scope, access, a possible disproof and any reserved choice.",
  work "observe" ["discover"] "Evidence hierarchy"
    "Trace one decision. Separate the rule, code and observed effect. Bind each source, revision, locator and gap.",
  work "interpret" ["discover", "observe"] "Discrimination"
    "What could the observations mean? Give a rival explanation and the evidence that could distinguish them.",
  work "construct" ["observe", "interpret"] "Composition law"
    "Connect claims to qualified observations. Return the eight cut surfaces, typed links and unresolved questions.",
  work "challenge" ["discover", "observe", "construct"] "Saturation law"
    "What survives a withheld observation or a different interpretation? Return the weakest assumption and open questions.",
  ⟨"assure", ["discover", "observe", "interpret", "construct", "challenge"], .F_P,
    "EVALUATION.md", "Independent assessment",
    "An independent reader must recover the answer or gap. Record limitations and any decision reserved to the owner.", true⟩,
  work "maintain" ["observe", "construct", "challenge", "assure"] "Attribute ledger law"
    "Preserve prior readings. Identify changed inputs, affected claims and the question that should reopen."
]⟩

set_option maxRecDepth 4096 in
theorem well_formed : profile.valid = true := by decide

end STDO.Builder.WorldModel
