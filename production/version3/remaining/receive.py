"""Download completed takes, resuming only existing provider jobs."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess, json, sys

folder = Path(__file__).resolve().parent
def fetch(tag):
    job = json.loads((folder / (tag+'.receipt.json')).read_text())[0]
    subprocess.run(['higgsfield','generate','wait',job,'--timeout','20m','--interval','10s','--quiet'],check=True,stdout=subprocess.DEVNULL)
    raw = subprocess.check_output(['higgsfield','generate','get',job,'--json'])
    response = json.loads(raw)
    row = response[0] if isinstance(response,list) else response
    if row['status'] != 'completed':
        raise ValueError(row['status'])
    (folder/(tag+'.result.json')).write_bytes(raw)
    output = folder / (tag+'.mp4')
    part = output.with_suffix('.part')
    subprocess.run(['curl','--fail','--silent','--show-error','--location','--retry','2','--proto','=https','--output',part,row['result_url']],check=True)
    part.replace(output)
    print(tag,'ready',flush=True)
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(fetch,sys.argv[1:]))
