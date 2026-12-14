// node scripts/unpack.mjs runs/<id> <b64 part> [<b64 part> ...] <sha256 b64>
// Rebuilds results.json from the gzip parts read out of the Sandbox and checks the sha256 the runner wrote there.
import { writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const [dir, ...rest] = process.argv.slice(2);
const shaB64 = rest.pop();
const gz = Buffer.concat(rest.map((p) => Buffer.from(p, 'base64')));
const body = gunzipSync(gz).toString('utf8');
const want = Buffer.from(shaB64, 'base64').toString('utf8').trim();
const got = createHash('sha256').update(body).digest('hex');
writeFileSync(`${dir}/results.json`, body);
writeFileSync(`${dir}/results.json.sha256`, want + '\n');
if (got !== want) { console.error(`sha256 MISMATCH ${got} != ${want}`); process.exit(1); }
const d = JSON.parse(body);
console.log(`sha256 ok ${got} · ${d.counts.PASS} PASS · ${d.counts.FAIL} FAIL · ${d.counts.BLOCKED} BLOCKED`);
