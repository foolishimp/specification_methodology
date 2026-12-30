import STDO.Moral

/- Adjudicate one material conflict about a proposed use. The host binds the
   case revision to the two duties, evidence, alternatives, deadline and named
   judge. These inputs carry no authority to perform the disputed act. -/
namespace STDO.Moral

variable {G M : Type} [DecidableEq G] [DecidableEq M]

structure Conflict (G M : Type) where
  proposed : Use G M
  judge : String
  /-- Each bit witnesses one direction of the preorder on the duty to act
      and the duty to refrain. None means a governing premise is missing. -/
  precedence : Option (Bool × Bool)
  deriving DecidableEq

inductive Disposition where
  | derived (answer : Core)
  | escalated (judge : String)
  | judged (actor event : String) (answer : Core)
  deriving DecidableEq, Repr

/-- A tie or incomparability cannot decide a material conflict of rights. -/
def route (q : Conflict G M) : Disposition :=
  match q.precedence with
  | some (true, false) => .derived .satisfied
  | some (false, true) => .derived .falsified
  | _ => .escalated q.judge

/-- The event lookup must cover the exact question, scope and revision.
    Authentication, type of actor, mandate and timing use the shared checks. -/
def resume (b : Basis G M) (bound : Conflict G M → Decision G M → Bool)
    (q : Conflict G M) (now : Nat) (reply : Option (Decision G M)) : Disposition :=
  match route q, reply with
  | .escalated judge, some d =>
    if judge == d.actor && bound q d then
      match considered b q.proposed now (some d) with
      | some .satisfied => .judged d.actor d.event .satisfied
      | some .falsified => .judged d.actor d.event .falsified
      | _ => .escalated judge
    else .escalated judge
  | answer, _ => answer

/-- Only for a use requiring a separate human reservation. A negative judgment
    settles the question. Only a positive answer can proceed to effect checks. -/
def mayProceed (b : Basis G M) (bound : Conflict G M → Decision G M → Bool)
    (q : Conflict G M) (executor : String) (now : Nat) (reply : Option (Decision G M)) : Bool :=
  let positive := match resume b bound q now reply with
    | .derived .satisfied | .judged _ _ .satisfied => true
    | _ => false
  -- A determinate ordering settles the rights question. Any separate
  -- reservation for the act still has to cover the current case.
  positive && reply.any (bound q) && mayUse b q.proposed executor now reply

omit [DecidableEq G] [DecidableEq M] in
theorem referral (q : Conflict G M)
    (gap : q.precedence = none ∨ ∃ x, q.precedence = some (x, x)) :
    route q = .escalated q.judge := by
  rcases gap with h | ⟨x, h⟩
  · simp [route, h]
  · cases x <;> simp [route, h]

theorem noOverride (b : Basis G M) (bound : Conflict G M → Decision G M → Bool)
    (q : Conflict G M) (now : Nat) (d : Option (Decision G M)) (answer : Core)
    (fixed : route q = .derived answer) :
    resume b bound q now d = .derived answer := by
  cases d <;> simp [resume, fixed]

theorem reservationBound (b : Basis G M) (bound : Conflict G M → Decision G M → Bool)
    (q : Conflict G M) (executor : String) (now : Nat) (reply : Option (Decision G M))
    (h : mayProceed b bound q executor now reply = true) :
    reply.any (bound q) = true := by
  simp only [mayProceed, Bool.and_eq_true] at h
  exact h.1.2

theorem effectStillRequired (b : Basis G M) (bound : Conflict G M → Decision G M → Bool)
    (q : Conflict G M) (executor : String) (now : Nat) (reply : Option (Decision G M))
    (h : mayProceed b bound q executor now reply = true) :
    mayUse b q.proposed executor now reply = true :=
  by
    simp only [mayProceed, Bool.and_eq_true] at h
    exact h.2

end STDO.Moral
