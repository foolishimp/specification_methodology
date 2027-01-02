import Selection
import Window
import Lean.Data.Json

/- Local application model mv.canvas.12. The adapter supplies a device reading,
   an observed subject and current access. No authority comes from a view. -/
namespace Multiverse.Controls
open Lean

def revision := "mv.canvas.12"
def model (id : String) : STDO.Ref String := ⟨"Multiverse", "World Canvas", revision, id⟩

namespace Navigation

inductive Mode where | auto | mouse | trackpad
inductive Signal where | fine | detent | lateral | pinch | shiftWheel
inductive Intent where | pan | zoom | pinch
  deriving DecidableEq

-- A Shift roll deliberately zooms even if the device swaps the axes.
def interpret : Mode → Signal → Intent
  | _, .pinch => .pinch
  | _, .shiftWheel => .zoom
  | _, .lateral => .pan
  | .mouse, _ => .zoom
  | .trackpad, _ => .pan
  | .auto, .detent => .zoom
  | .auto, .fine => .pan

theorem preferenceMatters :
    interpret .mouse .fine ≠ interpret .trackpad .fine := by decide
theorem pinchIndependent (m : Mode) : interpret m .pinch = .pinch := by cases m <;> rfl

-- A WebKit gesture owns its wheel echoes until it ends. A trackpad
-- reporting only control-wheel must still be able to zoom.
def allowWheel (native : Bool) : Bool := !native
theorem singlePinch : allowWheel true = false ∧ allowWheel false = true := by decide

inductive Detail where | automatic | overview | maximum | minimal
def reveal (detail : Detail) (mix : Nat) :=
  match detail with
  | .automatic => min mix 100
  | .overview | .minimal => 0
  | .maximum => 100

theorem regional (mix : Nat) : reveal .overview mix = 0 ∧ reveal .maximum mix = 100 :=
  ⟨rfl, rfl⟩

-- A child inherits the rule, never its parent's forced opening.
def expose (mode : Detail) (mix : Nat) (route : Bool) :=
  if route then 100 else reveal mode mix

theorem routeOnly (mix : Nat) :
    expose .minimal mix true = 100 ∧ expose .minimal mix false = 0 := ⟨rfl,rfl⟩

structure Areas where
  base : Detail := .automatic
  rules : String → Option Detail := fun _ => none

def choose (a : Areas) (id : String) (d : Option Detail) :=
  {a with rules := fun k => if k = id then d else a.rules k}

def focus (id : String) := choose {base := .minimal} id (some .maximum)

theorem oneBranch (id other : String) (ne : other ≠ id) :
    (focus id).rules id = some .maximum ∧ (focus id).rules other = none ∧
    (focus id).base = .minimal := by simp [focus, choose, ne]

theorem anotherBranch (a : Areas) (id other : String) (d : Option Detail) (ne : other ≠ id) :
    (choose a id d).rules other = a.rules other := by simp [choose, ne]

-- One axis in world coordinates. Use the same anchor on both axes and
-- the actual bounded scale. Moving the centroid also permits two-finger pan.
structure Camera where
  centre : Rat
  scale : Rat
  deriving DecidableEq

def atPoint (c : Camera) (p : Rat) := c.centre + p / c.scale
def move (c : Camera) (p q z : Rat) : Camera := ⟨atPoint c p - q / z, z⟩

theorem anchored (c : Camera) (p q z : Rat) :
    atPoint (move c p q z) q = atPoint c p := by
  unfold move atPoint
  dsimp
  grind

theorem reverse (c : Camera) (p q z : Rat) :
    move (move c p q z) q p c.scale = c := by
  change Camera.mk (atPoint (move c p q z) q - p / c.scale) c.scale = c
  rw [anchored]
  cases c
  simp [atPoint]
  grind

-- A saved view measures zoom relative to the pane. A divider changes
-- the aperture but leaves the logical scale and centre alone.
def render (c : Camera) (aperture : Rat) : Camera :=
  {c with scale := c.scale * aperture}

