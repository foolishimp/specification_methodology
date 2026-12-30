import Procedures
open STDO.Builder STDO.Builder.Computation
open STDO.Builder.Workflow

example : difference [("a","1"),("b","2")] [("b","3"),("c","4")] =
    ⟨["c"], ["a"], ["b"]⟩ := by decide
example : definitionOf [("x",.inl "y"), ("y",.inl "x")] "x" = (none : Option Nat) := by decide
example : definitionOf [("x",.inl "y"), ("y",.inr 3)] "x" = some 3 := by decide

def deps : Dependencies String := ⟨fun s => if s == "c" then ["b"] else if s == "b" then ["a"] else [],
                                    fun k => [k]⟩
example : ordered deps ["c","a","b"] = (["a","b","c"],[]) := by decide
def cyc : Dependencies String := ⟨fun n => [if n == "x" then "y" else "x"], fun k => [k]⟩
example : ordered cyc ["y","x"] = ([],["y","x"]) := by decide
#guard covers "spec" "spec/x"
#guard !covers "spec" "spec2/x"
example : field [("a","first"), ("a","second")] "a" = some "second" := by decide
#guard withPath ["--at={brief}","{brief}"] "a b" == ["--at=a b","a b"]
example : elapsed ⟨"a", 5⟩ ⟨"b", 8⟩ = none := by decide
example : elapsed ⟨"a", 5⟩ ⟨"a", 3⟩ = none := by decide

def count (n : Nat) : Except String (Sum Nat Nat) := .ok (.inl (n+1))
example : repeatBounded 0 count none (fun _ => false) id 0 = .ok 1 := rfl
example : repeatBounded 3 count none (fun _ => false) id 0 = .ok 3 := rfl
example : repeatBounded 4 count (some id) (fun _ => false) id 0 = .ok 1 := rfl
example : branch (.error "x") (fun n : Nat => .ok (n+1)) = .error "x" := rfl
example : Workflow.next false true ["code"] [⟨"first",true,.cannot⟩,⟨"code",false,.no⟩] =
    some ⟨"first",true,.cannot⟩ := by decide

-- Check the observed profile, including the independent assessment route.
def simulation : Scope := ⟨Binding.modelling.name, Binding.modelling.version,
  ⟨"demo","example","r1","test"⟩, "trial", "stdo://releases/v4.0.0-rc.4/"⟩
def prefixReturns : List Return := ["discover","observe","interpret","construct","challenge"].map
  fun k => ⟨simulation,k,some .satisfied⟩
def ask (indep : Bool) :=
  (offer Binding.modelling simulation prefixReturns "assure"
    ⟨true,true,true,false,true,false,true,false⟩ true indep).map Stage.name
set_option maxRecDepth 8192
example : ask false = none := by decide
example : ask true = some "assure" := by decide
