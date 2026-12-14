// Fixed rules that decide BLOCKED before anything runs. No model involved.
// Works in Node and in the browser (no imports).

const RULES = [
  { id: 'placeholder', why: 'has a placeholder you must fill in', test: (c) => /<[A-Za-z][\w .-]*>|\[(?:project|team|token|key|your[\w -]*)\]|\bYOUR_[A-Z_]+\b/i.test(c) },
  { id: 'login', why: 'is an interactive login', test: (c) => /(^|\s|\/)(npm|yarn|pnpm|vercel|gh|droid|docker|firebase|heroku|wrangler|npx\s+\S+)\s+(auth\s+)?login\b/.test(c) || /\blogin\s*$/.test(c) },
  { id: 'secret', why: 'needs a credential or a session', test: (c) => /\$\{?[A-Z_]*(TOKEN|SECRET|API_KEY|PASSWORD)\}?/.test(c) && !/^export\s/.test(c) },
  { id: 'interactive', why: 'opens an interactive program', test: (c) => /^(vim|vi|nano|emacs|less|more|top|htop|ssh)\b/.test(c) || /\b(npm|pnpm|yarn|bun)\s+(run\s+)?(dev|start|serve)\b/.test(c) },
];

export function blockedReason(cmd) {
  const c = String(cmd).trim();
  for (const r of RULES) if (r.test(c)) return { rule: r.id, why: `BLOCKED: this step ${r.why}` };
  return null;
}

export function verdict({ blocked, exit }) {
  if (blocked) return 'BLOCKED';
  return exit === 0 ? 'PASS' : 'FAIL';
}

export const RULE_IDS = RULES.map((r) => r.id);
