---
name: doc-fix
description: Propose the smallest change to a README or docs page so that its failing steps pass on a clean machine, citing the evidence. Use when Docs That Run hands you failing steps.
---

# doc-fix

You get: the document path inside a work copy of a repo, the failing steps (command, exit code, the last
lines of output from a fresh Vercel Sandbox) and the steps that passed.

1. For each failing step, find the cause in the evidence and in the repo itself (`package.json`,
   the CLI's `--help` text or source, the script the step calls). Quote the line that proves it.
2. Decide who is wrong:
   - **The document is stale or incomplete** (renamed script or flag, a missing install step, a missing
     prerequisite): edit the document. Change as few lines as possible. Keep the author's wording and
     formatting. Do not add new sections, badges or explanations beyond one short sentence if needed.
   - **The document is right and the code is wrong** (the README states the intended behavior and the
     code breaks it, e.g. a test that fails because of a bug): change NOTHING. Say which file and line
     are wrong.
3. Never edit code, tests, `package.json` or any file other than the document.
4. Last line of your answer, exactly one of:
   - `DECISION: fix | <one sentence: what changed and why, citing the evidence>`
   - `DECISION: no_fix | <one sentence: document is right, the code is wrong at <file:line>>`
