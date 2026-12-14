// node scripts/review-prompt.mjs <run>  -> prompt for the read-only reviewer (fix-reviewer)
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const run = process.argv[2];
const d = JSON.parse(readFileSync(`runs/${run}/results.json`, 'utf8'));
const meta = JSON.parse(readFileSync(`runs/${run}/meta.json`, 'utf8'));
const diff = execFileSync('git', ['-C', `work/${run}/repo`, 'diff'], { encoding: 'utf8' });
const failed = d.results.filter((r) => r.verdict === 'FAIL');
process.stdout.write(`You are the fix-reviewer droid of Docs That Run. You are read-only: do not edit, create or delete anything.

Repo work copy: work/${run}/repo (read its files to check the claims; read nothing outside it).
Document: ${meta.doc}

Failing steps from a fresh Vercel Sandbox (the verdict is the exit code):
${failed.map((r) => `- ${r.id} \`${r.cmd}\` exit ${r.exit}\n${r.out.map((l) => `    | ${l}`).join('\n')}`).join('\n')}

Proposed diff (git diff of the work copy):
\`\`\`diff
${diff}\`\`\`

Answer PASS only if: the diff touches only the document; every changed line is justified by the evidence or by a file in the repo (cite it); it is the smallest change that should make the failing steps pass; it does not hide the failure. FAIL if any breaks. BLOCKED if you cannot judge.

Last line, exactly: VERDICT: PASS|FAIL|BLOCKED | <one sentence why>
`);
