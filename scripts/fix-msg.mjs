// node scripts/fix-msg.mjs <run> worker|review  -> Board message for station 4 (fix) or 5 (review), from droid's stream-json and git diff
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [run, kind] = process.argv.slice(2);
const lines = readFileSync(`work/${run}/${kind}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const done = lines.find((e) => e.type === 'completion') || {};
const text = String(done.finalText || done.result || '');
const u = done.usage || {};
const tokens = (u.input_tokens || 0) + (u.output_tokens || 0);
const tools = lines.filter((e) => e.type === 'tool_call').length;
const model = 'claude-sonnet-5-5 · Vercel AI Gateway';
const ts = new Date().toISOString();
const emit = (human, estacion, estado, detalle) => process.stdout.write(`${human}\n\n\`\`\`json\n${JSON.stringify({ run, estacion, paso: null, estado, detalle, ts }).replace(/`/g, "\\u0060")}\n\`\`\`\n`);
if (kind === 'worker') {
  const m = text.match(/DECISION:\s*(fix|no_fix)\s*\|\s*(.+)\s*$/m);
  const diff = execFileSync('git', ['-C', `work/${run}/repo`, 'diff'], { encoding: 'utf8' });
  const files = execFileSync('git', ['-C', `work/${run}/repo`, 'diff', '--name-only'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const meta = JSON.parse(readFileSync(`runs/${run}/meta.json`, 'utf8'));
  if (!m) { console.error('no DECISION line'); process.exit(1); }
  if (m[1] === 'fix') {
    if (!files.length || files.some((f) => f !== meta.doc)) { console.error(`diff touches ${files.join(',') || 'nothing'}: refused`); process.exit(1); }
    emit(`Factory Droid proposes ${diff.split('\n').filter((l) => /^[+-][^+-]/.test(l)).length} changed lines in ${meta.doc}, no code touched (${tools} tool calls, ${tokens.toLocaleString('en-US')} tokens): ${m[2]}`, 4, 'done', { model, diff, files, tokens, tools, summary: m[2], session: done.session_id });
  } else {
    if (files.length) { console.error(`no_fix but diff touches ${files.join(',')}: refused`); process.exit(1); }
    emit(`Factory Droid stops without a diff: ${m[2]}`, 4, 'stop', { model, reason: m[2], evidence: m[2], tokens, tools, session: done.session_id });
  }
} else {
  const m = text.match(/VERDICT:\s*(PASS|FAIL|BLOCKED)\s*\|\s*(.+)\s*$/m);
  if (!m) { console.error('no VERDICT line'); process.exit(1); }
  emit(`Reviewer droid, read-only: ${m[1]}. ${m[2]}`, 5, 'done', { verdict: m[1], reason: m[2], tokens, tools, model, session: done.session_id });
}