theorem resizeRelative (c : Camera) (a b : Rat) :
    (render c a).centre = (render c b).centre ∧
    (render c a).scale * b = (render c b).scale * a := by
  unfold render
  dsimp
  grind

def referenceWidth := 860

-- Percentages in the current placement's frame. The atlas eases the
-- transition around entry. Fitting leaves room for a further spread.
def overviewPercent := 125
def enterPercent := 150
def fitPercent := 210
def leafPercent := 350
-- A viewer can vary the two entry thresholds independently. Both
-- transitions must start before entry and complete by the fitted view.
def ordered (start enter child fit leaf : Nat) : Bool :=
  decide (start < min enter child ∧ max enter child ≤ fit ∧ fit ≤ leaf)

theorem defaultsReachable :
    ordered overviewPercent enterPercent enterPercent fitPercent leafPercent = true := by decide

inductive Scope where | canvas | pointer

def switchTarget : Scope → Scope
  | .canvas => .pointer
  | .pointer => .canvas

theorem switchBack (s : Scope) : switchTarget (switchTarget s) = s := by cases s <;> rfl

-- Only an unconsumed Shift tap commits the previewed target.
def releaseShift (s : Scope) (used : Bool) := if used then s else switchTarget s
theorem shiftGesture (s : Scope) (m : Mode) :
    releaseShift s true = s ∧ interpret m .shiftWheel = .zoom := by cases m <;> exact ⟨rfl,rfl⟩

inductive ZoomTarget where | canvas | occurrence (id : String) | none
  deriving DecidableEq
def target (localOnly : Bool) (hit : Option String) : ZoomTarget :=
  if localOnly then hit.elim .none .occurrence else .canvas
theorem noCameraFallback (hit : Option String) : target true hit ≠ .canvas := by
  cases hit <;> simp [target, Option.elim]

def magnification (before : String → Rat) (which : ZoomTarget) (z : Rat) (id : String) :=
  if which = .occurrence id then z else before id
theorem otherOccurrence (before : String → Rat) (a b : String) (z : Rat) (h : a ≠ b) :
    magnification before (target true (some a)) z b = before b := by
  simp [magnification, target, Option.elim, h]

-- Freeze a parent at entry and give only the unused ratio to its child.
def freezeParent := false
def splitZoom (requested boundary : Rat) : Rat × Rat :=
  if requested ≤ boundary then (requested, 1) else (boundary, requested / boundary)

theorem parentFixed (z b : Rat) (crossed : b < z) : (splitZoom z b).1 = b := by
  unfold splitZoom
  split <;> grind

theorem ratioPreserved (z b : Rat) (valid : 0 < b) :
    (splitZoom z b).2 * (splitZoom z b).1 = z := by
  unfold splitZoom
  split
  · simp
  · exact Rat.div_mul_cancel (by grind)

-- Lower bound, shipped setting and upper bound for each personal dial.
def dials := Json.mkObj [
  ("start", toJson [50, overviewPercent, 250]), ("enter", toJson [75, enterPercent, 300]),
  ("through", toJson [75, enterPercent, 300]), ("fit", toJson [100, fitPercent, 400]),
  ("leaf", toJson [150, leafPercent, 800]), ("minimum", toJson [5, 25, 750]),
  ("depth", toJson [0, 0, 8]), ("margin", toJson [0, 4, 48]),
  ("pinch", toJson [10, 100, 300]), ("wheel", toJson [10, 100, 300]),
  ("pan", toJson [10, 100, 300]), ("step", toJson [5, 25, 100]),
  ("duration", toJson [0, 160, 600])]

theorem stepEnters :
    overviewPercent < enterPercent ∧ enterPercent * 100 ≤ overviewPercent * 125 ∧
    enterPercent < fitPercent ∧ fitPercent < leafPercent := by decide

-- The host computes the greatest usable scale among nearby placements.
-- A spread cannot force a retreat, even after a resize or a saved view.
def spread (current requested nearby : Rat) := min requested (max current nearby)
theorem boundedSpread (a z limit : Rat) (h : a ≤ z) :
    a ≤ spread a z limit ∧ spread a z limit ≤ max a limit := by
  unfold spread
  grind

