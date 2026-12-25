# Multiverse Play

| To do this | Open |
|---|---|
| Play, try a different setup or save a run | `index.html` |
| Explore projects, open a named view or manage private bookmarks | `kit/sidecar.html` |
| Connect through a local MCP host | `kit/README.md` |

Start with `index.html` for the game. Select a scenario beside **Multiverse / Play**. Choose **Isometric** or **Top down**. A change of camera preserves the event. On a narrow board, select a station by its name. Switching scenarios pauses the one you leave. Open each run in its matching scenario.

Choose **Projects** to pause the game. **Project workspace** opens a separate tab for project files and Trace. Return to the original tab and press **Back to Play** or Escape to continue from the paused event. If the browser blocks a new tab, use the file paths in this guide.

## Which stack meets the deadline?

Choose **G7 stacks**. In the development application you can also open **App Builder → Gas settlement → Compare stacks** on the original G7 plan. In the workspace use **Play examples → G7 stacks**.

1. Press **Run**. Both simulated stacks have four workers. Compare their elapsed time, peak working space and credits for the same 1,000 confirmations. Select **First difference** in the event history.
2. Choose **Workers → Inspect layers → World model**. Follow **Obligations → Price fixings → Confirmations**. Return to the calculation with **Back one model**, or use **Back to simulation** to return to the paused event. The reference capacity rule and the selected stack assumptions appear separately.
3. At the last event, choose **Favour cost** or **Equal weights**. The original history stays intact. Now **Lose one worker** on the first stack and run the copy. A preference cannot buy an extra 102 ms. Choose **Original** to get back.
4. Select **Node.1** for the second stack. A real local timing sample lacks comparable working space and price evidence. To try a cloud configuration choose **Model EC2**. Supply your own non-sensitive assumptions. Blank cost means unknown. The player contacts no provider.

Under **G7 stacks**, use **Open run** with the `stacks/` examples. `original.json` favours speed, `cost.json` changes the weights, `reduced.json` loses a worker and `observed.json` uses the local sample. Saved runs contain the supplied configuration, evidence, weights and histories. Reopening checks internal consistency. It cannot establish the truth of an assumption.

## Can ticket B start?

Run the batch, withhold the answer, fork at the decision and accept in the branch. Run again and compare the two outcomes from tick 3. Open `decision.json` for the completed comparison.

**Trace B** opens the source path. Under **Slot input** compare one, two and an unknown number of slots. Inspect the capacity rule, the owner’s decision and the Method authority. **Return to run** restores the paused view. The Builder function observations come from W52B. The Method references point to STDO 3.3.5.

Choose **Change setup**. Try two slots with the same event limit. Step once. B becomes eligible while A still holds its own slot. Now return to the starting setup and try one slot with a limit of three events. Fork at the decision, accept in the copy and see where the simulation stops. Each change starts a fresh queue at tick zero. The comparison shows the first different event visible to both runs.

Open `two-slots.json` or `three-events.json` for these examples. **Save run** in a setup copy keeps both the trial and its starting run, including any recorded future on the two timelines. **Return to starting setup** restores the earlier position. Save your copy first to keep it.

Open `previous.json` for the older runner. Use **Runner versions** to test an upgrade in a copy, save it separately or return to the starting run.

## Was delivery on time?

Choose **Oil delivery**. Run to the cutoff and compare the two roles. Step to learn what happens later. Change the deal term to see which event counts. Open `cutoff.json` for the reviewer's position at 18:00. In `early.json` the earlier recording requires a fresh decision. Check the reviewer’s availability and authority separately. These examples contain the complete fictional case.

At the cutoff, choose **At transfer** or **At entry** under **Test a prediction**. Switch to the operator, then back to the reviewer. Step once and compare the first mismatch with the time you could prove it. Rewind to see what was still unknown. The prediction stays in this view. Reopening a saved run clears it.

## Can review finish?

Choose **G7 handover**. Run the original, choose a simulated response and step to deliver it. Select **Change handover** to try a different assumption in a branch. The machine deadline is one second. Human waiting uses separate illustrative intervals.

The `handover` directory contains six comparisons. Try `reduced.json` for a slow batch, `cycle.json` for a circular lock or `away.json` for a timed-out wait. In `lost.json`, `restricted.json` and `other.json`, check the decision record once after an interrupted reply. Only the exact readable record can confirm the outcome.

## Private workspace

Open `kit/sidecar.html` to choose **Play examples** on the Projects shelf. Close the panel to clear the local trials. The `oil-project.json` file opens in the workspace as a project. Select the delivery application for its verified simulation. For local stdio MCP see `kit/README.md`. No example issues a real decision, ticket, payment or dispatch.

Choose **Explore Multiverse and oil**. Open **Trace → Views → Open view file**. The default application reads `ledger-view.json`. **Oil and power** reads `oil-view.json`. Visit the record and press Back. To remember a private route use **Save place**, add a bookmark and close Trace. Open **Bookmarks** to find it or adjust the background. In an offline file those choices last for this page only.

Run `shasum -a 256 -c SHA256SUMS` from this directory to check extracted files.
