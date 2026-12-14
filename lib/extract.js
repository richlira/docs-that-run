// Markdown -> steps. Every command line inside a shell code fence is one step, in order.
// No model involved. Works in Node and in the browser.
import { blockedReason } from './classify.js';

const SHELL = new Set(['', 'bash', 'sh', 'shell', 'console', 'zsh', 'terminal']);

export function extract(markdown, file = 'README.md') {
  const lines = String(markdown).split('\n');
  const steps = [];
  let fence = null; // { lang }
  let cont = null;
  lines.forEach((raw, i) => {
    const line = raw.replace(/\r$/, '');
    const m = line.match(/^\s*(```+|~~~+)\s*([\w-]*)/);
    if (m) {
      if (!fence) { fence = { mark: m[1], lang: m[2].toLowerCase() }; return; }
      if (line.trim().startsWith(fence.mark)) { fence = null; cont = null; return; }
    }
    if (!fence || !SHELL.has(fence.lang)) return;
    let cmd = line.trim();
    if (!cmd || cmd.startsWith('#')) return;
    if (fence.lang === 'console') { if (!cmd.startsWith('$ ')) return; }
    cmd = cmd.replace(/^\$\s+/, '');
    if (cont) { cont.cmd += ' ' + cmd.replace(/\\$/, '').trim(); if (!cmd.endsWith('\\')) cont = null; return; }
    const step = { id: `S${steps.length + 1}`, src: `${file}:${i + 1}`, cmd: cmd.replace(/\\$/, '').trim() };
    const b = blockedReason(step.cmd);
    if (b) step.blocked = b;
    steps.push(step);
    if (cmd.endsWith('\\')) cont = step;
  });
  return steps;
}
