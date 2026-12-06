#!/bin/bash
# rc.23 work: test methods whose name matches a pattern, with their class, in the two reference test modules
T=/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v2/tests
/usr/bin/awk -v pat="$1" '/^class /{c=$2; sub(/[(:].*/,"",c)} /^    def test_/{n=$2; sub(/\(.*/,"",n); if (n ~ pat) print FILENAME ": " c "." n}' $T/test_reference_scope.py $T/test_reference_binding.py | sed "s#$T/##"