def handoverPercent := 50
def takesInput (portion : Rat) : Bool := decide ((handoverPercent : Rat)/100 ≤ portion)
theorem oneTarget (portion : Rat) :
    takesInput portion = true ↔ ¬ portion < 1/2 := by
  simp [takesInput, handoverPercent]
  grind

end Navigation

namespace Workspace

-- Identifiers are locations in the private layout. A is the editable
-- workspace. New readings can only consume a current disclosure.
def slots := ["A", "B", "C", "D"]
def next (used : List String) := slots.find? (fun id => !(used.contains id))
def offer (used : List String) (granted : Bool) (issued current : Nat) :=
  (Editor.disclose granted issued current (next used)).join

theorem staleRefused (used : List String) (g : Bool) (a b : Nat) (h : a ≠ b) :
    offer used g a b = none := by simp [offer, Editor.stale g a b _ h]

theorem noFifth (g : Bool) (a b : Nat) : offer slots g a b = none := by
  simp [offer, Editor.disclose, next, slots]
  split <;> rfl

theorem fresh (used : List String) (i : String) (h : next used = some i) :
    i ∈ slots ∧ i ∉ used := by
  unfold next at h
  exact ⟨List.mem_of_find?_eq_some h, by simpa using List.find?_some h⟩

-- The ratio is in basis points of the parent space after the grip.
def lower := 1800
def upper := 8200
def middle := 5000
def increment := 200
def clamp (r : Nat) := min upper (max lower r)
def finish (initial proposed : Nat) (commit : Bool) :=
  if commit then clamp proposed else initial

theorem bounded (r : Nat) : lower ≤ clamp r ∧ clamp r ≤ upper := by
  unfold clamp lower upper
  omega

theorem cancelExact (r proposed : Nat) : finish r proposed false = r := rfl

inductive Axis where | right | below
inductive Layout where
  | pane (id : String)
  | split (axis : Axis) (ratio : Nat) (a b : Layout)

def leaves : Layout → List String
  | .pane id => [id]
  | .split _ _ a b => leaves a ++ leaves b

def resize : Layout → List Bool → Nat → Layout
  | .pane i, _, _ => .pane i
  | .split x _ a b, [], r => .split x (clamp r) a b
  | .split x n a b, false :: rest, r => .split x n (resize a rest r) b
  | .split x n a b, true :: rest, r => .split x n a (resize b rest r)

theorem samePanes (t : Layout) (path : List Bool) (r : Nat) :
    leaves (resize t path r) = leaves t := by
  induction t generalizing path with
  | pane i => rfl
  | split x n a b ha hb =>
    cases path with
    | nil => rfl
    | cons dir rest => cases dir <;> simp [leaves, resize, ha, hb]

end Workspace

namespace Canvas

-- Pins for this application cut. Selection and Window are imported, not
-- redefined. Each role has a concrete use below in View or inspect.
def application := model "mv.canvas"
def inputs : List (String × STDO.Ref String) := [
  ("subject", model "mv.selection"), ("camera", model "mv.navigation"),
  ("layout", model "mv.workspace"), ("access", model "mv.window")]

-- The same pinned subject can have several private representations.
structure Placement where
  child : String
  centre : Option (Rat × Rat)

abbrev Positions := String → List Placement

structure Instrument where
  x : Rat
  y : Rat
  width : Nat
  height : Nat
  collapsed : Bool

structure HUD where
  visible : List String := []
  tray : Option Instrument := none
  instruments : String → Option Instrument := fun _ => none

def layoutLimit := 12

structure Zone where
  width : Nat
  height : Nat

def smallest : Zone := ⟨136, 86⟩
def largest : Zone := ⟨832, 456⟩

structure Frame where
  centre : Rat × Rat
  scale : Rat
  roots : List String

