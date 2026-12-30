module
@[expose] public section
/- Shared finite vocabulary. The predicates using it live in their owning layers. -/
namespace STDO

inductive Kind where
  | F_D | F_P | F_H
  deriving DecidableEq, Repr

def Kind.urn : Kind → String
  | .F_D => "urn:stdo:concept:axiomatic-calculus:f-d"
  | .F_P => "urn:stdo:concept:axiomatic-calculus:f-p"
  | .F_H => "urn:stdo:concept:axiomatic-calculus:f-h"

/-- The core result algebra. Every performed evaluation returns one of
these. -/
inductive Core
  | satisfied
  | falsified
  | indeterminate
  | outOfFrame
  | invalidBasis
  deriving DecidableEq, Repr

/-- A stop: an outcome that is not success. No refinement or mapping
raises a result's standing, so a stop carries a proof that its core value
is not `satisfied`. -/
structure Stop where
  core : Core
  not_satisfied : core ≠ Core.satisfied

/-- A missing assessment has no core value. -/
def establishes (result : Option Core) : Bool := result == some .satisfied

end STDO
