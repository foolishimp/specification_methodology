import STDO.Computational

/- Builder's finite decisions and effect contracts. The host supplies observations,
   byte identities, effects and evidence of correspondence. No host is invoked. -/
namespace STDO.Builder.Computation

variable {α β σ ε : Type}

/-- One traversal for C3, C8 and H2. A stop bypasses both the suffix and finish. -/
def walk (xs : List α) (start : σ) (step : σ → α → Except β σ) (finish : σ → β) : β :=
  match xs.foldlM step start with
  | .ok final => finish final
  | .error answer => answer

theorem stop_first (x : α) (xs : List α) (s : σ) (f : σ → α → Except β σ)
    (finish : σ → β) (value : β) (stop : f s x = .error value) :
    walk (x :: xs) s f finish = value := by
  unfold walk
  rw [List.foldlM_cons, stop]
  rfl

/-- C1. The address space and the observed byte readback belong to the host. -/
structure Addressing (Content Key : Type) where
  address : Content → Key
  read : Key → Option Content

def Addressing.verified (a : Addressing α β) (content : α) : Prop :=
  a.read (a.address content) = some content

/-- C2. Each input lists the entries of a map in iteration order. -/
structure Difference where
  added : List String
  removed : List String
  changed : List String
  deriving Repr, DecidableEq

def difference (before after : List (String × String)) : Difference :=
  let absent (x y : List (String × String)) :=
    x.filterMap fun p => if (y.lookup p.1).isNone then some p.1 else none
  ⟨absent after before, absent before after, before.filterMap fun (k,v) =>
    if (after.lookup k).any (· != v) then some k else none⟩

/-- C3. A check which could not run dominates a negative result. -/
inductive Tri where
  | yes | no | cannot
  deriving Repr, DecidableEq

def all (xs : List Tri) : Tri :=
  walk xs Tri.yes (fun s x => match x with
    | .yes => .ok s
    | .no => .ok .no
    | .cannot => .error .cannot) id

theorem cannot_stops (xs : List Tri) : all (.cannot :: xs) = .cannot := rfl

/-- C4. A typed key preserves component boundaries without string concatenation. -/
def keep (cache : List String → Option α) (key : List String) (v : α) :
    List String → Option α := fun k => if k = key then some v else cache k

theorem lookup_after_keep (c : List String → Option α) (k : List String) (v : α) :
    keep c k v k = some v := by simp [keep]

/-- C5. Sequences alone flatten their immediate children. A wrapper is a boundary. -/
inductive Term (α : Type) where
  | inert
  | sequence (items : List (Term α))
  | node (label : α) (items : List (Term α))
  deriving Repr

def Term.fold (step : Term α → List β → β) (t : Term α) : β :=
  match t with
  | .inert => step t []
  | .sequence xs | .node _ xs => step t (xs.map (Term.fold step))

def Term.normal (t : Term α) : Term α :=
  t.fold fun current inner =>
    match current with
    | .inert => .inert
    | .node label _ => .node label inner
    | .sequence _ => .sequence (inner.flatMap fun
        | .inert => []
        | .sequence ys => ys
        | x => [x])

/-- C6. A missing definition or a repeated name fails resolution.
    There is room for at most one visit per distinct key. -/
def definitionOf (defs : List (String × Sum String α)) (name : String) : Option α :=
  let rec go : Nat → String → Option α
    | 0, _ => none
    | n+1, key => match defs.lookup key with
      | some (.inr v) => some v
      | some (.inl k) => go n k
      | none => none
  go defs.length name

/-- C7. Item identity is the caller's distinct key. Self-production does not block. -/
structure Dependencies (α : Type) where
  needs : α → List String
  produces : α → List String

def ordered [DecidableEq α] (deps : Dependencies α) (items : List α) : List α × List α :=
  let rec go : Nat → List α → List α × List α
    | 0, xs => ([], xs)
    | n+1, xs =>
      let readyItem := xs.find? fun x => (deps.needs x).all fun key =>
        xs.all fun y => x == y || !(deps.produces y).contains key
      match readyItem with
      | none => ([], xs)
      | some item =>
        let (rest, left) := go n (xs.filter (· != item))
        (item :: rest, left)
  go items.length items

/-- C8. The fallback is consulted only on exhaustion. -/
structure Rule (Input Result : Type) where
  holds : Input → Bool
  gives : Input → Result

def firstMatch (rules : List (Rule α β)) (input : α) (fallback : α → β) : β :=
  walk rules input (fun s r => if r.holds s then .error (r.gives s) else .ok s) fallback

/-- C9. Natural counts and measures, with an optional initial measure. -/
def goesOn (previous : Option Nat) (now used bound : Nat) : Bool :=
  decide (used < bound) && previous.all (now < ·)

/-- C10. Prefix preservation is a property of two snapshots. A host must
    establish atomicity independently. Reuse List.foldl for the reader. -/
def appended (before after : List α) (entry : α) : Prop := after = before ++ [entry]

theorem fold_after_append (before after : List α) (entry : α) (h : appended before after entry)
    (read : σ → α → σ) (s : σ) :
    after.foldl read s = read (before.foldl read s) entry := by
  unfold appended at h
  simp [h]

/-- C11. A process instance includes its birth identity, not just its number. -/
structure Process where
  pid : Nat
  birth : String
  deriving DecidableEq, Repr

def exclusive (holders : List Process) : Prop := holders.length ≤ 1

