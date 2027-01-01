# The living application

Can an application form an intent from the way it lives? In this model the
application is the creature. Its purpose is to remain able to meet obligations
and actually meet them. Disturb the same individual twice. If the effect of
the first action cannot change what it wants next, this account fails.

Open **The living application** in Multiverse Projects. Follow the model
from the creature to its needs and back through the consequences of acting.
The linked scenario follows Ember, one imaginary app. Use **Try inputs** to
change its priorities or surroundings. In World Builder choose **Sample →
The living application → Algorithms** to inspect the wiring. **Simulation**
lets you step through the same [inputs](../living-cycle/inputs.json).
All quantities and priorities are assumptions.

## What changes

Each tick, existing work carries over, new work arrives and upkeep draws on
a finite reserve. Ember senses those conditions. Its two possible needs are
restoring a working reserve and fulfilling an outstanding obligation. Its
values settle a conflict. It can take up one offer of supply, do one unit
of work, wait for supply or rest. Doing work costs one unit and must leave
at least one. Zero reserve still permits receiving an external supply.
There is no intent input. Once both needs are met, there is no active intent.

| Tick | Reserve after upkeep | Work due | Intent | Action | Closing reserve | Delivered so far |
| --- | ---: | ---: | --- | --- | ---: | ---: |
| 1 | 2 | 1 | Restore reserve | Take 4 | 6 | 0 |
| 2 | 5 | 1 | Fulfil obligation | Serve 1 | 4 | 1 |
| 3 | 3 | 0 | None | Rest | 3 | 1 |

Raise **Values · Work priority** from 1 to 3 and recalculate. The higher
number wins, with ties going to reserve. The very same first reading now
leads to service. Set supply to zero under the original priority. The need
persists even though its remedy is unavailable. Mark the environment unknown
and the calculation loses support. These are three different explanations
for different behaviour.

### When maintenance defeats the purpose

Reset the inputs. Set **Environment · Supply** to 1, exactly the cost of
upkeep. Each tick the reserve falls to two. Ember takes the offer, restores
the reserve to three and leaves one obligation outstanding. Only the clock
advances. The proof `Living.upkeepOnly` extends this result to every tick
under these conditions. Raise work priority to 3 with the same supply.
Ember can serve immediately, at the cost of a lower reserve.

That is a test of the policy against the purpose. The modeller can use
the observed deferral to challenge the priorities without making learning
or a change of policy a compulsory part of every tick.

## What the example can establish

The project describes a proposed application in the Applications category.
The scenario is a separate, bounded enactment. Three copies of one step
make the feedback visible in an acyclic calculation. A visit in Projects
is a view of this account. Visiting has no effect on Ember.

The owner supplies the purpose, distinctions and values. Multiverse hosts
the models and runs hypothetical steps. STDO supplies common construction
rules. None of these records authorises an external act, changes a Product
definition or establishes how a deployed app or a biological creature behaves.

The decision rule can run on the full observation. Once the distinctions it
uses have been identified, the app can select an intent from three facts
and the ordering of values. Is reserve low? Is work due? Can it spare a
unit? The availability of supply matters only when choosing how to act.
That compression saves decision inputs. It loses identity, exact
quantities and history, which remain necessary to apply and check the effect.
Discovery of the distinctions is a modeller's interpretation. Automatic
discovery, long-run viability and independent assessment remain open.

## Inspect or reproduce

The [project](project.json) connects the [application and working rules](models.json).
The [review](../briefs/living-application.json) follows their process.
The [scenario](../living-cycle/models.json) records a separate hypothetical
history. The [Lean definition](../../build_tenants/main/design/living/Creature.lean)
generates the decision tables. The [World Builder operations](../../build_tenants/main/code/world-models/creature.ts)
apply them to typed inputs. The proofs concern the Lean definitions.
The offline tests check the adapter and the displayed examples separately.

From `app_builder/build_tenants/main` with Lean 4.35.0 on the path, use a
new output directory. The normal browser build uses the checked-in tables.

```sh
set -e
work=$(mktemp -d)
lean -DwarningAsError=true design/living/Creature.lean
lean --run design/living/Creature.lean > "$work/policy.ts"
cmp "$work/policy.ts" code/world-models/creature-policy.ts
npm run build
node --test tests/creature.test.ts tests/projects-run.mjs
node code/executive/proxy.mjs create --starter living-app \
  --brief ../../examples/briefs/living-application.json --out "$work/review"
node code/executive/proxy.mjs compose --name "The living application" \
  --history "$work/review/history.json" --out "$work/application"
node design/living/canvas.mjs "$work/Ember.canvas.json"
node code/executive/proxy.mjs trial --starter living-app --set '["environment","supply","1"]'
```

Open `dist/multiverse-lab/world-canvas/index.html` and choose **Open canvas
file** for `Ember.canvas.json`. Switch **Application** between **Reserve first**,
**Work first** and **Upkeep only**. In **Timeline**, compare step 5, the
first intent, and step 12, the final state. **Run app** recalculates the
selected case. The saved runs are simulations.
