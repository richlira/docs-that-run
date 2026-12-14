// node scripts/worker-prompt.mjs <run>  -> prompt for the Factory worker (doc-fix), built from results.json
import { readFileSync } from 'node:fs';
const run = process.argv[2];
const d = JSON.parse(readFileSync(`runs/${run}/results.json`, 'utf8'));
const meta = JSON.parse(readFileSync(`runs/${run}/meta.json`, 'utf8'));
const fmt = (r) => `- ${r.id} (${r.src}) \`${r.cmd}\` -> ${r.verdict}${r.exit === null ? '' : `, exit ${r.exit}`}\n${r.out.map((l) => `    | ${l}`).join('\n')}`;
const failed = d.results.filter((r) => r.verdict === 'FAIL');
const rest = d.results.filter((r) => r.verdict !== 'FAIL');
process.stdout.write(`Use the doc-fix skill.

Docs That Run followed ${meta.doc} of ${meta.repo} (commit ${String(meta.sha).slice(0, 7)}) step by step, in one shell, on a fresh Vercel Sandbox (${d.machine.os}, Node ${d.machine.node}). The verdict of each step is its exit code.

Work copy of the repo (the only place you may read or edit): work/${run}/repo
Document: work/${run}/repo/${meta.doc}
The repo was cloned into the working directory and then \`cd\`'d into, exactly as the README says.

Failing steps, with the real output from the Sandbox:
${failed.map(fmt).join('\n')}

Steps that passed or were BLOCKED by fixed rules (do not change them):
${rest.map((r) => `- ${r.id} \`${r.cmd}\` -> ${r.verdict}`).join('\n')}

Find the cause of each failure in the evidence and in the files of work/${run}/repo. If the document is stale, edit ONLY work/${run}/repo/${meta.doc} with the smallest change. If the document is right and the code is wrong, change nothing and say where the code is wrong. Do not read anything outside work/${run}/repo. Do not run npm install or any network command.

End with exactly one line:
DECISION: fix | <what changed and why, citing the evidence>
or
DECISION: no_fix | <the document is right; the code is wrong at file:line>
`);
