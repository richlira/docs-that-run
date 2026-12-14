// node scripts/pack.mjs runs/<id> -> prints a base64 .tar.gz with runner.mjs, steps.json, meta.json (for write_session_files)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const dir = process.argv[2];
const t = mkdtempSync(join(tmpdir(), 'dtrpack-'));
execFileSync('mkdir', ['-p', join(t, 'dtr')]);
copyFileSync('sandbox/runner.mjs', join(t, 'dtr/runner.mjs'));
copyFileSync(join(dir, 'steps.json'), join(t, 'dtr/steps.json'));
copyFileSync(join(dir, 'meta.json'), join(t, 'dtr/meta.json'));
const b64 = execFileSync('tar', ['czf', '-', '-C', t, 'dtr']).toString('base64');
if (process.argv[3]) writeFileSync(process.argv[3], b64); else process.stdout.write(b64);
