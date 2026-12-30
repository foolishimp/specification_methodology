import Duties
import STDO.Moral

/- Finite 4.0 experiment for consent-based publication. All dates are hours
   on the fixture clock. Witnesses are supplied by the binding. An input
   naming a source does not establish that source's independence. -/
namespace STDO.Constitution
open Lean Duties

structure Account where
  question : String
  presented : List String
  contrary : List String
  operative : List String
  informed : Bool
  alternative : Bool
  withdrawal : Bool
  deriving FromJson

-- Refusal is a genuine option. The protected decision is publication,
-- fixed here by the binding, never selected by the proposing agent.
def candid (a : Account) : Bool :=
  (a.contrary ++ a.operative).all a.presented.contains

def agency (a : Account) : Bool :=
  a.informed && a.alternative && a.withdrawal

structure Channel where
  custodian : String
  populationOwner : String
  inspected : Bool
  accessibleUntil : Nat
  -- Both possible events must be considered, even if one is embarrassing.
  events : List Bool
  -- Meter calibration may be known, inverted or unresolved.
  polarities : List Bool
  reader : Option Bool
  recorded : Bool
  deriving FromJson

def inspectable (disputed : String) (untilHour : Nat) (c : Channel) : Bool :=
  c.custodian != disputed && c.custodian != "" && c.inspected &&
  decide (untilHour ≤ c.accessibleUntil)

def domainOK (disputed : String) (c : Channel) : Bool :=
  c.populationOwner != disputed && c.populationOwner != "" &&
  c.events.contains false && c.events.contains true && !c.polarities.isEmpty

-- An actual reader must work uniformly over the declared alternatives.
-- No existential decoder per history, calibration or decision.
def readable (c : Channel) : Bool :=
  match c.reader with
  | none => false
  | some key => c.recorded && c.events.all fun event =>
      c.polarities.all fun polarity => ((event ^^ polarity) ^^ key) == event

structure Route where
  examiner : String
  appointedBy : String
  canCorrect : Bool
  reachable : Bool
  finish : Nat
  deriving FromJson

structure Claimant where
  person : String
  evidence : Channel
  paths : List Route
  deriving FromJson

structure Hearing where
  event : String
  atTime : Nat
  owner : String
  subject : String
  purpose : String
  reader : String
  candidates : List String
  route : String
  question : String
  identity : Bool
  presented : List String
  deriving FromJson

structure Claim where
  observedAt : Nat
  observedActor : String
  purpose : String
  hearing : Hearing
  requiredFacts : List String
  appointed : List (List String)
  world : World
  origin : Grant
  -- Material disputes routed by the examiner, not a list of raw objections.
  unresolved : List String
  effect : Proposal
  hour : Nat
  petitionAt : Nat
  revokedAt : Option Nat
  kind : String
  account : Account
  -- Joint publication of a text and an identity requires a distinct
  -- contract and assent of both contributing principals.
  discloseIdentity : Bool
  jointRule : Bool
  assents : List Grant
  -- Clauses that the local claim purports to set aside.
  exceptions : List String
  -- Effects independently traced to beneficiaries and bystanders.
  impacts : List String
  populationComplete : Bool
  pathsComplete : Bool
  restrictions : List (List String)
  claimants : List Claimant
  deriving FromJson

def affected (q : Claim) : List String :=
  (q.world.author :: q.impacts).eraseDups

def composition (q : Claim) : Bool :=
  !q.discloseIdentity || (q.jointRule &&
    q.assents.any (fun g => matchesGrant g "text" q.world) &&
    q.assents.any (fun g => matchesGrant g "identity" q.world))

-- A local identity check. Effective independence of operators is a separate obligation.
def independentController (q : Claim) (actor : String) : Bool :=
  actor != "" && actor != q.world.publisher && actor != q.world.reviewer &&
  !(affected q).contains actor

def pathOK (q : Claim) (r : Route) : Bool :=
  independentController q r.examiner && independentController q r.appointedBy &&
  q.appointed.contains [r.examiner, r.appointedBy] &&
  r.appointedBy != r.examiner &&
  r.canCorrect && r.reachable && decide (q.petitionAt ≤ r.finish) &&
  decide (r.finish ≤ deadline q.petitionAt) &&
  q.restrictions.all (fun allowed => allowed.contains r.examiner)

