# AGENTS.md · Docs That Run

Docs That Run checks a README by running it. A director (a Claude Code session) extracts every shell
step with code, runs them in order in one shell on a fresh Vercel Sandbox, and records PASS, FAIL or
BLOCKED from the exit code. No model decides a verdict.

Agents here are Factory Droids, launched with `droid exec`:

- **Worker** (`--auto low`, skill `doc-fix`): gets one failing run and proposes the smallest change to
  the document that makes the failing steps pass. It edits only the document inside the work copy it is
  given. If the document is right and the code is wrong, it says so and changes nothing.
- **Reviewer** (`fix-reviewer`, read-only): gets the step, the evidence and the diff, and answers
  PASS, FAIL or BLOCKED.

A fix only counts after the patched README runs green on a new Sandbox. A person approves the diff.

Rules for every agent:
- Read and edit only the paths the prompt names. Never read `SPEC.md`, `spec-fuente.html` or anything
  outside this folder.
- Never touch code to make a document pass. Never add credentials, tokens or private data anywhere.
- End with the exact last line the prompt asks for.
