"""Retrieve an existing job without starting another generation."""
import json,subprocess,sys
from pathlib import Path
tag,jid=sys.argv[1:];raw=subprocess.check_output(['higgsfield','generate','get',jid,'--json'])
r=json.loads(raw);r=r[0] if isinstance(r,list) else r
print(tag,r.get('status'),flush=True)
if r.get('status')!='completed':raise SystemExit(2)
url=r['result_url'];out='production/clips/'+tag+'.mp4'
subprocess.run(['curl','--fail','--silent','--show-error','--location','--retry','2','--proto','=https','--output',out,url],check=True)
Path('production/jobs/'+tag+'.json').write_bytes(raw)
