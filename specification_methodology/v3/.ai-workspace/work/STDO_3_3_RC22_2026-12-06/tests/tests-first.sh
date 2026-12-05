#!/bin/bash
# rc.22: each tests-first class, from the archive of the given commit, one log each.
# usage: tests-first.sh <commit folder>
T=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.22-work/tf; K=${1:?commit}
for c in "test_reference_binding.NamesAPageNoLongerHolds names-a-page" "test_reference_binding.WithdrawnIds withdrawn-ids" \
         "test_reference_binding.BasisNamesAcrossAMove basis-names" "test_reference_binding.DesignCodeUnits design-code-units" \
         "test_reference_scope.ScopeTable scope-table" "test_reference_scope.RemedyLaw remedy-law" \
         "test_reference_scope.RecordStates record-states"; do
  set -- $c
  $T/run-from-archive.sh $K tests-first-archive-$K-$2.log $1
done
