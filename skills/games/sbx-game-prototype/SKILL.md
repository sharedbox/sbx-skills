---
name: sbx-game-prototype
description: Builds the playable prototype of a game — the [MVP] core loop from the approved GDD — inside the project set up by sbx-game-scaffold, in small playable slices, with game logic unit-tested against the GDD's acceptance criteria, numbers read from config, input read by Action ID and placeholder art; verifies each slice runs and produces a playtest guide so the developer can judge whether the loop is fun. This is the stage after the scaffold in the game-building workflow and before adding the remaining features. Use it whenever the user wants to prototype, build the first playable, implement the core loop or MVP of a game they've designed — e.g. "let's build the prototype", "implement the MVP", "make the first playable" — in any engine. Do NOT use it to design the game, to set up a project from scratch (use sbx-game-scaffold), for V1/post-MVP features, polish, or for fixing an isolated bug.
---

# Game prototype (MVP core loop)

The prototype answers one question: **is the core loop fun?** Everything here serves that. You implement the GDD's `[MVP]` items — and nothing else — fast enough that the developer can play it, with code solid enough that later stages build on it instead of rewriting it.

Two things pull against each other and both matter:
- **Speed and scope:** placeholder shapes, no polish, no `[V1]`/`[FUTURE]` items. Every hour spent on things the playtest doesn't need delays the answer.
- **Foundations:** logic in the pure layer with tests, numbers in config, input by Action ID. These cost little now and are what let the next stages tune and extend the game without rewrites.

## 1. Read the inputs

- **`CLAUDE.md`** at the project root (written by `sbx-game-scaffold`): engine, commands, folder map, conventions. Follow it. If there's no scaffolded project, stop and suggest `sbx-game-scaffold`.
- **`docs/GDD.md`** — if Status isn't `Approved`, warn (and continue if the developer can't answer). What you need:
  - **§3** pillars and anti-pillars — the tie-breaker for any decision the GDD doesn't settle.
  - **§4** loops, flow and win/lose conditions.
  - **§1** units & conventions (for physics/movement glue); **§6** controls and Action IDs.
  - **§5** every `[MVP]` mechanic: rules, parameters, edge cases, **acceptance criteria**. §5.1 global systems (physics, combat/damage, camera, randomness).
  - **§7** `[MVP]` entities, including **AI state tables**.
  - **§8** `[MVP]` levels; **§9** `[MVP]` progression/economy/saving; **§11** HUD.
  - **§17.1** MVP list and its **"done" criterion**; **§17.2** roadmap — the **Prototype** row (content + exit criterion) can be narrower than the MVP; **§19** what playtests should validate.
- **`docs/STORY.md`** only for story beats tagged `[MVP]` that the loop needs (usually few or none — story content mostly comes later).
- **The config files** — check they hold every parameter you'll need; add missing ones there (with `_source` and an `[ASSUMPTION]` note), never as literals in code.

## 2. Plan the slices → `docs/PROTOTYPE.md`

Split the MVP into **vertical slices**, each one playable on its own and adding to the last:

1. **Smallest loop that can be won or lost**: the player's core verb, one obstacle/enemy, the lose condition, the win/end condition, minimal HUD. This alone often tells you whether the idea works.
   - **Riskiest assumption first.** Before planning, name the one thing most likely to make the game not work (from GDD §18 risks, or your own read: "aiming while moving feels good", "the day shop gives real choices", "the physics puzzle is solvable but not trivial"). Make sure slice 1 — or slice 2 at the latest — puts it in the player's hands, even if an easier part of the MVP would be quicker to build. Write it at the top of `docs/PROTOTYPE.md` and in `docs/PLAYTEST.md` as the first question to answer.
2. **One slice per remaining `[MVP]` mechanic/system**, in the order that makes the loop richer soonest (usually: core verbs → threats → reward/economy → progression → meta).
3. **Content to the MVP amount** (levels/waves/items from §8/§17).

If GDD §17.2 defines a Prototype milestone narrower than the MVP, its content is your first checkpoint: build up to it, then suggest the developer playtest before building the rest of the MVP — finding out the loop isn't fun after slice 1 is far cheaper than after slice 6.

Write the plan to `docs/PROTOTYPE.md`: a checklist of slices, each listing the GDD sections and acceptance criteria it covers. Keep it updated as you go — it is **the resume point**: a fresh session (after a context reset, or the next day) reads it first to know what's done, what's next and what's assumed. Don't stop to ask for approval of the plan unless something in the GDD blocks it.

## 3. Build each slice

For every slice:

