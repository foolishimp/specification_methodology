"""Check the supporting experiments separately from the 25-file Build chain."""
from pathlib import Path
import sys,subprocess,hashlib,json,runpy
here=Path(__file__).resolve().parent
root=here.parents[2]
tenant=root/'build_tenants/main'
digest=lambda path:hashlib.sha256(path.read_bytes()).hexdigest()
pins=runpy.run_path(str(root/'scripts/check_build_chain.py'))['LINKED']
# Static local imports only. Add the pane entry point because its host invokes
# esbuild dynamically. The input zip and HTML are separate file reads.
code="""
import {build} from 'esbuild'
const result=await build({bundle:true,metafile:true,write:false,outdir:'unused',
  platform:'node',packages:'external',logLevel:'error',format:'esm',
  entryPoints:['studies/viewport-history/history.test.mjs','studies/world-canvas/trial/boundary.test.mjs',
  'studies/world-canvas/trial/pane.jsx','tests/projects-chain.mjs','tests/projects-play-joint.mjs',
  'tests/projects-starters.mjs','tests/workspace-interchange.mjs','design/observe/reader.test.mjs',
  'design/observe/browser.test.mjs']})
console.log(JSON.stringify(Object.keys(result.metafile.inputs)))
"""
inputs=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=tenant))
modules={str((tenant/x).resolve().relative_to(root)) for x in inputs}
files=set(modules)
for name in ['package-lock.json','tests/run.sh','studies/self-build/05-offline/Multiverse.zip',
             'studies/world-canvas/trial/pane.css','design/observe/panel.js',
             'design/observe/index.html','design/observe/view.css','design/observe/fixtures/witness.json',
             'design/observe/fixtures/receipt.json']:
    files.add(str((tenant/name).relative_to(root)))
for p in ['.ai-workspace/work/T-051/results/shared.json','.ai-workspace/work/T-051/results/before.json',
          'specification/proposals/formal-induction/evidence/cases.json',
          'specification/proposals/formal-induction/evidence/requests.json',
          'specification/proposals/formal-induction/project/models.json']:
    files.add(p)
evidence={p:digest(root/p) for p in sorted(files)}
pages={name:digest(tenant/'dist'/name) for name in ['index.html','play.html','review.html','embed.html','sidecar.html']}
current={'overlap':sorted(modules & pins.keys()),'extraLocalModules':sorted(modules - pins.keys()),
         'sources':evidence,'pages':pages}
record=here/'support-current.json'
if len(sys.argv)==3 and sys.argv[1]=='--record':
    rebuilt=Path(sys.argv[2]).resolve()
    assert rebuilt!=tenant and rebuilt.is_dir()
    for name,expected in pages.items():
        assert digest(rebuilt/'dist'/name)==expected,name
    for part in ['code','tests','parallel']:
        def snapshot(t):
            return {p.relative_to(t):digest(p) for p in (t/part).rglob('*') if p.is_file()}
        assert snapshot(rebuilt)==snapshot(tenant),part
    with record.open('x') as out:
        json.dump(current,out,indent=2)
        out.write('\n')
    print('Compared the private build against all five original pages and code, tests and parallel trees')
elif len(sys.argv)!=1:
    raise SystemExit('Run without arguments to verify the retained inventory')
assert json.loads(record.read_text())==current,'Changed supplementary evidence'
print(len(modules),'static local inputs,',len(current['overlap']),'in the 25,',len(current['extraLocalModules']),'additional')
print(len(evidence),'supporting sources and',len(pages),'pages matched')