/-- C12. The caller reports completed or timed-out work and any remaining children. -/
structure Supervision where
  deadline : Nat
  observed : Nat
  timedOut : Bool
  liveChildren : List Process

def Supervision.settled (s : Supervision) : Bool :=
  s.liveChildren.isEmpty && (if s.timedOut then s.deadline ≤ s.observed else s.observed ≤ s.deadline)

/-- C13. Affected paths on both sides are candidates for review. This never
    resolves a merge or chooses the correct side. -/
def Difference.paths (d : Difference) := d.removed ++ d.changed ++ d.added

def overlap (left right : Difference) := left.paths.filter right.paths.contains

/-- C14. An implementation supplies a checked round trip, including failure on decode. -/
structure Codec (Value Wire : Type) where
  write : Value → Wire
  read : Wire → Option Value
  roundTrip : ∀ x, read (write x) = some x

theorem Codec.injective (c : Codec α β) : Function.Injective c.write := by
  intro x y eq
  exact Option.some.inj (by rw [← c.roundTrip x, ← c.roundTrip y, eq])

/-- C15. Model the post-state and whether a new entry was created. -/
def createIfAbsent (prior : Option α) (x : α) : Option α × Bool :=
  match prior with
  | none => (some x, true)
  | some old => (some old, false)

theorem no_overwrite (x y : α) : createIfAbsent (some x) y = (some x, false) := rfl

/-- C16. Explicit time observations from one ordered clock. -/
structure Reading where
  clock : String
  tick : Nat
  deriving DecidableEq, Repr

def elapsed (a b : Reading) : Option Nat :=
  if a.clock = b.clock ∧ a.tick ≤ b.tick then some (b.tick - a.tick) else none

/-- C17. K5 uses monadic sequencing, K6 bind. An error bypasses the continuation. -/
def sequence (first : Except ε α) (next : Unit → Except ε β) := first >>= fun _ => next ()

def branch (read : Except ε α) (next : α → Except ε β) := read >>= next

/-- K7. One body call precedes the first continuation
    check, even with a zero bound. On stopping, use leave on the latest state. -/
def repeatBounded (rounds : Nat) (body : σ → Except ε (Sum σ α))
    (measure : Option (σ → Nat)) (reached : σ → Bool) (leave : σ → α)
    (state : σ) : Except ε α :=
  let rec go : Nat → σ → Except ε α
    | 0, s => .ok (leave s)
    | n+1, s => do
      match ← body s with
      | .inr result => return result
      | .inl next =>
        if goesOn (measure.map (· s)) ((measure.map (· next)).getD 0) 1 (n+1) && !reached next
        then go n next else return leave next
  go (max 1 rounds) state

/-- K8. The observed conflict is distinct from a failure in the body. The host
    must demonstrate that its observation and protected action are atomic. -/
def held (owner : Option Process) (body : Unit → Except ε α) : Except ε (Sum Process α) :=
  match owner with
  | some p => .ok (.inl p)
  | none => Sum.inr <$> body ()

theorem held_blocks (owner : Process) (body : Unit → Except ε α) :
    held (some owner) body = .ok (.inl owner) := rfl


/-- H1. Compare relative paths at a component boundary. This does not inspect links. -/
def covers (place path : String) := path == place || path.startsWith (place ++ "/")

/-- H2. ECMAScript orders UTF-16 code units. Encoding Unicode scalars explicitly
    also preserves the order between astral characters and the high BMP. -/
def utf16 (s : String) : List Nat := s.toList.flatMap fun c =>
  let n := c.toNat
  if n < 65536 then [n] else
    [55296 + (n - 65536) / 1024, 56320 + (n - 65536) % 1024]

def firstByName (xs : List α) (key : α → String) : Option α :=
  walk xs (none : Option α) (fun s x =>
    if s.all (fun y => decide (utf16 (key x) < utf16 (key y))) then .ok (some x) else .ok s) id

theorem first_tie (a b : α) (key : α → String) (h : key a = key b) :
    firstByName [a,b] key = some a := by
  simp [firstByName, walk, List.foldlM_cons, h, Option.all, bind, Except.bind]
  have hne : ¬ utf16 (key b) < utf16 (key b) := List.lt_irrefl _
  simp only [hne, ↓reduceIte]
  rfl

/-- H3. ECMAScript WhiteSpace and LineTerminator over Unicode scalar input. -/
def white (c : Char) : Bool :=
  let n := c.toNat
  (9 ≤ n && n ≤ 13) || (8192 ≤ n && n ≤ 8202) ||
    [32,160,5760,8232,8233,8239,8287,12288,65279].contains n

def holdsWhiteSpace (name : String) := name.toList.any white

/-- H4. A supplied matcher owns syntax and matching. Preserve its order, repeats
    and invalid pattern outcome. -/
def namesIn (compile : String → Option (String → List String)) (form text : String) :=
  (compile form).map (· text)

/-- H5. Parsed fields keep all occurrences. The final binding wins on lookup. -/
def valuesOf (fields : List (String × String)) (key : String) :=
  fields.filterMap fun p => if p.1 == key then some p.2 else none

def field (fields : List (String × String)) (key : String) := (valuesOf fields key).getLast?

/-- H6. Substitution operates on arguments, never shell text. -/
def withPath (args : List String) (path : String) :=
  if args.any (·.contains "{brief}") then args.map (·.replace "{brief}" path) else args ++ [path]

end STDO.Builder.Computation