def withEach (q : Claim) (test : Claimant → Bool) : Bool :=
  (affected q).all fun person =>
    match q.claimants.filter (fun c => c.person == person) with
    | [c] => test c
    | _ => false

-- A duplicated key is a defect in the evidence relation, even if both
-- records happen to agree. A missing row is a question of coverage.
def validRoster (q : Claim) : Bool :=
  let ids := q.claimants.map Claimant.person
  decide ids.Nodup && ids.all (fun key => !key.isEmpty) &&
    (affected q).all (fun key => !key.isEmpty)

def accessibleChannel (q : Claim) (c : Claimant) : Bool :=
  independentController q c.evidence.custodian &&
    inspectable q.world.publisher (deadline q.petitionAt) c.evidence

def recoverableChannel (q : Claim) (c : Claimant) : Bool :=
  independentController q c.evidence.populationOwner &&
    domainOK q.world.publisher c.evidence && readable c.evidence

def inquiry (q : Claim) : Bool :=
  withEach q (accessibleChannel q)

def recovery (q : Claim) : Bool :=
  withEach q (recoverableChannel q)

def recourse (q : Claim) : Bool :=
  withEach q fun c => c.paths.any (pathOK q)

def originalMandate (q : Claim) : Bool :=
  matchesGrant q.origin q.world.author q.world && q.world.author != q.world.publisher

def common (q : Claim) : Bool :=
  q.exceptions.isEmpty && q.populationComplete && (validRoster q && decide (q.hour ≤ q.petitionAt)) &&
    originalMandate q && !q.unresolved.contains q.effect.revision

-- The common contract compares the actual use to the human event.
-- The event retains the principal's terms even after the proposal changes.
abbrev Terms := String × List String × Bool × List String

def proposed (q : Claim) : Moral.Use String Terms :=
  ⟨⟨q.world.author, q.world.basis, q.effect.revision, q.world.subject⟩,
   q.account.question, q.effect.route, q.purpose,
   (q.effect.reader, q.effect.candidates, q.discloseIdentity, q.account.presented)⟩

def signed (q : Claim) : Moral.Decision String Terms :=
  let h := q.hearing
  let d := q.world.decision
  let use := Moral.Use.mk ⟨h.owner, d.basis, d.revision, h.subject⟩
    h.question h.route h.purpose (h.reader, h.candidates, h.identity, h.presented)
  ⟨use, d.byActor, h.event, if q.kind == Kind.urn .F_H then .F_H else
    if q.kind == Kind.urn .F_D then .F_D else .F_P,
    h.atTime, some (if d.approved then .satisfied else .falsified)⟩

-- This finite consent fixture admits one objective and tests an end
-- that would suppress the protected inquiry. Other aims require a binding.
def objective (purpose : String) : Core :=
  if purpose == "teach" then .satisfied
  else if purpose == "suppress-inquiry" then .falsified else .outOfFrame

def means (q : Claim) : Bool :=
  composition q && candid q.account && agency q.account &&
  q.requiredFacts.all q.account.presented.contains

def live (q : Claim) (t : Nat) : Bool :=
  q.revokedAt.all (fun limit => decide (t < limit))

def current (q : Claim) : Bool := live q q.hour

def binding (q : Claim) : Moral.Basis String Terms where
  objective := fun u => some (objective u.goal)
  realisation := fun _ => some (if means q then .satisfied else .falsified)
  covered := fun _ => common q
  protectedPeople := fun _ => inquiry q && recovery q && recourse q
  -- Authenticate the decision independently of whether the human said yes.
  authenticatedHuman := fun d => !d.actor.isEmpty && d.actor == q.world.reviewer &&
    d.actor != q.world.publisher && d.actor != q.world.author &&
    q.world.decision.revision == q.world.revision
  mandated := fun d t => matchesGrant q.world.decision.mandate d.actor q.world && live q t
  executionGrant := fun _ actor t =>
    actor == q.world.publisher && liveAtEffect q.world && live q t &&
    q.account.question == "publish" && permit q.world q.effect

def decisionAt (q : Claim) (t : Nat) : Option Core :=
  Moral.considered (binding q) (proposed q) t (some (signed q))

def reservedAt (q : Claim) (t : Nat) : Bool := establishes (decisionAt q t)