structure View where
  subject : Selection.Subject
  camera : Navigation.Camera × Navigation.Camera
  path : List String
  reading : STDO.Reading
  arranged : String → Bool := fun _ => false
  positions : String → Positions := fun _ _ => []
  sizes : String → Option Zone := fun _ => none
  frame : Option Frame := none
  canvas : List String := []
  centres : String → Option (Rat × Rat) := fun _ => none
  areas : Navigation.Areas := {}
  hud : HUD := {}

-- The host resolves each occurrence in the current authorised revision.
-- A camera is local to its path, independent of all ancestor scales.
def openAt (v : View) (route : List String) (camera : Navigation.Camera × Navigation.Camera) :=
  {v with canvas := route, camera, path := []}

theorem childFrame (v : View) (key : String) (c : Navigation.Camera × Navigation.Camera) :
    let w := openAt v (v.canvas ++ [key]) c
    w.canvas.length = v.canvas.length + 1 ∧ w.canvas.dropLast = v.canvas ∧
    w.camera = c ∧ w.reading = v.reading ∧ w.subject = v.subject := by
  simp [openAt]

def placeWorld (v : View) (key : String) (p : Rat × Rat) :=
  {v with centres := fun k => if k = key then some p else v.centres k}

theorem privateCentre (v : View) (key other : String) (p : Rat × Rat) (h : other ≠ key) :
    let w := placeWorld v key p
    w.centres key = some p ∧ w.centres other = v.centres other ∧
    w.camera = v.camera ∧ w.reading = v.reading ∧ w.subject = v.subject := by
  simp [placeWorld, h]

def useLayout (v : View) (hud : HUD) := {v with hud}

theorem layoutPreserves (v : View) (h : HUD) :
    let w := useLayout v h
    w.areas = v.areas ∧ w.camera = v.camera ∧ w.reading = v.reading ∧
    w.path = v.path ∧ w.subject = v.subject ∧ w.positions = v.positions :=
  ⟨rfl,rfl,rfl,rfl,rfl,rfl⟩

def placeInstrument (v : View) (name : String) (dock : Option Instrument) :=
  useLayout v {v.hud with instruments := fun k => if k = name then dock else v.hud.instruments k}

theorem separateInstruments (v : View) (name other : String) (dock : Option Instrument)
    (ne : other ≠ name) :
    (placeInstrument v name dock).hud.instruments other = v.hud.instruments other := by
  simp [placeInstrument, useLayout, ne]

theorem privateDisplay (v : View) (a : Navigation.Areas) (name : String) (dock : Option Instrument) :
    let w := placeInstrument {v with areas := a} name dock
    w.reading = v.reading ∧ w.subject = v.subject ∧ w.camera = v.camera ∧
    w.path = v.path ∧ w.positions = v.positions := ⟨rfl,rfl,rfl,rfl,rfl⟩

-- Private, per-occurrence arrangement. The host supplies the measured boxes.
def arrange (v : View) (key : String) (enabled : Bool := true) : View :=
  {v with arranged := fun k => if k = key then enabled else v.arranged k
          positions := fun k => if k = key then fun _ => [] else v.positions k}

theorem arrangePreserves (v : View) (k : String) :
    (arrange v k).camera = v.camera ∧ (arrange v k).reading = v.reading ∧
    (arrange v k).subject = v.subject ∧ (arrange v k).path = v.path := by
  exact ⟨rfl, rfl, rfl, rfl⟩

theorem repeatArrange (v : View) (k : String) : arrange (arrange v k) k = arrange v k := by
  simp [arrange]
  funext i
  by_cases h : i = k <;> simp [h]

theorem restoreLayout (v : View) (k : String) :
    (arrange (arrange v k) k false).arranged k = false := by simp [arrange]

theorem otherLayout (v : View) (k i : String) (other : i ≠ k) :
    (arrange v k).arranged i = v.arranged i := by simp [arrange, other]

