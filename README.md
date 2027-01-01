<h1 align="center">ደጀን (Dejen)</h1>

<p align="center">
  <em>The best code is the code you never wrote.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-111111?style=flat-square" alt="MIT license">
</p>

> Dejen is based on [Ponytail](https://github.com/DietrichGebert/ponytail) by [DietrichGebert](https://github.com/DietrichGebert), used under the [MIT License](LICENSE). It is a separate copy, not an official Ponytail release, and is not affiliated with or endorsed by its author.

**በአማርኛ፦** ደጀን ለClaude Code እና ለሌሎች የAI ኮድ ረዳቶች የሚሆን plugin ነው። ረዳቱ ሥራውን ሙሉ በሙሉ የሚፈታውን ትንሹን ኮድ ብቻ እንዲጽፍ ያደርጋል፤ ደህንነትን፣ የግቤት ማረጋገጫን እና የስህተት አያያዝን ግን አይቀንስም። በDietrichGebert [Ponytail](https://github.com/DietrichGebert/ponytail) ላይ የተመሰረተ ነው።

Dejen makes your AI agent work like a senior developer who writes only what the task needs: reuse what is already there, prefer the standard library and the platform, and write the minimum when nothing else fits. It never cuts validation, error handling, security, or accessibility.

## How it works

<p align="center">
  <img src="assets/v5/ladder.png" width="880" alt="Before writing code, stop at the first rung that holds: 1 does this need to exist, 2 already in this codebase, 3 does the standard library do it, 4 a native platform feature, 5 an installed dependency, 6 can it be one line, 7 only then the minimum that works, plus one small test if it has logic.">
</p>

The ladder runs *after* it understands the problem, not instead of it: it reads the code the change touches and traces the real flow before picking a rung. Lazy about the solution, never about reading.

Lazy, not negligent: trust-boundary validation, data-loss handling, security, and accessibility are never on the chopping block.

Logic with a branch, a loop, a parser, money or security leaves one small test behind. Every reply ends with what was skipped or not checked and any risk you should know.

## Install

**Claude Code**, as two separate prompts:

```
/plugin marketplace add Nati17-onal/ponytail
```
```
/plugin install dejen@dejen
```

**Codex:**

```bash
codex plugin marketplace add Nati17-onal/ponytail
codex plugin add dejen@dejen
```

Then open `/hooks` in Codex, trust its two lifecycle hooks, and start a new thread.

**Any other agent:** copy [`AGENTS.md`](AGENTS.md) into your project, or ask your agent to install [`skills/dejen/SKILL.md`](skills/dejen/SKILL.md) as a skill. Step by step for Copilot, Cursor, OpenCode, Gemini and the rest: **[INSTALL.md](INSTALL.md)**.

Active every session. Startup and mode-change text shows the current mode.

**Already have Ponytail installed?** Remove it first (`/plugin remove ponytail`), so the two don't both load their rules. Dejen keeps its own settings and board in `~/.config/dejen/`; it does not read `~/.config/ponytail/`.

## Commands

| Command | What it does |
|---------|--------------|
| `/dejen [lite \| full \| ultra \| off]` | Set the intensity, or turn it off. No argument switches dejen on at the default level if it is off, and otherwise reports the current level. |
| `/dejen band [on \| off]` | Claude Code only: hide or show the band above the prompt. No argument switches it. The level stays. |
| `/dejen band import` | Claude Code only: add your past Claude Code sessions to the board, with their cost, agent time and tokens. |
| `/dejen-review` | Review the current diff like the senior dev who gets paged when it breaks: bugs, security, real load, risky code without a test, slow paths, and what to cut. Each finding says what the code does, what goes wrong, how to fix it, and what happens if you don't. Name a target in plain words to narrow or widen it: `uncommitted`, `staged`, `branch`, or a PR link. |
| `/dejen-audit` | The same check for the whole repo, most important first. |
| `/dejen-debt` | Harvest the `shortcut:` comments you've deferred into a ledger, so "later" doesn't become "never". |
| `/dejen-gain` | Show the measured impact scoreboard (less code, less cost, more speed) from the benchmark. |
| `/dejen-task-to-pr` | Turn a task (a ticket, an issue or plain text) into a GitHub PR, then review it in rounds: each round a fresh reviewer posts inline comments, which get fixed, answered and resolved, until a round finds nothing. Never merges. Runs only when you call it. |
| `/dejen-help` | Quick reference for the commands above. |

Commands need a skill-capable host (Claude Code, Codex, Devin CLI, OpenCode, Gemini, Antigravity CLI, pi, Hermes Agent, Qoder, Grok Build). In Codex CLI and the IDE extension they're skills under the plugin's namespace; invoke with `$dejen:dejen-review`. Cursor with the [hooks](INSTALL.md#cursor) gets `/dejen` level switching only, typed as a plain message. The instruction-only adapters (Cursor's rule file, Windsurf, Cline, Copilot, Kiro, Antigravity's `AGENTS.md` fallback) load the always-on ruleset without the commands.

## Review and audit

`/dejen-review` reads the code your change touches, not just the diff, and checks bugs, security, real load, missing tests, speed, and what to cut. Each finding says what the code does, what goes wrong, how to fix it, and what happens if you don't.

`/dejen-audit` runs the same checks on the whole repo. It maps the code first, then ranks what it finds and tells you what to fix first.

## Task to PR

`/dejen-task-to-pr` takes a task (a ticket, an issue, or requirements you discussed with the agent) and brings back a reviewed PR. It restates the plan and waits for your go. Then it works in its own worktree and branch, so you can run several tasks in the same project at once, writes the code and the tests, and opens the PR. In every round a fresh reviewer reads the whole PR and posts inline comments, and the agent fixes, answers and resolves each one. Rejected findings go to the next reviewer with the reason, so they don't come back. The loop stops when a reviewer finds nothing, and after round 10 it asks you. It never merges, that part is yours.

## The band

<p align="center">
  <img src="assets/band/band.png" width="880" alt="The dejen band in Claude Code, above the prompt. Detail mode: cost $23.80, last turn $1.14, average $0.72 per turn; 56.7M tokens, 168k output, 33 turns; agent time 52m 14s; reuse 71%, 5 used, 2 new; tests passed after the last change. Compact mode shows the same in one line.">
</p>

In Claude Code, dejen now shows a band above the prompt: what the current task costs, how many tokens and how much agent time it used, how often it reused existing code instead of writing new code, and whether the tests passed after the last change. Its buttons switch the level, run `/dejen-review` or `/dejen-audit`, copy the task as Markdown, and fold the band into one line. Don't want it? `/dejen band` hides it, the same command brings it back. Needs Claude Code 2.1.290 or later, in the terminal or the desktop app. It does not show in the VS Code chat panel, cloud sessions or `claude -p`.

**Board** opens a local dashboard. Expand a project in the sidebar, then expand a chat to see its side chats, subagents and linked benchmark series. Select a name to show its numbers and chart. When an older save cannot account for a subagent, the board labels its usage “From the subagent log”. These details leave the saved thread totals unchanged, even on resume. Subagents have no separate bill. When a project move left several snapshots, the board counts the one with the most turns, then the most tokens.

Dejen uses the first turn's origin and Claude Desktop's session links to identify chats. Recorded benchmark series and standalone automated runs have their own sections. Sessions without enough information stay under **Unassigned**. **All activity** includes every recorded session. The board keeps a local index alongside the CSVs in `~/.config/dejen/band/`. `/dejen band import` adds past Claude Code sessions.

The local board uses full session IDs for new entries. When local recording is on, resuming an older entry matches its eight-character prefix and start time and claims it under the full ID before restoring its totals. During history import, an old prefix can still hide another session with the same prefix. Older plugin versions can display full-ID entries but need the old key to resume them.

## Numbers

These were measured by the original project on **Ponytail 5**, not re-run for Dejen: Claude Code with and without the skill, 39 tasks, Opus 5.5, 5 runs each.

| | vs. no skill |
|---|---|
| Lines of code | -53% |
| Output tokens | -45% |
| Cost | -26% |
| Time | -41% |
| Risky logic shipped with a test | 98% (no skill: 68%) |

Method, per-task tables and limits: [benchmarks/results/2026-10-07-agentic.md](benchmarks/results/2026-10-07-agentic.md). Before and after examples, also from the original: [examples/](examples/).

## The prompt

Dejen is one prompt: [`skills/dejen/SKILL.md`](skills/dejen/SKILL.md). The compact version, for agents that read a rules file, is [`AGENTS.md`](AGENTS.md). Everything else in this repo loads that prompt into different agents.

## FAQ

**Does it need a config file?**
No. An optional `~/.config/dejen/config.json` or `DEJEN_DEFAULT_MODE` env var can set the default level, but nothing is required.

**Why does it write `shortcut:` comments?**
They mark a deliberate shortcut and when to revisit it, and `/dejen-debt` collects them into a ledger. Want another word, or none? Say so in your project's `CLAUDE.md` or `AGENTS.md`, then run `/dejen-debt <your word>`.

**What if I really need the 120-line cache class?**
Insist and it builds it.

**Does it scale?**
The code you never wrote scales infinitely. Zero bugs, zero CVEs, 100% uptime since forever.

**Why "Dejen"?**
ደጀን is Amharic for the support that stands behind you.

## Credits and license

Dejen is based on [Ponytail](https://github.com/DietrichGebert/ponytail), copyright (c) 2026 DietrichGebert. Both are under the [MIT License](LICENSE); keep that file and its copyright notice in any copy you share.
