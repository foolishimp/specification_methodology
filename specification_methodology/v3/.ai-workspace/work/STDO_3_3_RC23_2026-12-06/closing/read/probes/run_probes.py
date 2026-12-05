"""rc.23 work: run named cases of read_probes.py, each on a fresh bench. usage: run_probes.py <v2 dir> <case> ..."""
import sys, tempfile
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent)]
import read_probes
for name in sys.argv[2:]:
    with tempfile.TemporaryDirectory() as t:
        case = getattr(read_probes, name)
        print(f"== {name}: {case.__doc__}")
        case(read_probes.Bench(Path(t)))
