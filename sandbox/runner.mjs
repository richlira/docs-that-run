// Runs inside a fresh Vercel Sandbox. Reads steps.json, runs every step in order in ONE shell
// session (cd and export carry over, like a person following the README in a terminal),
// and writes results.json plus its sha256. The verdict is the exit code. No model involved.
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';

const dir = process.argv[2] || '.';
const steps = JSON.parse(readFileSync(join(dir, 'steps.json'), 'utf8'));
const meta = existsSync(join(dir, 'meta.json')) ? JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8')) : {};
const state = mkdtempSync(join(tmpdir(), 'dtr-'));
const envFile = join(state, 'env.sh');
const cwdFile = join(state, 'cwd');
const work = meta.workdir || join(homedir(), 'work');
spawnSync('mkdir', ['-p', work]);
writeFileSync(cwdFile, work);
writeFileSync(envFile, '');
const TAIL = 10;
const results = [];
const startedAt = new Date().toISOString();

for (const s of steps) {
  if (s.blocked) { results.push({ ...s, verdict: 'BLOCKED', exit: null, ms: 0, out: [s.blocked.why] }); continue; }
  const script = `cd "$(cat '${cwdFile}')" || exit 97\nset -a; . '${envFile}'; set +a\n${s.cmd}\n__rc=$?\npwd > '${cwdFile}'\nexport -p > '${envFile}'\nexit $__rc\n`;
  const t = Date.now();
  const r = spawnSync('bash', ['-c', script], { encoding: 'utf8', input: '', timeout: (s.timeoutMs || 300000), maxBuffer: 64 * 1024 * 1024, env: { ...process.env, CI: '1', TERM: 'dumb', NO_COLOR: '1' } });
  const ms = Date.now() - t;
  const exit = r.status === null ? 124 : r.status;
  const raw = ((r.stdout || '') + (r.stderr || '')).replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/\r/g, '\n');
  const out = raw.split('\n').map((l) => l.trimEnd()).filter((l) => l && !/^\|?[■\s]*\|?\s*\d+% of/.test(l)).slice(-TAIL);
  if (r.status === null) out.push(`killed after ${Math.round(ms / 1000)} s (timeout)`);
  results.push({ ...s, verdict: exit === 0 ? 'PASS' : 'FAIL', exit, ms, out });
}

const sys = spawnSync('bash', ['-c', '. /etc/os-release; echo "$PRETTY_NAME"; node -v; uname -m'], { encoding: 'utf8' }).stdout.trim().split('\n');
const doc = { run: meta.run || null, startedAt, finishedAt: new Date().toISOString(), machine: { os: sys[0], node: sys[1], arch: sys[2] }, counts: { PASS: 0, FAIL: 0, BLOCKED: 0 }, results };
for (const r of results) doc.counts[r.verdict]++;
const body = JSON.stringify(doc);
writeFileSync(join(dir, 'results.json'), body);
const sha = createHash('sha256').update(body).digest('hex');
writeFileSync(join(dir, 'results.json.sha256'), sha + '\n');
// Transport only: gzip split in 1400-byte parts, because the reader returns small files whole.
const gz = gzipSync(Buffer.from(body), { level: 9 });
let parts = 0;
for (let i = 0; i < gz.length; i += 1400) writeFileSync(join(dir, `r.gz.${String(parts++).padStart(2, '0')}`), gz.subarray(i, i + 1400));
console.log(`DTR parts=${parts} ${doc.counts.PASS} PASS · ${doc.counts.FAIL} FAIL · ${doc.counts.BLOCKED} BLOCKED · sha256 ${sha}`);
