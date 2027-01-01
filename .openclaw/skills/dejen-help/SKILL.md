---
name: dejen-help
description: "Quick reference for dejen's modes, skills, and commands. One-shot display."
homepage: https://github.com/Nati17-onal/ponytail
license: MIT
---

# Dejen Help

Display this reference card when invoked. One-shot, do NOT change mode,
write flag files, or persist anything.

## Levels

| Level | Trigger | What change |
|-------|---------|-------------|
| **Lite** | `/dejen lite` | Build what was asked, name the smaller option in one line. |
| **Full** | `/dejen` | The smallest complete change, a check where the logic needs one, and a reply that names what was skipped and any risk. Default. |
| **Ultra** | `/dejen ultra` | Also questions the request and pushes back before building. |

Level sticks until changed or session end.

## Skills

| Skill | Trigger | What it does |
|-------|---------|--------------|
| **dejen** | `/dejen` | Lazy mode itself: least new code, clear replies that name skipped work and risks. |
| **dejen-review** | `/dejen-review` | Quality review of a diff: bugs, security, load, missing tests, speed, what to cut. Each finding says what goes wrong and how to fix it. |
| **dejen-audit** | `/dejen-audit` | The same quality review for the whole repo, ranked. |
| **dejen-debt** | `/dejen-debt` | Harvest `shortcut:` comments into a tracked ledger. |
| **dejen-gain** | `/dejen-gain` | Measured-impact scoreboard: less code, less cost, more speed. |
| **dejen-task-to-pr** | `/dejen-task-to-pr` | A task in, a reviewed GitHub PR out: code, PR, then review rounds until nothing is left. Runs only when you call it. |
| **dejen-help** | `/dejen-help` | This card. |

In Codex CLI and the IDE extension, invoke skills with `$dejen:dejen`,
`$dejen:dejen-review`, or `$dejen:dejen-help`. Claude Code and OpenCode use the
slash-command forms above (OpenCode ships them all as slash commands).

## Deactivate

Say "stop dejen" or "normal mode". Resume anytime with `/dejen`.
`/dejen off` also works.

## Band (Claude Code)

`/dejen band` hides the band above the prompt, the same command brings it back.
`/dejen band on` and `/dejen band off` set it directly. The level stays.
`/dejen band import` adds your past Claude Code sessions (cost, agent time, tokens) to the board.

## Configure Default Mode

Default mode = `full`, auto-active every session. Change it:

**Environment variable** (highest priority):
```bash
export DEJEN_DEFAULT_MODE=ultra
```

**Config file** (`~/.config/dejen/config.json`, Windows: `%APPDATA%\dejen\config.json`):
```json
{ "defaultMode": "lite" }
```

Set `"off"` to disable auto-activation on session start, activate manually
with `/dejen` when wanted.

Resolution: env var > config file > `full`.

## Update

Enable auto-update once: open `/plugin`, go to Marketplaces, pick dejen, Enable auto-update. Claude Code then pulls new versions at startup (run `/reload-plugins` when it prompts). Manual refresh: `/plugin marketplace update dejen` then `/reload-plugins`.

If `/plugin` is not recognized, your Claude Code is out of date. Update it (`npm install -g @anthropic-ai/claude-code@latest`, or `brew upgrade claude-code`) and restart. Other hosts use their own update flow.

## More

Full docs + examples: https://github.com/Nati17-onal/ponytail
