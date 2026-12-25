# Compare a knowledge prediction

This standalone capability handles one event and one service record for a single observer on one local day. Import it from a trusted build. Verify the expected digest separately, then run `shasum -a 256 -c SHA256SUMS` in the extract. The module has no host or project dependency.

Save this example beside the module and run it with Node 24.

```js
import {compareVisibility} from './visibility-1.mjs'

const question={format:'visibility/1',now:'09:05',rule:'immediate'}
const reports=[{kind:'event',source:'Log',time:'09:00',known:'09:04'}]
console.log(compareVisibility({...question,reports}))
```

This prediction first fails at 09:00. The observer can establish that result at 09:04. Change the rule to `recording` and the comparison requires the service record. Add a report with kind `record` to supply it.

## Contract

Supply the allowed reports for one event, one role, one track and one revision. The caller establishes those boundaries. Provide up to 64 reports, all using the same 24-hour clock with minute precision. The source is a permitted label of at most 256 characters. The time is when the event occurred or service recorded it. The known time is the first time the observer knew that fact. A report can describe an earlier event. An event may be known before its service record. Future reports, extra fields and malformed clocks cause refusal.

The immediate rule predicts that the observer knows of the event when it happens. The recording rule predicts that the observer knows of it at the service entry time. The comparison returns one result for this observation.

| Status | Meaning |
|---|---|
| missing | The required event or record is unavailable. |
| conflict | Accounts differ or their order is impossible. The caller can inspect the supplied reports. |
| same | Expected and observed first visibility agree. |
| different | The first disagreement and the time it becomes possible to establish it are separate fields. |

A comparison has no persistent state. Changing who can read a report, merging identities, resolving a conflict, running a simulation and acting on its result remain outside this capability.
