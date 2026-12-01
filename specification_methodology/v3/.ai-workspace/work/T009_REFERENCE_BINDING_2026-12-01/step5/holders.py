import json, subprocess, sys
REPO = '/Users/jim/src/apps/specification_methodology-3.3'
r = json.load(open('after-all.json'))
seen = set()
for b in r['breaches']:
    if b['path'] != sys.argv[1] or b['kind'] != 'content-digest': continue
    v = b['text']
    if v in seen: continue
    seen.add(v)
    out = subprocess.run(['git', '-C', REPO, 'grep', '-l', '-F', v, '6017dab04', '--',
                          'specification_methodology/v3/.ai-workspace/tickets', 'specification_methodology/v3/.ai-workspace/work',
                          '.ai-workspace/work', ':!*comments/codex*'], capture_output=True, text=True).stdout.split('\n')
    out = [o.split(':', 1)[1].replace('specification_methodology/v3/', 'v3/') for o in out if o]
    print(b['line'], v[:12], len(out), out[:4])
