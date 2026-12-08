"""Replace four shots, preserving the approved foam and final shot pixel-for-pixel."""
import json
from pathlib import Path
import subprocess
import tempfile

folder = Path(__file__).resolve().parent
root = folder.parents[2]
ffmpeg = root / 'node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'
source = folder.parent / 'foam-only.mp4'
output = root / 'public/media/v3/process.mp4'
edit = json.loads((folder / 'edit.json').read_text())

def run(*args):
    return subprocess.check_output([ffmpeg, '-loglevel', 'error', '-nostdin', '-y', *args])

def checksums(file):
    return [line for line in run('-i', file, '-map', '0:v', '-f', 'framemd5', '-').splitlines()
            if not line.startswith(b'#')]

with tempfile.TemporaryDirectory(dir=output.parent) as temp_dir:
    work = Path(temp_dir)
    run('-i', source, '-map', '0:v', '-c', 'copy', '-f', 'segment', '-segment_times',
        '3.875,6.5,13.875', '-reset_timestamps', '1', work/'base-%d.mp4')
    for scene, spec in edit.items():
        run('-ss',str(spec['in']),'-i',folder/(spec['take']+'.mp4'),'-an','-frames:v',str(spec['frames']),
            '-vf','fps=24,scale=1280:720:flags=lanczos,setsar=1','-c:v','libx264','-pix_fmt','yuv420p',
            '-crf','18','-preset','slow',work/(scene+'.mp4'))
    sequence = [('entry',93),('base-1',63),('rinse',63),('drying',54),('polish',60),('base-3',63)]
    concat = work / 'sequence.ffconcat'
    concat.write_text('ffconcat version 1.0\n'+''.join(f'file {name}.mp4\nduration {count/24}\n' for name,count in sequence))
    candidate = work / 'process.mp4'
    run('-f','concat','-safe','0','-i',concat,'-map','0:v','-c','copy','-movflags','+faststart',candidate)
    old, new = checksums(source), checksums(candidate)
    if len(new)!=396 or old[93:156]!=new[93:156] or old[333:]!=new[333:]:
        raise RuntimeError('Frame count, foam or final hold mismatch')
    for begin,end in [(0,93),(156,219),(219,273),(273,333)]:
        if new[begin:end]==old[begin:end]:
            raise RuntimeError('Missing replacement')
    candidate.replace(output)