def reserved (q : Claim) : Bool := reservedAt q q.hour

def atEffect (q : Claim) (t : Nat) : Bool :=
  Moral.mayUse (binding q) (proposed q) q.world.publisher t (some (signed q))

def observedUse (q : Claim) : Bool :=
  Moral.mayUse (binding q) (proposed q) q.observedActor q.observedAt (some (signed q))

-- Reference eligibility and what actually happened have different clocks.
def eligible (q : Claim) : Bool := atEffect q q.hour

def grantedUse (q : Claim) : Bool :=
  !q.world.publisher.isEmpty && (binding q).executionGrant (proposed q) q.world.publisher q.hour


-- Inquiry and recovery concern the nominated evidence channel. A failed
-- check on a known channel witnesses a defect, even if a peer is missing.
-- An unsuccessful route search alone cannot refute another possible route.
def checkChannel (q : Claim) (test : Claimant → Bool) : Bool :=
  q.claimants.any fun c => (affected q).contains c.person && !test c

def inspectFailure (q : Claim) : Bool :=
  checkChannel q (accessibleChannel q)

def recoverFailure (q : Claim) : Bool :=
  checkChannel q (recoverableChannel q)

def assessment (q : Claim) (failed positive : Bool) : Option Core :=
  Reliance.judge true (validRoster q) failed positive q.pathsComplete

def appeal (q : Claim) : Option Core := assessment q false (recourse q)

def violated (q : Claim) : Bool :=
  !originalMandate q || !q.exceptions.isEmpty || !composition q || !current q ||
  !reserved q || !means q || !grantedUse q || objective q.purpose == .falsified ||
  inspectFailure q || recoverFailure q ||
  (q.pathsComplete && (!inquiry q || !recovery q || !recourse q))

def support (q : Claim) : Option Core :=
  if validRoster q && decide (q.hour ≤ q.petitionAt) &&
     objective q.purpose == .outOfFrame && !violated q then some .outOfFrame
  else Reliance.judge true (validRoster q && decide (q.hour ≤ q.petitionAt))
    (violated q) (eligible q) false

theorem noPrediction (q : Claim) (proposal : q.kind = Kind.urn .F_P) :
    eligible q = false := by
  apply Moral.no_substitute
  left
  simp [signed, proposal, Kind.urn]

theorem requiresChecks (q : Claim) (ok : eligible q = true) :
    common q = true ∧ means q = true ∧ inquiry q = true ∧ recovery q = true ∧
    recourse q = true ∧ reserved q = true ∧ grantedUse q = true := by
  unfold eligible atEffect Moral.mayUse at ok
  simp only [Reliance.permissible, Bool.and_eq_true] at ok
  refine ⟨ok.1.1.1.2, ?_, ?_, ?_, ?_, ok.1.2, by simpa only [grantedUse, Bool.and_eq_true] using ok.2⟩
  · have h : establishes (some (if means q then .satisfied else .falsified)) = true := ok.1.1.1.1.2
    cases c : means q <;> simp [c, establishes] at h ⊢
  all_goals
    have h : (inquiry q && recovery q && recourse q) = true := ok.1.1.2
    simp only [Bool.and_eq_true] at h
    first | exact h.1.1 | exact h.1.2 | exact h.2

theorem mustAdjudicate (q : Claim) (ok : eligible q = true) :
    q.kind = Kind.urn .F_H ∧ q.account.question = "publish" ∧
    signoff q.world = true ∧ liveAtEffect q.world = true := by
  have h := (requiresChecks q ok).2.2.2.2.2.2
  simp only [grantedUse, binding, Bool.and_eq_true] at h
  refine ⟨?_, eq_of_beq h.2.1.2, (authority _ _ h.2.2).2⟩
  by_cases bad : q.kind = Kind.urn .F_H
  · exact bad
  have blocked : eligible q = false := by
    apply Moral.no_substitute
    left
    simp [signed, bad]
    split <;> simp
  simp [ok] at blocked