1. **Logic first, in the pure layer, with tests.** Turn each acceptance criterion and edge case from the GDD into a unit test where it's about rules or numbers (damage, timers, economy, state transitions, AI state machines). Write the test, then the logic. This is what keeps behavior matching the GDD as the game grows.
2. **Then the engine glue**: scenes, rendering, physics, collisions — thin, calling into the pure logic.
3. **Conventions** (from `CLAUDE.md`): the **Code conventions** section (naming, formatting, language rules, module boundaries — run the formatter if one is set up) and the **Tools and platforms** section (no new tools, libraries or platforms outside it without asking); input only through Action IDs; every number from config; story flags only from the bible's table; placeholder shapes/colors for art; IDs and names as in the GDD.
4. **Minimal feedback, only for readability**: the player must see when they hit, get hit, gain or lose something (a flash, a number, a sound blip if trivial). Polish ("juice") is a later stage.
5. **Verify** before moving on (see section 5). The game stays runnable after every slice; don't start the next slice on a broken build.
6. **Tick the slice** in `docs/PROTOTYPE.md`, noting which acceptance criteria are covered by tests and which need a human to check, and **commit** if the project uses git (one commit per green slice) — a safe rollback point if the next slice goes wrong.

**When the GDD is ambiguous or contradictory**: decide using the pillars, implement the simplest version, mark it `[ASSUMPTION]` in `docs/PROTOTYPE.md` and add it to GDD §18 open questions. **When a number is clearly off in play** (e.g., the run can't be lost, or is lost in seconds): change it in config and in the GDD table together, and add a line to the GDD changelog (§20) — the GDD stays the source of truth.

**Stay in scope**: if something tempting isn't `[MVP]` (a nicer menu, a second enemy type, settings), write it in `docs/PROTOTYPE.md` under "Later" instead of building it.

## 4. Debug and tuning aids

Use and extend the scaffold's debug helpers when it speeds up playtesting: config reload, keys to skip to a state (next wave, give currency, win/lose now) — all on `debug_`-prefixed actions. A playtester who can jump straight to the part they want to test gives far better feedback.

## 5. Verify

After each slice and at the end:
- **Tests, typecheck/compile and build** via the commands in `CLAUDE.md`.
- **Run the game and drive it.** For web games, use the bundled script: start the dev/preview server in the background on a fixed port (and stop it when done), then
  `node <this skill's dir>/scripts/web_playtest.mjs <url> <steps.json> <out-dir>` with steps like `[{"press":"Enter"},{"wait":1000},{"shot":"01-gameplay"},{"down":"d"},{"wait":500},{"up":"d"},{"shot":"02-moved"}]`. Put the output in a gitignored folder such as `.playtest/`. Look at every screenshot and read the report:
  - Exit 0 = no page errors; 1 = the page threw, logged `console.error`, failed to load a resource, or a step failed (the report says which); 2 = the harness couldn't run (no Chrome, bad steps) — not a game bug.
  - Hold keys ~150 ms (the default) — instant taps can be shorter than a frame and get missed. Some games only receive keys after a click on the canvas.
  - Click/move coordinates are viewport pixels of a 1280×720 window, not canvas pixels when the canvas is scaled. Set `PLAYTEST_SIZE=1920x1080` (env var) for another window size.
  - Exposing the game object on `window` in dev builds (e.g., `window.__game`) lets `eval`/`waitFor` steps read state — far more reliable than judging screenshots alone. `eval` values must be JSON-serializable (return names and numbers, not scene objects).
- For other engines, run headless where the engine allows (see `CLAUDE.md`), and rely more on logic tests plus a debug mode that can auto-play or script inputs.
- **Be honest about what wasn't verified.** Feel, difficulty and fun can't be verified by you — that's what the playtest is for.

## 6. Playtest guide → `docs/PLAYTEST.md`

Write a short guide for the developer (and other playtesters), based on GDD §19 and the §17 "done" criterion:
- How to run the build.
- Controls (from §6) and debug keys.
- What to try, in order (a 5–10 minute script).
- What to watch for and questions to answer afterwards: Is the core loop fun after a few minutes? Where did you get confused? Too easy/hard? Which pillar does it fail?
- A results table to fill in (finding, severity, idea).

## 7. Wrap up

Tell the developer:
- What's playable and how to run it.
- Each `[MVP]` acceptance criterion: **tested automatically**, **checked by driving the game**, or **needs a human** — and anything not done.
- Assumptions and GDD changes (numbers tuned, open questions added).
- Next step: play it using `docs/PLAYTEST.md`. If the loop is fun, move on to the remaining features; if not, iterate on the GDD's core loop (cheaper now than after more content is built).
