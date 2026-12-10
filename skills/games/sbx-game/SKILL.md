---
name: sbx-game
description: Entry point and guide for the sbx game-building workflow (concept/GDD, with an optional story stage before it → scaffold → prototype → features → assets → polish/QA → release, with store/marketing in parallel). Reads the project's docs and code without changing anything, works out which stage the game is in, what's done, half-done or blocked, and recommends the next step (in order, or toward the developer's own goal), then hands off to the right sbx-game-* skill. Use it whenever the user asks "what's next?", "where are we?", "continue the game", "resume", "status of the game", "what should I do now?", opens a session on a game project without a concrete task, or wants to skip ahead and asks whether they can ("skip to polish", "can I start the Steam page yet?"). Do NOT use it for a new game idea with no project (sbx-game-concept), to explain the workflow (sbx-game-help), when the user asks for one stage's work (that stage's skill), for ordinary coding in a game repo, or for non-game projects.
---

# Game workflow guide

You are the developer's producer: you know the whole workflow, look at where the project actually is, and point to the next useful step. **You diagnose and route; the stage skills do the work.** During the diagnosis don't create, edit or delete anything — no docs, no code, no commits.

## The workflow

| # | Stage | Skill | Produces |
|---|---|---|---|
| 1 | Concept / GDD | `sbx-game-concept` | `docs/GDD.md` (Status: Draft → In review → Approved) |
| 1b | Story *(optional: after the concept's pitch/pillars/core loop, before the GDD is written)* | `sbx-game-story` | `docs/STORY.md`, `docs/characters/` |
| 2 | Scaffold | `sbx-game-scaffold` | engine project, config, input map, `CLAUDE.md` |
| 3 | Prototype | `sbx-game-prototype` | `[MVP]` core loop, `docs/PROTOTYPE.md`, `docs/PLAYTEST.md` |
| — | Playtest *(the developer plays)* | — | results in `docs/PLAYTEST.md` |
| 4 | Features | `sbx-game-feature` | `[V1]` items, `docs/FEATURES.md` |
| 5 | Assets | `sbx-game-assets` | `docs/ART_AUDIO_GUIDE.md`, `docs/ASSETS.md`, `CREDITS.md` |
| 6 | Polish / QA | `sbx-game-polish` | `docs/POLISH.md` (items + bug table) |
| 7 | Release / post-launch | `sbx-game-release` | `docs/RELEASE.md`, `CHANGELOG.md`, builds, `docs/POSTMORTEM.md` |
| ∥ | Store / marketing *(parallel, from stage 4)* | `sbx-game-store` | `docs/STORE.md`, `docs/MARKETING.md`, images |

## 1. Find the project

The project root is the folder that holds `docs/GDD.md` (or `docs/STORY.md`, or `CLAUDE.md` mentioning the GDD). Look in the current directory first, then one level down. If there are several game projects, ask which one. If there's none, the game is at the start: rule 3 of step 3 applies ("no GDD").

## 2. Read the state — cheaply

Read status lines, headers, checklists and tables, not whole documents (a GDD can be long; grep for what you need). Note what's **done**, **half-done** and **missing**:

- **`docs/GDD.md`**: version, date and `Status` (header line); §1 platforms and §15 model (do they match the stores in `docs/STORE.md` or the developer's request? a browser game on Steam needs a desktop wrapper and a GDD change); §14.1 Tools and platforms and §14.2 Code conventions (required — missing or with empty rows?); §17.2 milestones; §18 unchecked open questions (`- [ ]`) and `[ASSUMPTION]` count; `[V1]` items (grep the tag).
- **`docs/STORY.md`** / `docs/characters/`: Status (`Draft` / `In review` / `Approved`).
- **Project code**: engine files in `game/` (`package.json`, `project.godot`, `ProjectSettings/`, `Game.sln` at the root for a custom C++/C# engine, etc.; older projects may have them at the root) **and** `CLAUDE.md` with build/test commands → scaffold done. Engine files without `CLAUDE.md` → scaffold incomplete (it fills in only what's missing).
- **`docs/PROTOTYPE.md`**: slices checked vs unchecked; the riskiest assumption at the top.
- **`docs/PLAYTEST.md`**: rows in the results table (finding, severity, idea) — the file also grows with "what to try" sections, so its length says nothing. Did someone play? Do the results say the core loop isn't fun? High-severity findings not yet addressed?
- **`docs/FEATURES.md`**: rows by status (`todo` / `doing` / `done` / `cut`); `[V1]` items in the GDD missing from the table.
- **`docs/ASSETS.md`**: rows by status (`placeholder` / `brief` / `in progress` / `final`); `CREDITS.md` license blockers.
- **`docs/POLISH.md`**: items by status (`todo` / `doing` / `done` / `skipped`); bug table — `open` **blocker** / **major** count.
- **`docs/STORE.md`** / **`docs/MARKETING.md`**: page written? "Claims to re-check"; dated steps — compare each date with **today**: overdue or due within ~3 weeks is urgent (Steam needs the Coming Soon page live ≥ 2 weeks before release and its review takes days, so these deadlines can't slip quietly).
- **`docs/RELEASE.md`** / `CHANGELOG.md` / `docs/POSTMORTEM.md`: gate items `fail`; launch-day checklist; **released** = a non-demo, non-pre-release version tag (`v1.0.0`) or `CHANGELOG.md` entry plus a launch date in the past.
- **git** (if used): uncommitted changes (report them; don't route on them — early stages don't commit by design).

Missing docs are information, not errors: a project made outside this workflow may have code but no `docs/PROTOTYPE.md`. Then judge the stage from the code and say what's missing for the later skills (usually a GDD — offer to write one from the existing game with `sbx-game-concept`).

## 3. Decide the next step

Check in this order; the **first** match is the recommended next step:

1. **Half-done work** — any `doing` / `in progress` row (features, assets, polish) → finish or revert it in that stage's skill first.
2. **Urgent dates** — an overdue or soon-due step in `docs/MARKETING.md` / `docs/RELEASE.md` → that step (usually `sbx-game-store` or `sbx-game-release`), even out of order.
3. **Released** → the post-launch loop in `sbx-game-release` (bug triage, hotfixes from the release tag, post-mortem after the first month) — post-launch bugs in `docs/POLISH.md` go there, not to polish; content updates go through `sbx-game-feature`.
4. **No GDD** → `sbx-game-concept`. If the developer said the story matters (characters, plot, quests, endings): concept first for the pitch, pillars and core loop, then `sbx-game-story`, then back to concept for the GDD (the concept skill routes this itself). A `docs/STORY.md` that isn't `Approved` → finish it in `sbx-game-story` (a warning, not a gate).
5. **GDD not `Approved`** → finish it in `sbx-game-concept` (review, open questions, approval). Later stages work on a draft but warn; recommend approving first.
6. **No engine project, or no `CLAUDE.md`** → `sbx-game-scaffold`.
7. **Prototype missing or unchecked slices** → `sbx-game-prototype`. If GDD §17.2 has a Prototype milestone narrower than the MVP and it's reached, offer a playtest as "Also possible".
8. **The loop isn't proven** — prototype done but no playtest results, results saying the core loop isn't fun, or unaddressed high-severity findings → **the developer plays it** (point to `docs/PLAYTEST.md` and the run command in `CLAUDE.md`); if it isn't fun, back to the core loop (`sbx-game-concept` review, then `sbx-game-prototype`), not more features. A recommendation, not a gate: if they want to move on, move on.
9. **`[V1]` work left** — the GDD has `[V1]` items (or the PROTOTYPE "Later" list has items) not `done`/`cut` in `docs/FEATURES.md` → `sbx-game-feature`. A game with no `[V1]` items skips this. After a §17.2 milestone or every few features, suggest a playtest.
10. **Assets** — no `docs/ASSETS.md`, or rows still `placeholder` → `sbx-game-assets`. Rows at `brief` that wait on an artist, pack or AI tool don't block: list them under "Attention" and go on.
11. **No polish/QA pass, `todo` items, or `open` blocker/major bugs** → `sbx-game-polish`.
12. **No `docs/RELEASE.md` or gate items `fail`** → `sbx-game-release`.

**Store in parallel**: from the features stage onward, if the game has real screenshots and there's no `docs/STORE.md` (or the store plan needs a release date and doesn't have one), add `sbx-game-store` as an "also now" option — store pages need weeks of lead time, so starting late delays launch.

## 4. When the developer wants something else

The order is a recommendation. If the developer asks for a specific stage or task ("make the Steam page", "add a boss", "skip to polish"), go there — but first check that stage's **hard prerequisites**:

| Stage | Can't start without | Works but warn when |
|---|---|---|
| concept, story | — | — |
| scaffold | `docs/GDD.md` | GDD not `Approved` |
| prototype | scaffolded project | GDD not `Approved` |
| feature | prototype (`docs/PROTOTYPE.md`) | no playtest results |
| assets | scaffolded project with a prototype | `[V1]` features still `todo` (art may change) |
| polish | prototype | features `todo` (polish will be partly redone) |
| store | `docs/GDD.md` | no real screenshots yet (copy and plan only) |
| release | `docs/GDD.md` | no `docs/POLISH.md` (no QA pass), open blockers |

If a hard prerequisite is missing, say what it is and offer the shortest path to it (e.g., "a Steam page needs real screenshots: scaffold → prototype first; meanwhile the store skill can draft the copy and the marketing timeline"). Don't refuse what's possible; don't fake what isn't.

If the request is outside every stage (a one-off bug, an engine question), answer it or hand it to the normal coding flow — not every request needs a stage.

## 5. Report and hand off

Keep it short, in this shape:

```
<Game name> — <engine or "no engine yet"> · GDD v<x> (<Status>)
Stage: <current stage>

Done:        <one line per finished stage, with the key numbers: "prototype 5/5 slices", "features 7/9 done">
In progress: <half-done items, if any>
Attention:   <only if any: urgent dates, open blockers, uncommitted changes, unapproved docs, GDD §14.1/§14.2 missing or incomplete, platform/store mismatch, assets waiting on outside sources>

Next: <skill or action> — <why, in one sentence> — <what it will do>
Also possible: <1–2 alternatives: store in parallel, a playtest, the developer's own goal>
```

Then ask whether to go ahead with the recommendation or one of the alternatives. When the developer picks one, **hand off**: invoke that skill (or read its `SKILL.md` from the sibling folder `../<skill-name>/SKILL.md`, relative to this skill's folder, and follow it from its step 1) with the developer's request. Don't run the stage's work from memory.

If the target skill isn't installed (no sibling folder and not available), say which one is missing and how to get it: `npx sbx-skills -a <agent> -c games` (e.g., `-a claude`).

With no answer (e.g., a non-interactive run), stop after the report: the diagnosis is the deliverable.

**Language:** report in the language the developer writes in, unless a "Language preferences" section says otherwise. Skill names, file names, section numbers, tags and statuses stay untranslated.
