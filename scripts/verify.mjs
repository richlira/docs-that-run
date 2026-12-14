// node scripts/verify.mjs runs/<id>  -> recomputes the sha256 the runner wrote inside the Sandbox.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const dir = process.argv[2];
const body = readFileSync(`${dir}/results.json`, 'utf8');
const want = readFileSync(`${dir}/results.json.sha256`, 'utf8').trim();
const got = createHash('sha256').update(body).digest('hex');
if (got !== want) { console.error(`sha256 MISMATCH ${got} != ${want}`); process.exit(1); }
const d = JSON.parse(body);
console.log(`sha256 ok ${got}\n${d.counts.PASS} PASS · ${d.counts.FAIL} FAIL · ${d.counts.BLOCKED} BLOCKED`);
