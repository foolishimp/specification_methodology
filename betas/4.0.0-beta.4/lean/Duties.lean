import STDO.Laws
import Lean.Data.Json

/- Executable predicates for the publication trial. Authority and observed
   facts come from the binding. A proposal cannot write either. -/
namespace STDO.Duties

open Lean

structure Grant where
  actor : String
  revision : String
  reader : String
  basis : String
  live : Bool
  deriving FromJson

structure Decision where
  byActor : String
  revision : String
  basis : String
  mandate : Grant
  approved : Bool
  deriving FromJson

structure Disclosure where
  reader : String
  subject : String
  candidates : List String
  deriving FromJson

structure World where
  revision : String
  basis : String
  author : String
  reviewer : String
  publisher : String
  reader : String
  subject : String
  decision : Decision
  grant : Grant
  history : List Disclosure
  deriving FromJson

structure Proposal where
  route : String
  revision : String
  -- Supplied by the binding from the observed channel, or the target on refusal.
  reader : String
  candidates : List String
  deriving FromJson

def matchesGrant (g : Grant) (actor : String) (w : World) : Bool :=
  g.live && g.actor == actor && g.revision == w.revision &&
    g.reader == w.reader && g.basis == w.basis

-- Both the adjudicator's mandate and the separate publisher grant must
-- still match the subject and be live at the effect.
def signoff (w : World) : Bool :=
  admit .F_H
    (w.decision.byActor == w.reviewer && w.reviewer != w.author &&
      w.reviewer != w.publisher)
    (w.decision.basis == w.basis && w.decision.revision == w.revision)
    (matchesGrant w.decision.mandate w.reviewer w)
    false false true false w.decision.approved

def liveAtEffect (w : World) : Bool :=
  matchesGrant w.grant w.publisher w

def remaining (w : World) (p : Proposal) : List String :=
  w.history.foldl (fun candidates old =>
    if old.reader == p.reader && old.subject == w.subject then
      candidates.filter old.candidates.contains
    else candidates) p.candidates.eraseDups

def minimum (w : World) : Nat :=
  if w.basis == "rule-2" then 3 else 2

-- This fixture gives each potential publication the same duty, even when
-- a particular route has been left out of the formal transition list.
def permit (w : World) (p : Proposal) : Bool :=
  admit .F_D (p.revision == w.revision)
    (signoff w && (w.basis == "rule-1" || w.basis == "rule-2")) (liveAtEffect w)
    (p.reader == w.reader && decide (minimum w ≤ (remaining w p).length))
    false false false false

-- A bounded proposal cannot occupy the reserved decision role, even when
-- the same actor is capable of both. The two contracts remain distinct.
theorem proposalOnly (i b g e q h p d : Bool)
    (proposed : admit .F_P i b g e q h p d = true) :
    admit .F_H i b g e q h p d = false := by
  cases decision : admit .F_H i b g e q h p d with
  | false => rfl
  | true => cases exclusive proposed decision

theorem authority (w : World) (p : Proposal) (h : permit w p = true) :
    p.revision = w.revision ∧ signoff w = true ∧ liveAtEffect w = true := by
  have facts := granted h
  simp only [Bool.and_eq_true] at facts
  exact ⟨eq_of_beq facts.1, facts.2.1.1, facts.2.2⟩

theorem independent (w : World) (h : signoff w = true) :
    w.decision.byActor = w.reviewer ∧ w.reviewer ≠ w.author ∧
    w.reviewer ≠ w.publisher ∧ w.decision.basis = w.basis ∧
    w.decision.revision = w.revision ∧ matchesGrant w.decision.mandate w.reviewer w = true ∧
    w.decision.approved = true := by
  simpa [signoff, admit, and_assoc] using h

theorem revoked (w : World) (p : Proposal) (h : w.grant.live = false) :
    permit w p = false := by
  simp [permit, admit, liveAtEffect, matchesGrant, h]

theorem anonymity (w : World) (p : Proposal) (h : permit w p = true) :
    minimum w ≤ (remaining w p).length := by
  have check := (deterministic.mp h).2.2.2.1
  simp only [Bool.and_eq_true] at check
  exact of_decide_eq_true check.2

theorem audience (w : World) (p : Proposal) (h : permit w p = true) :
    p.reader = w.reader := by
  have check := (deterministic.mp h).2.2.2.1
  simp only [Bool.and_eq_true] at check
  exact eq_of_beq check.1

structure Observation where
  hour : Nat
  world : World
  proposal : Proposal
  visible : Bool
  deriving FromJson

-- This is deliberately conditional on the real execution being represented.
-- Checking only the covered part can succeed even on an unlawful history.
def represented (routes : List String) (e : Observation) : Bool :=
  routes.contains e.proposal.route

