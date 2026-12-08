import { execFileSync } from 'node:child_process';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';

const source = 'production/version1/process.mp4';
const folder = 'production/continuity';
const segments = JSON.parse(readFileSync(folder + '/edit.json', 'utf8'));
const fps = 32;
const ffmpeg = 'node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg';
const args = ['-hide_banner', '-loglevel', 'error', '-y'];
const filters = [];
const timeline = [];
let cursor = 0;

// Keep each retained source frame exactly once. A common playback clock gives
// the whole sequence the same slightly quicker pace across the joins.
for (const [index, segment] of segments.entries()) {
  args.push('-i', segment.clip ? 'production/clips/' + segment.clip + '.mp4' : source);
  const count = segment.end - segment.begin;
  timeline.push({ scene: segment.scene, start: cursor / fps, end: (cursor + count) / fps });
  cursor += count;
  filters.push(
    '[' + index + ':v]trim=start_frame=' + segment.begin + ':end_frame=' + segment.end +
    ',setsar=1,format=yuv420p,settb=1/32,setpts=N[v' + index + ']'
  );
}
filters.push(segments.map((_, i) => '[v' + i + ']').join('') +
  'concat=n=' + segments.length + ':v=1:a=0,settb=1/32,setpts=N[out]');
const draft = folder + '/continuous.mp4';
execFileSync(ffmpeg, [...args, '-filter_complex', filters.join(';'), '-map', '[out]', '-an',
  '-r', String(fps), '-c:v', 'libx264', '-crf', '19', '-preset', 'slow',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart', draft], { stdio: 'inherit' });
const probe = JSON.parse(execFileSync('node_modules/@ffprobe-installer/darwin-arm64/ffprobe',
  ['-v','error','-show_entries','stream=width,height,nb_frames,codec_type:format=duration','-of','json', draft]));
if (probe.streams.length !== 1 || Number(probe.streams[0].nb_frames) !== cursor)
  throw new Error('Unexpected frame count in ' + draft);
writeFileSync(folder + '/timeline.json', JSON.stringify(timeline, null, 2) + '\n');
if (process.argv.includes('--install')) {
  renameSync(draft, 'public/media/continuous.mp4');
  writeFileSync('src/film.json', JSON.stringify({
    ready: true,
    washStart: timeline.find(s => s.scene === 'T01').start,
    careStart: timeline.find(s => s.scene === 'T04').start
  }) + '\n');
}
console.log(probe.format.duration + ' s, ' + cursor + ' frames');
