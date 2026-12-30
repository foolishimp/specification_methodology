import STDO.Computational

/- Inspection and assignment only. No command execution or decision authority. -/
namespace STDO.Builder

structure Stage where
  name : String
  needs : List String
  kind : Kind
  member : String
  heading : String
  question : String
  independent : Bool
  deriving Repr

structure Profile where
  name : String
  version : String
  stages : List Stage
  deriving Repr

/-- A reference carries both the selected procedure and the particular subject. -/
structure Scope where
  profile : String
  version : String
  subject : Ref String
  purpose : String
  basis : String
  deriving DecidableEq, Repr

structure Return where
  scope : Scope
  stage : String
  result : Option Core
  deriving Repr

def Profile.valid (p : Profile) : Bool :=
  let ordered := p.stages.foldl (fun (seen, ok) s =>
    (s.name :: seen, ok && !s.name.isEmpty && !(seen.contains s.name) &&
      s.needs.all seen.contains && !s.question.isEmpty && !s.heading.isEmpty &&
      !s.member.isEmpty)) (([] : List String), true)
  !p.name.isEmpty && !p.version.isEmpty && !p.stages.isEmpty && ordered.2

def matchesScope (p : Profile) (scope : Scope) : Bool :=
  p.name == scope.profile && p.version == scope.version &&
  [scope.subject.owner, scope.subject.context, scope.subject.localId,
   scope.subject.revision, scope.purpose, scope.basis].all (!·.isEmpty)

/-- No first-match wins. A conflicting or duplicate return requires reconciliation. -/
def supplied (returns : List Return) (name : String) : Bool :=
  match returns.filter (fun r => r.stage == name) with
  | [r] => establishes r.result
  | _ => false

/-- Validate the entire prefix so a downstream success cannot hide a missing ancestor.
Sibling stages need only their own inputs. -/
def consistent (p : Profile) (scope : Scope) (returns : List Return) : Bool :=
  returns.all fun r =>
    r.scope == scope && (returns.filter (fun x => x.stage == r.stage)).length == 1 &&
      p.stages.any (fun s => s.name == r.stage && s.needs.all (supplied returns))

/-- A positive answer means eligible to present this work to its named role.
The selected stage comes from the profile, never from a caller-supplied replacement. -/
def offer (p : Profile) (scope : Scope) (returns : List Return) (name : String)
    (facts : Calculation.Facts) (visible independent : Bool) : Option Stage := do
  guard (p.valid && matchesScope p scope && consistent p scope returns)
  let stage ← p.stages.find? (fun s => s.name == name)
  guard (!stage.independent || independent)
  guard (ready (!(returns.any (fun r => r.stage == name))) (stage.needs.all (supplied returns)) visible)
  guard (Calculation.accepts stage.kind facts)
  return stage

theorem no_grant_no_offer (p : Profile) (s : Scope) (rs : List Return) (name : String)
    (facts : Calculation.Facts) (visible independent : Bool) (missing : facts.grant = false) :
    offer p s rs name facts visible independent = none := by
  have denied (k : Kind) : Calculation.accepts k facts = false := by
    simp [Calculation.accepts, admit, missing]
  simp [offer, denied, guard, Option.bind_eq_bind]

theorem missing_blocks (rs : List Return) (name : String)
    (missing : rs.filter (fun r => r.stage == name) = []) :
    supplied rs name = false := by simp [supplied, missing]

end STDO.Builder