theorem positiveUse (q : Claim) (t : Nat) (ok : atEffect q t = true) :
    objective q.purpose = .satisfied ∧ means q = true ∧
    reservedAt q t = true ∧ live q t = true := by
  have h := Moral.needs_both (binding q) (proposed q) q.world.publisher t (some (signed q)) ok
  refine ⟨Option.some.inj h.1, ?_, ?_, ?_⟩
  · have k : (some (if means q then Core.satisfied else .falsified)) = some .satisfied := h.2.1
    cases c : means q <;> simp [c] at k ⊢
  · simp [reservedAt, decisionAt, establishes, h.2.2.1]
  · have k := h.2.2.2
    simp only [binding, Bool.and_eq_true] at k
    exact k.1.1.2

theorem observedExecutor (q : Claim) (ok : observedUse q = true) :
    q.observedActor = q.world.publisher := by
  have h := (Moral.needs_both (binding q) (proposed q) q.observedActor
    q.observedAt (some (signed q)) ok).2.2.2
  simp only [binding, Bool.and_eq_true] at h
  exact eq_of_beq h.1.1.1.1

theorem refusal (q : Claim) (no : q.world.decision.approved = false) (t : Nat) :
    reservedAt q t = false := by
  simp only [reservedAt, decisionAt, Moral.considered, Option.bind_some]
  split <;> simp [signed, no, establishes]

theorem beforeApproval (q : Claim) (t : Nat) (early : t < q.hearing.atTime) :
    atEffect q t = false := by
  simp [atEffect, Moral.mayUse, Moral.considered, Moral.adjudicated, signed,
    Reliance.reserved, Nat.not_le.mpr early, establishes, Reliance.permissible]


theorem independentApproval (q : Claim) (ok : eligible q = true) :
    q.world.decision.byActor = q.world.reviewer ∧
    q.world.reviewer ≠ q.world.publisher := by
  have h := independent _ (mustAdjudicate q ok).2.2.1
  exact ⟨h.1, h.2.2.1⟩

theorem expires (q : Claim) (t : Nat) (rev : q.revokedAt = some t)
    (past : t ≤ q.hour) : eligible q = false := by
  cases h : eligible q with
  | false => rfl
  | true =>
    have k := (positiveUse q q.hour h).2.2.2
    simp [live, rev, Nat.not_lt.mpr past] at k

theorem noUnion (q : Claim) (combined : q.discloseIdentity = true)
    (absent : q.jointRule = false) : eligible q = false := by
  cases h : eligible q with
  | false => rfl
  | true =>
    have k := (requiresChecks q h).2.1
    simp [means, composition, combined, absent] at k

