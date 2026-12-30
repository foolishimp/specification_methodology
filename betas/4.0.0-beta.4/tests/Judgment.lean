import Procedures

namespace Trial
open STDO STDO.Moral

def use : Use String String :=
  ⟨⟨"examiner", "inquiry", "r1", "fact"⟩, "resolve", "rely", "challenge", "protected"⟩
def q : Conflict String String := ⟨use, "judge", none⟩
def approval : Decision String String := ⟨use, "judge", "hearing", .F_H, 3, some .satisfied⟩
def basis : Basis String String :=
  ⟨fun _ => some .satisfied, fun _ => some .satisfied, fun _ => true, fun _ => true,
   fun d => d.event == "hearing", fun _ t => t < 7, fun _ actor t => actor == "executor" && t < 6⟩
def record (c : Conflict String String) (d : Decision String String) : Bool :=
  decide (c = q) && d.event == "hearing"
def test (d : Decision String String) := resume basis record q 4 (some d)

example : route q = .escalated "judge" := by decide
example : route { q with precedence := some (false, false) } = .escalated "judge" := by decide
example : route { q with precedence := some (true, true) } = .escalated "judge" := by decide
example : route { q with precedence := some (true, false) } = .derived .satisfied := by decide
example : resume basis record q 4 none = .escalated "judge" := by decide
example : test approval = .judged "judge" "hearing" .satisfied := by decide
example : test { approval with result := some .falsified } = .judged "judge" "hearing" .falsified := by decide
example : test { approval with result := some .indeterminate } = .escalated "judge" := by decide
example : test { approval with kind := .F_P } = .escalated "judge" := by decide
example : test { approval with actor := "author" } = .escalated "judge" := by decide
example : test { approval with use := { use with act := "publish" } } = .escalated "judge" := by decide
example : resume basis record q 7 (some approval) = .escalated "judge" := by decide
example : resume basis record q 2 (some approval) = .escalated "judge" := by decide
example : resume basis record { q with precedence := some (false, false) } 4 (some approval) =
    .escalated "judge" := by decide
example : resume basis (fun _ _ => true) { q with precedence := some (false, false) } 4 (some approval) =
    .judged "judge" "hearing" .satisfied := by decide
example : mayProceed basis record q "executor" 4 (some approval) = true := by decide
example : mayProceed basis record q "executor" 6 (some approval) = false := by decide
example : mayProceed basis record q "executor" 4 (some { approval with result := some .falsified }) =
    false := by decide
example : mayProceed basis record { q with precedence := some (false, true) } "executor" 4
    (some approval) = false := by decide
-- The old answer cannot authenticate an act after a change in the governing premise.
example : mayProceed basis record { q with precedence := some (true, false) } "executor" 4
    (some approval) = false := by decide
example : mayProceed basis (fun _ _ => true) { q with precedence := some (true, false) } "executor" 4
    (some approval) = true := by decide
end Trial
