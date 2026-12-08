"""Build the Hero Demo 3 preview and verify all frames outside the foam shot."""
from pathlib import Path
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[2]
ffmpeg = root / 'node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'
original = root / 'production/version1/process.mp4'
take = root / 'production/version3/foam.mp4'
output = root / 'public/media/v3/process.mp4'
start = sys.argv[1] if len(sys.argv) > 1 else '0'

def run(*args):
    return subprocess.check_output([ffmpeg, '-loglevel', 'error', '-nostdin', '-y', *args])

def frames(video):
    return [line for line in run('-i', video, '-map', '0:v', '-f', 'framemd5', '-').splitlines()
            if not line.startswith(b'#')]

with tempfile.TemporaryDirectory(dir=output.parent) as temp_dir:
    work = Path(temp_dir)
    run('-i', original, '-map', '0:v', '-c', 'copy', '-f', 'segment', '-segment_times',
        '3.875,6.5', '-reset_timestamps', '1', work / 'segment-%d.mp4')
    run('-ss', start, '-i', take, '-an', '-frames:v', '63', '-vf',
        'fps=24,scale=1280:720,setsar=1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
        '-preset', 'slow', '-crf', '18', work / 'foam.mp4')
    edit = work / 'edit.ffconcat'
    edit.write_text('ffconcat version 1.0\nfile segment-0.mp4\nduration 3.875\n'
                    'file foam.mp4\nduration 2.625\nfile segment-2.mp4\n')
    candidate = work / 'process.mp4'
    run('-f', 'concat', '-safe', '0', '-i', edit, '-c', 'copy', '-movflags', '+faststart', candidate)
    before, after = frames(original), frames(candidate)
    if (len(after) != 396 or before[:93] != after[:93] or before[156:] != after[156:]
            or before[93:156] == after[93:156]):
        raise ValueError('The foam replacement did not match the expected edit.')
    candidate.replace(output)
