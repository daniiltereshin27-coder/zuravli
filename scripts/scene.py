"""Run one approved scene; journal all submissions including uncertain results."""
import argparse,csv,datetime,json,subprocess,sys
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('scene',choices=[f'{kind}{index:02d}' for kind in ('V','T') for index in range(1,6)]);p.add_argument('--attempt',type=int,default=1);args=p.parse_args()
root=Path(__file__).resolve().parents[1]
import os
os.chdir(root)
scene=args.scene;attempt=args.attempt
registry=Path('production/jobs.csv')
rows=list(csv.DictReader(registry.open()));fields=rows[0].keys()
assert not any(r['scene']==scene and r['attempt']==str(attempt) for r in rows),'Already submitted'
assert sum(int(r['quoted_credits']) for r in rows)+6<=66,'Credit limit'
tag = f'{scene}-{attempt}'
prompt_name = scene if attempt == 1 else tag
if scene.startswith('T'):
 folder = Path('production/continuity')
 first = folder / f'{scene}-start.png'
 last = folder / f'{scene}-end.png'
 prompt_path = folder / f'{prompt_name}.txt'
else:
 folder = Path('production/frames')
 first = folder / ({'V01':'01-entry','V02':'03-foam','V03':'04-rinse','V04':'05-drying','V05':'06-polish'}[scene]+'.png')
 last = folder / '02-parked.png' if scene=='V01' else None
 prompt_path = Path('production/prompts') / f'{prompt_name}.txt'
file0, file1 = str(first), str(last) if last else ''
flags=['kling3_0','--mode','std','--sound','off','--duration','4','--aspect_ratio','16:9','--prompt',prompt_path.read_text().strip(),'--start-image',file0]
if last:
 flags.extend(['--end-image', file1])
def run(args):return subprocess.check_output(args,text=True)
cost=json.loads(run(['higgsfield','generate','cost',*flags,'--json']))
assert cost['credits']==6,cost
row=dict(scene=scene,attempt=attempt,job_id='',model='kling3_0',mode='std',duration=4,sound='off',start_image=file0,end_image=file1,status='submitting',quoted_credits=6,charged_credits='',accepted='',local_file='')
def save():
 with registry.open('w') as f:
  w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
rows.append(row);save()
out=run(['higgsfield','generate','create',*flags,'--json'])
Path('production/jobs/'+tag+'-receipt.json').write_text(out)
r=json.loads(out)
if isinstance(r,list):r=r[0]
jid=r if isinstance(r,str) else r.get('id') or r.get('job_id')
assert jid, list(r)
row.update(job_id=jid,status='submitted');save();print(scene,jid,flush=True)
