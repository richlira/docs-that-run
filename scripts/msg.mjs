// Builds the text of one Board message: a human line + a ```json block {run, estacion, paso, estado, detalle, ts}.
// node scripts/msg.mjs steps   <run>
// node scripts/msg.mjs results <run> <sandboxId> [rerun]
// node scripts/msg.mjs counts  <run>
// node scripts/msg.mjs raw     <run> <estacion> <estado> '<detalle json>' '<human line>' [paso]
import { readFileSync } from 'node:fs';
const [mode, run, ...rest] = process.argv.slice(2);
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const out = (human, estacion, estado, detalle, paso = null) => {
  const ev = { run, estacion, paso, estado, detalle, ts: new Date().toISOString() };
  process.stdout.write(`${human}\n\n\`\`\`json\n${JSON.stringify(ev).replace(/`/g, "\\u0060")}\n\`\`\`\n`);
};
if (mode === 'steps') {
  const steps = read(`runs/${run}/steps.json`);
  const b = steps.filter((s) => s.blocked).length;
  out(`${steps.length} steps extracted from the README by code, no model. ${b} marked BLOCKED by fixed rules before running.`, 1, 'done', { steps });
} else if (mode === 'results') {
  const [sandbox, rerun] = rest;
  const d = read(`runs/${run}/results.json`);
  const results = d.results.map(({ id, src, cmd, verdict, exit, ms, out }) => ({ id, src, cmd, verdict, exit, ms, out }));
  const c = d.counts;
  const human = rerun
    ? `Re-run in a fresh Sandbox with the patched README: ${c.PASS} PASS, ${c.FAIL} FAIL, ${c.BLOCKED} BLOCKED.`
    : `Ran ${results.length} steps in one shell on a fresh Sandbox (${d.machine.os}, Node ${d.machine.node}): ${c.PASS} PASS, ${c.FAIL} FAIL, ${c.BLOCKED} BLOCKED.`;
  out(human, rerun ? 6 : 2, 'done', { sandbox, machine: d.machine, results, counts: c });
} else if (mode === 'counts') {
  const d = read(`runs/${run}/results.json`);
  const sha = readFileSync(`runs/${run}/results.json.sha256`, 'utf8').trim();
  out(`results.json written inside the Sandbox and its sha256 verified on our side: ${sha.slice(0, 12)}. ${d.counts.PASS} PASS, ${d.counts.FAIL} FAIL, ${d.counts.BLOCKED} BLOCKED.`, 3, 'done', { counts: d.counts, sha256: sha });
} else if (mode === 'raw') {
  const [est, estado, det, human, paso] = rest;
  out(human, Number(est), estado, JSON.parse(det), paso || null);
} else { console.error('mode?'); process.exit(1); }