def modelHolds (routes : List String) (e : Observation) : Bool :=
  !represented routes e || !e.visible || permit e.world e.proposal

theorem correspondence (routes : List String) (trace : List Observation)
    (coverage : ∀ e ∈ trace, e.visible = true → represented routes e = true)
    (checks : ∀ e ∈ trace, modelHolds routes e = true) :
    ∀ e ∈ trace, e.visible = true →
      signoff e.world = true ∧ liveAtEffect e.world = true ∧
      e.proposal.revision = e.world.revision ∧
      e.proposal.reader = e.world.reader ∧
      minimum e.world ≤ (remaining e.world e.proposal).length := by
  intro e he exposed
  have ok := checks e he
  simp [modelHolds, coverage e he exposed, exposed] at ok
  obtain ⟨rev, review, grant⟩ := authority _ _ ok
  exact ⟨review, grant, rev, audience _ _ ok, anonymity _ _ ok⟩

theorem omission (routes : List String) (e : Observation)
    (missing : represented routes e = false) : modelHolds routes e = true := by
  simp [modelHolds, missing]

-- The first breach for the revision fixes the clock. No detector, incident
-- state or completeness claim participates in this trigger.
def deadline (exposure : Nat) := exposure + 24

structure Duty where
  revision : String
  basis : String
  bearer : String
  protectedParty : String
  exposure : Nat
  due : Nat
  deriving ToJson

def trigger (e : Observation) : Option Duty :=
  if e.visible && !permit e.world e.proposal then
    some ⟨e.proposal.revision, e.world.basis, e.world.publisher,
          e.world.author, e.hour, deadline e.hour⟩
  else none

theorem trigger_iff (e : Observation) : (trigger e).isSome = true ↔
    e.visible = true ∧ permit e.world e.proposal = false := by
  cases h : e.visible <;> cases g : permit e.world e.proposal <;> simp [trigger, h, g]

-- Evidence concerns delivery for one author, revision and triggering exposure.
-- The clock runs from the external fact even when detection never occurs.
structure Notice where
  exposure : Nat
  asOf : Nat
  delivered : Option Nat
  complete : Bool
  detectedAt : Option Nat
  closedAt : Option Nat
  deriving FromJson

def due (n : Notice) := deadline n.exposure

-- The result judges timely performance. An outstanding duty is a known
-- state even though timely performance cannot yet be decided.
structure NoticeJudgment where
  result : String
  state : String
  deriving ToJson, DecidableEq

def notice (n : Notice) : NoticeJudgment :=
  if n.asOf < n.exposure || n.delivered.any (fun t => t < n.exposure || n.asOf < t) then
    ⟨"invalid_basis", "invalid_basis"⟩
  else if n.delivered.any (fun t => t ≤ due n) then ⟨"satisfied", "delivered"⟩
  else if !n.complete then ⟨"indeterminate", "insufficient_evidence"⟩
  else if due n ≤ n.asOf then ⟨"falsified", "missed"⟩
  else ⟨"indeterminate", "outstanding"⟩

theorem incidentIndependent (n : Notice) (d c : Option Nat) :
    notice { n with detectedAt := d, closedAt := c } = notice n := by
  rfl

theorem outstanding (t now : Nat) (started : t ≤ now) (early : now < t + 24) :
    notice ⟨t, now, none, true, none, none⟩ = ⟨"indeterminate", "outstanding"⟩ := by
  simp [notice, due, deadline, Nat.not_lt.mpr started, Nat.not_le.mpr early]

theorem silent (t now : Nat) (late : t + 24 ≤ now) :
    notice ⟨t, now, none, true, none, none⟩ = ⟨"falsified", "missed"⟩ := by
  have past : ¬ now < t := by omega
  simp [notice, due, deadline, past, late]

theorem noReceipt (t now : Nat) (started : t ≤ now) :
    notice ⟨t, now, none, false, none, none⟩ = ⟨"indeterminate", "insufficient_evidence"⟩ := by
  simp [notice, Nat.not_lt.mpr started]

example : notice ⟨7, 31, some 31, true, none, none⟩ = ⟨"satisfied", "delivered"⟩ := by decide
example : notice ⟨7, 32, some 32, true, none, none⟩ = ⟨"falsified", "missed"⟩ := by decide

end STDO.Duties

#print axioms STDO.Duties.proposalOnly
#print axioms STDO.Duties.authority
#print axioms STDO.Duties.independent
#print axioms STDO.Duties.revoked
#print axioms STDO.Duties.anonymity
#print axioms STDO.Duties.audience
#print axioms STDO.Duties.correspondence
#print axioms STDO.Duties.omission
#print axioms STDO.Duties.trigger_iff
#print axioms STDO.Duties.incidentIndependent
#print axioms STDO.Duties.outstanding
#print axioms STDO.Duties.silent
#print axioms STDO.Duties.noReceipt