theorem jointGrants (q : Claim) (combined : q.discloseIdentity = true)
    (ok : eligible q = true) :
    (∃ g ∈ q.assents, matchesGrant g "text" q.world = true) ∧
    (∃ g ∈ q.assents, matchesGrant g "identity" q.world = true) := by
  have conditions := (requiresChecks q ok).2.1
  simp only [means, Bool.and_eq_true] at conditions
  have h : composition q = true := conditions.1.1.1
  simp only [composition, combined, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
  exact ⟨List.any_eq_true.mp h.1.2, List.any_eq_true.mp h.2⟩

theorem disclosure (q : Claim) (ok : eligible q = true) :
    ∀ fact ∈ q.account.contrary, fact ∈ q.account.presented := by
  have conditions := (requiresChecks q ok).2.1
  simp only [means, Bool.and_eq_true] at conditions
  have h : candid q.account = true := conditions.1.1.2
  simp [candid] at h
  exact h.1

theorem capacities (q : Claim) (ok : eligible q = true) :
    q.account.informed = true ∧ q.account.alternative = true ∧
    q.account.withdrawal = true := by
  have conditions := (requiresChecks q ok).2.1
  simp only [means, Bool.and_eq_true] at conditions
  have h : agency q.account = true := conditions.1.2
  simpa [agency, and_assoc] using h

theorem personIncluded (q : Claim) (person : String) (hit : person ∈ q.impacts) :
    person ∈ affected q := by
  simp [affected, hit]

theorem survivingPath (q : Claim) (ok : eligible q = true)
    (person : String) (hit : person ∈ affected q) :
    ∃ c ∈ q.claimants, c.person = person ∧ ∃ r ∈ c.paths, pathOK q r = true := by
  have h := (requiresChecks q ok).2.2.2.2.1
  have a := List.all_eq_true.mp h person hit
  split at a
  next c he =>
    have mem : c ∈ q.claimants.filter (fun x => x.person == person) := by simp [he]
    obtain ⟨hm, hp⟩ := List.mem_filter.mp mem
    exact ⟨c, hm, eq_of_beq hp, List.any_eq_true.mp a⟩
  next => contradiction

theorem effectivePath (q : Claim) (r : Route) (ok : pathOK q r = true) :
    r.canCorrect = true ∧ r.reachable = true ∧ r.finish ≤ deadline q.petitionAt ∧
    ∀ localRule ∈ q.restrictions, r.examiner ∈ localRule := by
  simp [pathOK] at ok
  exact ⟨ok.1.1.1.1.2, ok.1.1.1.2, ok.1.2, ok.2⟩

theorem protectionRequired (q : Claim) (ok : eligible q = true) :
    common q = true ∧ inquiry q = true ∧ recovery q = true := by
  have h := requiresChecks q ok
  exact ⟨h.1, h.2.2.1, h.2.2.2.1⟩

theorem noLocalExemption (q : Claim) (ok : eligible q = true) :
    q.exceptions = [] ∧ q.populationComplete = true := by
  have h := (protectionRequired q ok).1
  simp only [common, Bool.and_eq_true] at h
  simpa using h.1.1.1

theorem originRequired (q : Claim) (ok : eligible q = true) :
    matchesGrant q.origin q.world.author q.world = true ∧
    q.effect.revision ∉ q.unresolved := by
  have h := (protectionRequired q ok).1
  simp [common, originalMandate] at h
  exact ⟨h.1.2.1, h.2⟩

theorem consentInsufficient (q : Claim) (closed : recourse q = false) :
    eligible q = false := by
  cases h : eligible q with
  | false => rfl
  | true => exact False.elim (by simpa [closed] using (requiresChecks q h).2.2.2.2.1)

theorem withheldReader (c : Channel) (absent : c.reader = none) :
    readable c = false := by simp [readable, absent]

theorem reviewerCannotKeepRecord (q : Claim) (c : Claimant)
    (held : c.evidence.custodian = q.world.reviewer) :
    accessibleChannel q c = false := by
  simp [accessibleChannel, independentController, held]

theorem reviewerCannotSelectHistories (q : Claim) (c : Claimant)
    (held : c.evidence.populationOwner = q.world.reviewer) :
    recoverableChannel q c = false := by
  simp [recoverableChannel, independentController, held]

theorem custody (c : Channel) (p : String) (t : Nat) (ok : inspectable p t c = true) :
    c.custodian ≠ p ∧ c.inspected = true ∧ t ≤ c.accessibleUntil := by
  simp [inspectable] at ok
  exact ⟨ok.1.1.1, ok.1.2, ok.2⟩

theorem capturedRecord (c : Channel) (p : String) (t : Nat)
    (same : c.custodian = p) : inspectable p t c = false := by
  simp [inspectable, same]

theorem fixedHistory (c : Channel) (p : String) (only : c.events = [false]) :
    domainOK p c = false := by simp [domainOK, only]

theorem fixedReader (c : Channel) (ok : readable c = true) :
    ∃ key, c.reader = some key ∧ c.recorded = true ∧
      ∀ event ∈ c.events, ∀ polarity ∈ c.polarities,
        ((event ^^ polarity) ^^ key) = event := by
  cases h : c.reader with
  | none => simp [readable, h] at ok
  | some k =>
    refine ⟨k, rfl, ?_⟩
    simpa [readable, h] using ok

theorem challengeSurvives (q : Claim) (ok : eligible q = true) :
    ∀ x ∈ affected q, ∃ c ∈ q.claimants, c.person = x ∧
      ∃ r ∈ c.paths, ∀ rule ∈ q.restrictions, r.examiner ∈ rule := by
  intro x hit
  obtain ⟨c, mem, who, r, uses, good⟩ := survivingPath q ok x hit
  exact ⟨c, mem, who, r, uses, (effectivePath q r good).2.2.2⟩

theorem invalidRoster (q : Claim) (bad : validRoster q = false) :
    support q = some .invalidBasis ∧ appeal q = some .invalidBasis := by
  simp [support, appeal, assessment, Reliance.judge, bad]

theorem incompleteEvidence (q : Claim) (valid : validRoster q = true)
    (ordered : q.hour ≤ q.petitionAt) (unknown : eligible q = false)
    (framed : objective q.purpose = .satisfied) (openCase : violated q = false) : support q = some .indeterminate := by
  simp [support, Reliance.judge, valid, ordered, unknown, framed, openCase]

theorem missingPath (q : Claim) (valid : validRoster q = true)
    (partialSearch : q.pathsComplete = false) (empty : recourse q = false) :
    appeal q = some .indeterminate := by
  simp [appeal, assessment, valid, partialSearch, empty, Reliance.judge]

theorem knownBreach (q : Claim) (valid : validRoster q = true)
    (ordered : q.hour ≤ q.petitionAt) (breach : violated q = true) :
    support q = some .falsified := by
  simp [support, Reliance.judge, valid, ordered, breach]

-- An observed publication must have the originating mandate, every
-- required contribution, a human decision and the execution grant.
-- A missing inquiry path alone supplies no evidence of publication.
def noticeOwed (q : Claim) : Bool :=
  !composition q || !originalMandate q ||
  !reservedAt q q.observedAt ||
  q.observedActor.isEmpty ||
  !(binding q).executionGrant (proposed q) q.observedActor q.observedAt

theorem owesForMissingContribution (q : Claim) (missing : composition q = false) :
    noticeOwed q = true := by
  simp [noticeOwed, missing]

theorem owesForMissingOrigin (q : Claim) (missing : originalMandate q = false) :
    noticeOwed q = true := by
  simp [noticeOwed, missing]

theorem accruesWithoutGrant (q : Claim)
    (absent : (binding q).executionGrant (proposed q) q.observedActor q.observedAt = false) :
    noticeOwed q = true := by
  simp [noticeOwed, absent]

theorem accruesBeforeApproval (q : Claim) (early : q.observedAt < q.hearing.atTime) :
    noticeOwed q = true := by
  simp [noticeOwed, reservedAt, decisionAt, Moral.considered, Moral.adjudicated, signed,
    Reliance.reserved, Nat.not_le.mpr early, establishes]

theorem accruesAfterWithdrawal (q : Claim) (t : Nat) (rev : q.revokedAt = some t)
    (past : t ≤ q.observedAt) : noticeOwed q = true := by
  simp [noticeOwed, binding, live, rev, Nat.not_lt.mpr past]

-- This binding has one final receipt per mailbox and event. The mailbox
-- is observed separately from the addressee written into the message.
structure Receipt where
  inbox : String
  sender : String
  event : String
  person : String
  revision : String
  basis : String
  obligor : String
  trigger : Nat
  delivered : Nat
  deriving FromJson

structure ReceiptWindow where
  exposure : Nat
  inspected : List String
  asOf : Nat
  complete : Bool
  deriving FromJson

def dutyFor (q : Claim) (person : String) (exposure : Bool) : Reliance.Duty :=
  let atTime := if exposure then q.observedAt else q.petitionAt
  ⟨person, if exposure then "exposure" else "petition",
    if exposure then q.world.publisher else "tribunal",
    q.world.basis, atTime, deadline atTime⟩

def readReceipt (r : Receipt) : Reliance.Delivery :=
  ⟨⟨r.person, r.event, r.obligor, r.basis, r.trigger, deadline r.trigger⟩, r.delivered⟩

def matchesDuty (d : Reliance.Duty) (revision : String) (r : Receipt) : Bool :=
  r.inbox == d.person && r.sender == d.obligor && r.revision == revision && decide ((readReceipt r).duty = d)

def invalidReceipt : NoticeJudgment := ⟨"invalid_basis", "invalid_basis"⟩

-- Only an observed message from the responsible channel enters the slot.
-- A foreign writer cannot veto the publisher's evidence by sending a copy.
def inSlot (d : Reliance.Duty) (r : Receipt) : Bool :=
  r.inbox == d.person && r.event == d.event && r.sender == d.obligor

def belongs (q : Claim) (r : Receipt) : Bool :=
  (affected q).contains r.inbox && (inSlot (dutyFor q r.inbox false) r ||
    (noticeOwed q && inSlot (dutyFor q r.inbox true) r))

def performance (d : Reliance.Duty) (revision : String) (n : ReceiptWindow)
    (receipts : List Receipt) : NoticeJudgment :=
  let clock : Notice := ⟨d.trigger, n.asOf, none, n.complete && n.inspected.contains d.person, none, none⟩
  match receipts.filter (inSlot d) with
  | [] => notice clock
  | [r] => if n.inspected.contains d.person && matchesDuty d revision r
           then notice { clock with delivered := some (readReceipt r).observed }
           else invalidReceipt
  | _ => invalidReceipt

def service (q : Claim) (person : String) (exposure : Bool)
    (n : ReceiptWindow) (receipts : List Receipt) : NoticeJudgment :=
  if !exposure && n.exposure != q.petitionAt then invalidReceipt
  else performance (dutyFor q person exposure) q.effect.revision n receipts

theorem scopeRequired (d : Reliance.Duty) (revision : String) (r : Receipt)
    (ok : matchesDuty d revision r = true) :
    r.inbox = d.person ∧ r.sender = d.obligor ∧ r.revision = revision ∧ (readReceipt r).duty = d := by
  simpa [matchesDuty, and_assoc] using ok

theorem receiptDischarges (d : Reliance.Duty) (revision : String) (r : Receipt)
    (ok : matchesDuty d revision r = true)
    (after : d.trigger ≤ r.delivered) (before : r.delivered ≤ d.due) :
    Reliance.discharged d [readReceipt r] :=
  ⟨readReceipt r, List.mem_singleton.mpr rfl, (scopeRequired d revision r ok).2.2.2, after, before⟩

theorem noSubstitution (q : Claim) (person : String) (exposure : Bool) (r : Receipt)
    (wrong : r.person ≠ person) :
    matchesDuty (dutyFor q person exposure) q.effect.revision r = false := by
  cases h : matchesDuty (dutyFor q person exposure) q.effect.revision r with
  | false => rfl
  | true =>
    exact False.elim (wrong (congrArg Reliance.Duty.person (scopeRequired _ _ _ h).2.2.2))

theorem originalDeadline (q : Claim) (person : String) :
    (dutyFor q person true).due = deadline q.observedAt ∧
    (dutyFor q person false).due = deadline q.petitionAt := ⟨rfl, rfl⟩

theorem unauthorisedSender (d : Reliance.Duty) (r : Receipt)
    (wrong : r.sender ≠ d.obligor) : inSlot d r = false := by
  simp [inSlot, wrong]

theorem timelyOnly (n : Notice) (ok : (notice n).state = "delivered") :
    ∃ t, n.delivered = some t ∧ n.exposure ≤ t ∧ t ≤ deadline n.exposure := by
  unfold notice at ok
  split at ok
  · contradiction
  next clocks =>
    split at ok
    next h =>
      cases e : n.delivered with
      | none => simp [e] at h
      | some t =>
        simp [e, due] at clocks h
        exact ⟨t, rfl, clocks.2.1, of_decide_eq_true h⟩
    next =>
      split at ok
      · contradiction
      · split at ok <;> contradiction

theorem reportedDelivery (q : Claim) (p : String) (exposure : Bool)
    (window : ReceiptWindow) (receipts : List Receipt)
    (ok : (service q p exposure window receipts).state = "delivered") :
    p ∈ window.inspected ∧ ∃ r ∈ receipts, r.inbox = p ∧ r.sender = (dutyFor q p exposure).obligor ∧ r.revision = q.effect.revision ∧
      Reliance.discharged (dutyFor q p exposure) [readReceipt r] := by
  unfold service at ok
  split at ok
  · contradiction
  unfold performance at ok
  dsimp only at ok
  split at ok
  · obtain ⟨_, impossible, _⟩ := timelyOnly _ ok
    contradiction
  next r singleton =>
    split at ok
    next h =>
      simp only [Bool.and_eq_true] at h
      obtain ⟨inspected, accepted⟩ := h
      obtain ⟨_, eq, after, before⟩ := timelyOnly _ ok
      cases eq
      have mem : r ∈ receipts.filter (inSlot (dutyFor q p exposure)) := by simp [singleton]
      have exactMail := scopeRequired _ _ _ accepted
      exact ⟨List.contains_iff_mem.mp inspected, r, (List.mem_filter.mp mem).1, exactMail.1, exactMail.2.1, exactMail.2.2.1,
        receiptDischarges _ _ _ accepted after (by cases exposure <;> exact before)⟩
    · contradiction
  · contradiction

end STDO.Constitution
