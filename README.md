<h1 align="center">
  <a href="https://docs-that-run.vercel.app"><img src="docs/banner.png" width="880" alt="Docs That Run. Your documentation, run on a clean machine. Factory x Vercel."></a>
</h1>

<p align="center">
  <a href="https://docs-that-run.vercel.app"><img src="https://img.shields.io/badge/live_report-docs--that--run.vercel.app-D97757?logo=vercel&logoColor=white" alt="Live report"></a>
  <a href="https://vercel.com/docs/vercel-sandbox"><img src="https://img.shields.io/badge/runs_on-Vercel_Sandbox-141413?logo=vercel&logoColor=white" alt="Runs on Vercel Sandbox"></a>
  <a href="https://factory.ai"><img src="https://img.shields.io/badge/fixes_by-Factory_Droids-141413" alt="Fixes by Factory Droids"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A522-2F6B3A" alt="Node 22 or later">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5A5550" alt="MIT license"></a>
</p>

Docs That Run takes every shell step in a README, runs them in order in one shell on a fresh
[Vercel Sandbox](https://vercel.com/docs/vercel-sandbox), and records PASS, FAIL or BLOCKED from the exit
code. No model decides a verdict. When a step fails, a [Factory](https://factory.ai) Droid proposes the
smallest change to the document, a read-only Droid reviews it, and the patched README runs again on a new
Sandbox. A fix only counts if that re-run is green, and a person approves the diff before any PR is opened.
One [Vercel Board](https://vercel.com/docs/board) task carries each run from intake to approval, and the
report page reads that task's thread.

<p align="center">
  <a href="https://docs-that-run.vercel.app"><img src="docs/demo.gif" width="880" alt="Replay of the real run on richlira/muse-charm-skill: five steps fail on a clean Sandbox, a Factory Droid proposes a one-line fix, the re-run is 9 of 9 green and a PR is opened after a person approves."></a>
  <br>
  <sub>The real run on <code>richlira/muse-charm-skill</code>: ten minutes on Vercel, as the report page replays it.</sub>
</p>

Live report: https://docs-that-run.vercel.app

Built for Sleigh the Backlog (Vercel x Factory), December 13, 2026.

## Runs so far

| Repo | Result | What happened |
|---|---|---|
| [richlira/muse-charm-skill](https://github.com/richlira/muse-charm-skill) | 4 PASS, 5 FAIL, then 9 of 9 PASS | Chromium could not start on a clean machine (`libglib-2.0.so.0` missing). The Droid added `--with-deps` to the install step. [PR #1](https://github.com/richlira/muse-charm-skill/pull/1) |
| [richlira/dtr-sample-red](https://github.com/richlira/dtr-sample-red) (fixture) | 3 PASS, 2 FAIL, then 5 of 5 PASS | Stale script name and a renamed flag. [PR #1](https://github.com/richlira/dtr-sample-red/pull/1) |
| [richlira/dtr-sample-green](https://github.com/richlira/dtr-sample-green) (fixture) | 4 PASS | Nothing to fix, no Droid started |
| [richlira/dtr-sample-mixed](https://github.com/richlira/dtr-sample-mixed) (fixture) | 2 PASS, 1 FAIL, 2 BLOCKED | A placeholder key and `npm login` are BLOCKED. The Droid stopped without a diff: the README is right and the code is wrong |

## The report page

Three panels, one per question: what ran, what the Board thread says, and what changed.

![Mid-run: S3 to S7 fail on a clean Sandbox and a Factory Droid is reading the error](docs/board-fix.png)

**Documentation steps** lists every step with the file and line it came from, its verdict and its time.
Pick one to see its output: here S3 crashed with exit 127 because `libglib-2.0.so.0` is missing on a clean
machine. **Live** is the task's thread on Vercel Board, one message per station. **Fix proposed by Factory**
fills in once the Droid has a diff.

![Done: 9 of 9 PASS after the re-run, the one-line diff, the reviewer's answer and the PR link](docs/board-done.png)

When the run ends, the third panel holds the diff, the read-only reviewer's answer, the re-run result, the
person's approval and the pull request. **Replay** plays the run again at demo speed, and **Sample** plays a
made-up run on fixture data.

<details>
<summary>Holiday theme</summary>
<br>

<img src="docs/board-holiday.png" alt="The same board in the holiday theme: terracotta background, snow, and Clawd in a Santa hat">

</details>

## How a run works

1. **Intake.** A Board task: "Check README of `<repo>` @ `<sha>`".
2. **Steps.** `lib/extract.js` pulls every command from the shell code blocks. `lib/classify.js` marks a step
   BLOCKED before running when it has a placeholder, a login, a secret or an interactive program.
3. **Clean machine.** `sandbox/runner.mjs` runs inside a new Sandbox, one step after another in a single
   shell (cwd and exported variables carry over), with stdin closed and a timeout. It writes
   `results.json` and its sha256.
4. **Results.** The director copies `results.json` back and checks the sha256 before anything is posted.
5. **Fix.** A Factory Droid (`droid exec --auto low`, skill `.factory/skills/doc-fix`) edits only the README
   in a work copy, or stops and says the code is wrong.
6. **Review.** A read-only Droid (`.factory/droids/fix-reviewer.md`) answers PASS, FAIL or BLOCKED.
7. **Re-run.** The patched README runs on a new Sandbox. Only exit codes count.
8. **Approval.** A person approves the diff.
9. **PR.** The branch is pushed and the PR links the report.

Every station posts one message to the Board thread: a line for people and a JSON block for the page.

## The pieces

| Path | What it does |
|---|---|
| `lib/extract.js`, `lib/classify.js` | Steps from Markdown, and the fixed BLOCKED rules |
| `sandbox/runner.mjs` | Runs the steps inside the Sandbox and writes `results.json` |
| `scripts/` | Pack steps for the Sandbox, unpack and verify results, build Board messages and Droid prompts |
| `.factory/` | The `doc-fix` skill for the worker Droid and the read-only `fix-reviewer` Droid |
| `web/` | The report page and `api/thread.js`, which reads the task's thread from Vercel Board |
| `runs/` | `steps.json`, `results.json` and sha256 of every run above |
| `docs/` | The banner, screenshots and demo GIF in this README. `banner.html` is the banner's source |

The director that drives a run is a Claude Code session using the Vercel MCP server (Sandbox, Board,
deployment) and `droid exec` with models served by Vercel AI Gateway.

## Check the recorded results

Requires Node 22 or later.

```
git clone https://github.com/richlira/docs-that-run
cd docs-that-run
npm test
```

`npm test` recomputes the sha256 of the recorded `results.json` files and compares it with the one
written inside the Sandbox.

## License

MIT
