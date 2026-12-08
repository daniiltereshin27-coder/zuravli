"""Submit a quoted take once, and keep a receipt before waiting for its result."""
import json
from pathlib import Path
import subprocess
import sys

folder = Path(__file__).resolve().parent
frames = folder.parents[1] / 'frames'
sources = {'drying':'05-drying', 'entry':'01-entry', 'rinse':'04-rinse', 'polish':'06-polish'}
for tag in sys.argv[1:]:
    scene = tag.split('-')[0]
    args = ['kling3_0', '--mode', 'pro', '--duration', '4', '--sound', 'off', '--aspect_ratio', '16:9',
            '--start-image', str(frames / (sources[scene] + '.png')), '--prompt', (folder / (tag + '.txt')).read_text().strip()]
    if scene == 'entry':
        args += ['--end-image', str(frames / '02-parked.png')]
    price = json.loads(subprocess.check_output(['higgsfield','generate','cost',*args,'--json']))['credits']
    if price != 7 or len(list(folder.glob('*.receipt.json'))) >= 5:
        raise ValueError('Approved budget limit')
    with (folder / (tag + '.receipt.json')).open('x') as receipt:
        data = subprocess.check_output(['higgsfield','generate','create',*args,'--json'])
        receipt.write(data.decode())
    print(tag, 'submitted', flush=True)
