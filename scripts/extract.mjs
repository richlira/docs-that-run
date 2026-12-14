// node scripts/extract.mjs <README path> <runId> [repoUrl] [sha]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename } from 'node:path';
import { extract } from '../lib/extract.js';
const [file, run, repo, sha] = process.argv.slice(2);
const steps = extract(readFileSync(file, 'utf8'), basename(file));
mkdirSync(`runs/${run}`, { recursive: true });
writeFileSync(`runs/${run}/steps.json`, JSON.stringify(steps, null, 2));
writeFileSync(`runs/${run}/meta.json`, JSON.stringify({ run, repo: repo || null, sha: sha || null, doc: basename(file) }, null, 2));
console.log(`${steps.length} steps -> runs/${run}/steps.json`);
for (const s of steps) console.log(`${s.id}  ${s.src.padEnd(14)} ${s.blocked ? 'BLOCKED ' : '        '}${s.cmd}`);