-- A fitted root owns one preferred order and optional centres per parent.
-- The host checks the geometry before offering a completed move.
def position (v : View) (root parent : String) (plan : List Placement) : View :=
  if v.arranged root then
    {v with positions := fun k p =>
      if k = root ∧ p = parent then plan else v.positions k p}
  else v

def resizeZone (v : View) (key : String) (z : Option Zone) : View :=
  {v with sizes := fun k => if k = key then z else v.sizes k}

theorem zonePrivate (v : View) (k i : String) (z : Option Zone) (other : i ≠ k) :
    let w := resizeZone v k z
    w.camera = v.camera ∧ w.reading = v.reading ∧ w.subject = v.subject ∧
    w.path = v.path ∧ w.sizes i = v.sizes i := by simp [resizeZone, other]

-- The host supplies a bounded window of permitted roots. Frame and
-- positions are geometry only and carry no authority to read a root.
def arrangePane (v : View) (frame : Option Frame) : View :=
  {v with frame, arranged := fun k => frame.any fun f => k = "pane" || f.roots.contains k
          centres := fun _ => none
          positions := fun _ _ => []
          sizes := if frame.isSome then v.sizes else fun _ => none}

theorem panePrivate (v : View) (f : Option Frame) :
    let w := arrangePane v f
    w.camera = v.camera ∧ w.reading = v.reading ∧ w.subject = v.subject ∧ w.path = v.path :=
  ⟨rfl,rfl,rfl,rfl⟩

theorem keepsSizes (v : View) (f : Frame) :
    (arrangePane v (some f)).sizes = v.sizes := rfl

theorem positionPrivate (v : View) (r p : String) (xs : List Placement) :
    let w := position v r p xs
    w.camera = v.camera ∧ w.reading = v.reading ∧ w.subject = v.subject ∧
    w.path = v.path ∧ w.arranged = v.arranged := by
  unfold position
  split <;> exact ⟨rfl, rfl, rfl, rfl, rfl⟩

theorem positionLocal (v : View) (r p k q : String) (xs : List Placement)
    (other : ¬(k = r ∧ q = p)) :
    (position v r p xs).positions k q = v.positions k q := by
  unfold position
  split <;> simp [other]

theorem positionRequiresFit (v : View) (r p : String) (xs : List Placement)
    (closed : v.arranged r = false) : position v r p xs = v := by
  simp [position, closed]

theorem resetPositions (v : View) (r p : String) :
    (arrange v r).positions r p = [] := by simp [arrange]

structure State where
  layout : Workspace.Layout
  views : String → Option View
  runs : List (STDO.Ref Nat)

def put (s : State) (id : String) (v : Option View) :=
  {s with views := fun key => if key = id then v else s.views key}

def fork (s : State) (src dst : String) := put s dst (s.views src)

theorem exactCopy (s : State) (src dst : String) :
    (fork s src dst).views dst = s.views src := by simp [fork, put]

theorem independent (s : State) (i j : String) (v : View) (other : i ≠ j) :
    (put s j (some v)).views i = s.views i := by simp [put, other]

inductive Inspect where
  | look (id : String) (camera : Navigation.Camera × Navigation.Camera)
  | openCanvas (id : String) (route : List String) (camera : Navigation.Camera × Navigation.Camera)
  | moveWorld (id key : String) (p : Rat × Rat)
  | arrangeInside (id key : String) (enabled : Bool)
  | arrangeVisible (id : String) (frame : Option Frame)
  | sizeInside (id key : String) (z : Option Zone)
  | positionInside (id root parent : String) (plan : List Placement)
  | details (id : String) (areas : Navigation.Areas)
  | instrument (id name : String) (dock : Option Instrument)
  | layout (id : String) (h : HUD)
  | compare (src : String) (axis : Workspace.Axis) (granted : Bool) (issued current : Nat)
  | resize (path : List Bool) (ratio : Nat)

def branch (src dst : String) (axis : Workspace.Axis) : Workspace.Layout → Workspace.Layout
  | .pane i => if i = src then .split axis Workspace.middle (.pane i) (.pane dst) else .pane i
  | .split x r a b => .split x r (branch src dst axis a) (branch src dst axis b)

