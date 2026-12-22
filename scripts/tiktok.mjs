// Версия для TikTok и YouTube Shorts: cover.jpg первыми 2 кадрами (0,07 с) перед роликом → out/<slug>/<slug>-tiktok-youtube.mp4
//   npm run tiktok -- <slug>      (после последнего npm run render)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {ROOT, paths, probeDuration, slugArg} from './lib.mjs';

const slug = slugArg();
const P = paths(slug);
const cover = path.join(P.outDir, 'cover.jpg');
const video = path.join(P.outDir, `${slug}.mp4`);
for (const f of [cover, video])
	if (!fs.existsSync(f)) {
		console.error(`Нет ${path.relative(ROOT, f)}. Сначала: npm run render -- ${slug}`);
		process.exit(1);
	}
const out = path.join(P.outDir, `${slug}-tiktok-youtube.mp4`);
execFileSync('ffmpeg', [
	'-v', 'error', '-y',
	'-loop', '1', '-framerate', '30', '-i', cover,
	'-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
	'-i', video,
	'-filter_complex',
	'[0:v]scale=1080:1920,setsar=1,format=yuv420p,trim=end_frame=2,setpts=PTS-STARTPTS[c];[1:a]atrim=duration=0.0667,asetpts=PTS-STARTPTS[ca];[2:v]setsar=1,format=yuv420p[v];[2:a]aresample=48000[a];[c][ca][v][a]concat=n=2:v=1:a=1[ov][oa]',
	'-map', '[ov]', '-map', '[oa]',
	'-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-r', '30', '-movflags', '+faststart', out,
], {stdio: 'inherit'});
console.log(`✅ ${path.relative(ROOT, out)} (${probeDuration(out).toFixed(1)} с)`);
