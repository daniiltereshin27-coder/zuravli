import csv,concurrent.futures,subprocess,sys
from pathlib import Path
def fetch(r):
 tag=r['scene']+'-'+r['attempt'];jid=r['job_id']
 subprocess.run(['higgsfield','generate','wait',jid,'--timeout','20m','--interval','10s','--quiet'],check=True,stdout=subprocess.DEVNULL)
 subprocess.run(['python3','scripts/fetch-scene.py',tag,jid],check=True)
 subprocess.run(['node','scripts/review.mjs',tag],check=True)
 print(tag,'ready',flush=True)
with concurrent.futures.ThreadPoolExecutor(4) as pool:
 list(pool.map(fetch,[r for r in csv.DictReader(open('production/jobs.csv')) if (not sys.argv[1:] or r['scene'] in sys.argv[1:]) and r['status']=='submitted' and not Path('qa/'+r['scene']+'-'+r['attempt']+'-review.jpg').exists()]))