def inspect (s : State) : Inspect → State
  | .look id c => put s id ((s.views id).map fun v => {v with camera := c})
  | .openCanvas id route c => put s id ((s.views id).map fun v => openAt v route c)
  | .moveWorld id k p => put s id ((s.views id).map fun v => placeWorld v k p)
  | .arrangeInside id key on => put s id ((s.views id).map fun v => arrange v key on)
  | .arrangeVisible id frame => put s id ((s.views id).map fun v => arrangePane v frame)
  | .sizeInside id key z => put s id ((s.views id).map fun v => resizeZone v key z)
  | .positionInside id r p xs => put s id ((s.views id).map fun v => position v r p xs)
  | .details id a => put s id ((s.views id).map fun v => {v with areas := a})
  | .instrument id name dock => put s id ((s.views id).map fun v => placeInstrument v name dock)
  | .layout id h => put s id ((s.views id).map fun v => useLayout v h)
  | .resize path r => {s with layout := Workspace.resize s.layout path r}
  | .compare src axis g a b =>
    match s.views src, Workspace.offer (Workspace.leaves s.layout) g a b with
    | some _, some dst => {fork s src dst with layout := branch src dst axis s.layout}
    | _, _ => s

theorem denied (s : State) (src : String) (axis : Workspace.Axis) (a b : Nat) :
    inspect s (.compare src axis false a b) = s := by
  simp [inspect, Workspace.offer, Editor.disclose]

theorem splitPreserves (s : State) (src dst : String) (axis : Workspace.Axis) (epoch : Nat)
    (v : View) (present : s.views src = some v)
    (available : Workspace.next (Workspace.leaves s.layout) = some dst)
    (id : String) (old : id ∈ Workspace.leaves s.layout) :
    let new := inspect s (.compare src axis true epoch epoch)
    new.views dst = some v ∧ new.views id = s.views id := by
  have different : id ≠ dst := by
    intro eq
    exact (Workspace.fresh _ _ available).2 (eq ▸ old)
  simp [inspect, Workspace.offer, Editor.disclose, present, available, fork, put, different]

theorem resizePreserves (s : State) (p : List Bool) (r : Nat) :
    (inspect s (.resize p r)).views = s.views := rfl

theorem noNewExecution (ops : List Inspect) (s : State) :
    (ops.foldl inspect s).runs = s.runs := by
  induction ops generalizing s with
  | nil => rfl
  | cons op rest ih =>
    rw [List.foldl_cons, ih]
    cases op <;> simp [inspect, put]
    split <;> rfl

theorem sameSubject (s : State) (id : String) (c : Navigation.Camera × Navigation.Camera) :
    ((inspect s (.look id c)).views id).map View.subject = (s.views id).map View.subject := by
  simp [inspect, put, Function.comp_def]

theorem sameReading (s : State) (id : String) (c : Navigation.Camera × Navigation.Camera) :
    ((inspect s (.look id c)).views id).map View.reading = (s.views id).map View.reading := by
  simp [inspect, put, Function.comp_def]

-- A kept visit can name a different placement from the paused producer.
-- Back restores the exact private visit. A pin remains fixed while live
-- time moves. Resolving the address and checking current access are host duties.
structure Visit where
  view : View
  perspective : Selection.Perspective
  focus : String
  question : String

structure Journal where
  here : Visit
  trail : List Visit
  kept : List Visit
  pinned : Option Visit

def historyLimit := 128
def keep (j : Journal) := { j with kept := j.here :: j.kept }
def pin (j : Journal) := { j with pinned := some j.here }
def travel (j : Journal) (v : Visit) :=
  { j with here := v, trail := j.here :: j.trail.take (historyLimit - 1) }
def canReturn (permitted exact : Bool) := permitted && exact
def back (j : Journal) (permitted exact : Bool) :=
  match j.trail with
  | [] => j
  | v :: rest => if canReturn permitted exact then {j with here := v, trail := rest} else j

theorem keepHere (j : Journal) :
    (keep j).here = j.here ∧ (keep j).kept.head? = some j.here := ⟨rfl,rfl⟩
theorem returnExact (j : Journal) (v : Visit) :
    (back (travel j v) true true).here = j.here := rfl
theorem refusedStays (j : Journal) (p e : Bool) (h : canReturn p e = false) :
    back j p e = j := by
  unfold back
  split <;> simp [h]
theorem pinFixed (j : Journal) (v : Visit) :
    (travel (pin j) v).pinned = some j.here := rfl
theorem trailBounded (j : Journal) (v : Visit) : (travel j v).trail.length ≤ historyLimit := by
  simp [travel,historyLimit]
  omega

end Canvas

-- Finite decisions for the actual offline host. These are generated from
-- the definitions above. Pixel arithmetic and permission checks are host inputs.
open Navigation Workspace

def action : Intent → String
  | .pan => "pan"
  | .zoom => "zoom"
  | .pinch => "pinch"

def scopeName : Scope → String
  | .canvas => "canvas"
  | .pointer => "pointer"

def decisions (m : Mode) := Json.mkObj [
  ("fine", toJson (action (interpret m .fine))),
  ("detent", toJson (action (interpret m .detent))),
  ("lateral", toJson (action (interpret m .lateral))),
  ("shiftWheel", toJson (action (interpret m .shiftWheel))),
  ("pinch", toJson (action (interpret m .pinch)))]

def subsets : List String → List (List String)
  | [] => [[]]
  | x :: xs => let rest := subsets xs; rest ++ rest.map (x :: ·)

def controls := Json.mkObj [
  ("revision", toJson revision),
  ("owner", toJson Canvas.application.owner),
  ("context", toJson Canvas.application.context),
  ("models", Json.mkObj (("application",toJson Canvas.application.localId) ::
    Canvas.inputs.map fun (role, input) => (role,toJson input.localId))),
  ("dials", dials),
  ("freezeParent", toJson freezeParent),
  ("switchTarget", Json.mkObj ([Scope.canvas, .pointer].map fun s =>
    (scopeName s, toJson (scopeName (releaseShift s false))))),
  ("localBlankMovesCamera", toJson (decide (target true none = .canvas))),
  ("handoverPercent", toJson handoverPercent),
  ("referenceWidth", toJson referenceWidth),
  ("historyLimit", toJson Canvas.historyLimit),
  ("layoutLimit", toJson Canvas.layoutLimit),
  ("nudge", toJson (2 : Nat)),
  ("zoneWidth", toJson [Canvas.smallest.width, Canvas.largest.width]),
  ("zoneHeight", toJson [Canvas.smallest.height, Canvas.largest.height]),
  ("allowWheel", Json.mkObj [("native", toJson (allowWheel true)), ("idle", toJson (allowWheel false))]),
  ("detail", Json.mkObj [("Overview", toJson (reveal .overview 0)),
    ("Minimal", toJson (expose .minimal 0 false)), ("Maximum", toJson (reveal .maximum 0)),
    ("route", toJson (expose .minimal 0 true))]),
  ("instruments", toJson (["Location", "Activity", "Minimap", "Areas", "Observations", "Copilot"] : List String)),
  ("return", Json.mkObj [("exact", toJson (Canvas.canReturn true true)),
    ("unresolved", toJson (Canvas.canReturn true false)), ("denied", toJson (Canvas.canReturn false true))]),
  ("input", Json.mkObj [("auto", decisions .auto), ("mouse", decisions .mouse),
    ("trackpad", decisions .trackpad)]),
  ("slots", toJson slots),
  ("next", Json.mkObj ((subsets slots.tail).map fun peers =>
    let used := "A" :: peers
    (String.join used, toJson (offer used true 0 0)))),
  ("divider", Json.mkObj [("min", toJson lower), ("max", toJson upper),
    ("step", toJson increment), ("centre", toJson middle)])]

end Multiverse.Controls

def main : IO Unit := IO.println Multiverse.Controls.controls.compress
