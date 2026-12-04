---
name: sbx-game-polish
description: Polishes and QA-tests a game whose features are built (docs/GDD.md plus docs/FEATURES.md or docs/PROTOTYPE.md exist) — game feel/juice, audio wiring and mix, making existing menus/options/transitions complete and consistent, the GDD's accessibility items, a performance pass against the GDD's targets, and a structured QA pass that finds, logs, fixes and regression-tests bugs — without changing the game's rules or numbers. This is the stage after sbx-game-feature and sbx-game-assets in the game-building workflow and before release. Use it whenever the user wants to polish, add juice/game feel, make the game feel better, wire up and mix sound, finish accessibility, do a performance pass, QA, a bug bash or a pre-release quality check — e.g. "polish the combat", "add juice", "make it feel better", "QA the game", "do a performance pass", "is it ready for release?" — in any engine. Do NOT use it to build a missing mechanic, system or screen (sbx-game-feature), to rebalance numbers, for build/store/release packaging, or to fix a single bug or stutter the user already pinpointed.
---

# Game polish and QA

Features make the game complete; polish makes it **feel** good and QA makes it **hold up**. This stage changes how the game reads, sounds and performs — not what it is. If rules, numbers or content need to change, that's a design decision: log it in GDD §18 open questions and leave it for `sbx-game-feature` or the developer; don't slip it in as "polish". Building a screen or system that doesn't exist yet is feature work; making existing ones complete, consistent and pleasant is polish.

Two passes, usually polish first (so QA tests the final behavior); the developer may ask for just one or for a narrower scope — respect it.

## 1. Read the inputs

- **`CLAUDE.md`**: engine, commands, folders, conventions, debug keys. If there's no scaffolded project with a prototype (`docs/PROTOTYPE.md`), stop and suggest the earlier stages.
- **`docs/FEATURES.md`**: what exists. If rows are `todo`/`doing`, or GDD `[V1]` items aren't built yet, tell the developer that polishing now will be partly redone; offer to polish only what's `done`, then proceed with what they choose (or that, if they don't answer).
- **`docs/PLAYTEST.md` results**: the best polish to-do list there is ("didn't notice I was hit"). If empty, rely on your own audit and say so.
- **`docs/GDD.md`** (warn if Status isn't `Approved`):
  - §3 pillars and intended feel — the tie-breaker for every juice choice (a cozy game wants soft easing, not screen shake);
  - §1 platforms and units/reference resolution; §5 each mechanic's feedback line; §5.1 camera and time rules;
  - §6 controls and Action IDs (all devices in the table: keyboard/mouse, gamepad, touch);
  - §11 screens/HUD; §12 art direction and scaling; §13 audio; §14 performance target and platforms; §16 accessibility; §19 metrics.
  - Scope: in §13/§16, tagged items follow the tags (`[MVP]`/`[V1]` in scope, `[FUTURE]` skipped unless promoted); untagged items are in scope.
- **`docs/STORY.md`** only if text/dialogue presentation is involved.
- **`docs/POLISH.md`** if it exists — the resume point. An item left `doing` is half-done work: check `git status` and the tests, then finish or revert it first.

**Language:** write docs in the documents language from the "Language preferences" section, if present (default en-US; match existing docs). Section numbers, tags, IDs and config keys stay untranslated.

## 2. Plan → `docs/POLISH.md`

A checklist grouped by area — **Feel**, **Audio**, **UI/flow**, **Accessibility**, **Performance**, **QA** — each item with its source (GDD section, playtest finding, or your audit) and status `todo` / `doing` / `done` / `skipped`. Below it, the **bug table**: ID (`B01`…), area, steps to reproduce, expected, actual, severity (**blocker** / **major** / **minor** / **cosmetic**), status (`open` / `fixed` / `wontfix`), regression test. Order items by player impact: what the player sees every few seconds (core verb, getting hit, reward) before rare screens. Show the plan and continue unless the developer wants changes.

## 3. Polish pass

### Feel ("juice")
For each core action and event (from §5 feedback lines and the playtest), make cause and effect unmistakable — telegraph before, impact on contact (flash, shake, hit-stop, particles, sound), result after (number pop, counter tween). Scale intensity to importance (a normal hit is small; a kill, boss phase or loss is big) and let the pillars decide the style; juice on everything is noise. Ease UI and movement with tweens where the art direction (§12) fits.

Rules that keep juice safe:
- **Presentation only.** Effects live in the engine/presentation layer. Hit-stop and slow-mo scale *presentation* time, or are an explicit §5.1 Time rule implemented in logic with tests — never an ad-hoc pause of the logic tick. Existing logic tests stay green without edits.
- **Numbers in config** (a `feel` block or similar, snake_case, with `_source`), and recorded in the GDD: add a parameter row to the mechanic's §5 Feedback / §5.1 Camera / §5.1 Time, or to §12, and point `_source` at it. Tunable via config reload.
- **Toggles**: effects §16 makes optional (shake, flashes) read their setting.
- **Debug aids** (toggle juice, fps overlay, stress-spawn) only on `debug_`-prefixed actions.

### Audio
- Wire every in-scope cue in §13 to its event; placeholders are fine, named as the final files will be. If §13 is thin, cover the core loop events (core verb, hit taken, reward, win/lose, UI confirm) and add them to §13 as `[ASSUMPTION]`.
- Master/music/SFX volumes honoring Options; slight pitch/volume variation on repeated SFX; cap simultaneous instances of the same sound; music transitions between screens/phases. On web, the first user input must unlock audio.

### UI and flow
- Every §11 screen reachable and escapable, focus visible, no dead ends, pause where it should be. New UI actions (confirm, back) use §6 Action IDs — add them to §6 if missing; never bind raw keys.
- Options persisted as **settings**, separate from run/save data (localStorage key or the engine's settings file); text from string files; layouts hold at the reference resolution and the scaling rules in §1/§12.
- Loading, transitions and the first 30 seconds of a first run are clean.

### Accessibility
Implement and check each in-scope §16 item (toggles do something; remapping works on Action IDs and persists; threat cues use shape/brightness, not only hue; text scale doesn't break layouts). Missing basics (pause anywhere, volume sliders, no information carried only by flashing) are worth adding — record them in §16 as `[ASSUMPTION]`.

## 4. Performance

- Measure on the heaviest scene (use debug spawns). Compare against whatever §14 "Performance target" states; if it has no figure for something (memory, load time), measure and report without a target.
- Web: sample `requestAnimationFrame` deltas over ~10 s (p50/p95/max) exposed via `window.__game`; bundle size from the build; entity/particle counts over time via `eval`. **Headless Chrome uses software rendering and may throttle — use its numbers only as before/after comparisons**; absolute fps on target hardware needs a human. Other engines: their profiler/stats in dev builds.
- Fix the biggest cost first: pooling frequent spawns/particles, culling off-screen work, atlases, no per-frame allocations or logs, particle caps in config.
- Record before/after in `docs/POLISH.md`. If a target isn't met, say so.

## 5. QA pass

Hunt bugs systematically — the developer finds the obvious ones; your job is the rest:
- **Acceptance criteria** in the GDD and `docs/FEATURES.md`: still true (tests + driving)?
- **Flows**: every screen × every exit (finish, quit, pause, back, restart, tab switch/focus loss, resize).
- **Edge cases**: zero/max currency, losing and winning in the same frame, input spam, pausing during transitions, restart mid-effect, save/load at every save point, old/corrupted saves, first launch with no save.
- **Full run** end to end (debug skips allowed): win and loss both reachable; entity counts don't grow over time.
- **Inputs/platforms** from §6/§1/§14.

Log every bug in the table. Fix blockers and majors: **failing test (or scripted repro) first**, then the fix; keep the test. Minors/cosmetics: fix if cheap, else leave `open`. A bug that is really a design problem goes to GDD §18 open questions (with a version bump and §20 line), not a hack.

## 6. Verify

- Full test suite, typecheck/compile and build (commands in `CLAUDE.md`) after each area.
- **Drive the game.** Web: the playtest script from `sbx-game-prototype`, installed next to this skill at `../sbx-game-prototype/scripts/web_playtest.mjs`. Start the preview server on a fixed port in the background (stop it after), then `node <script> <url> <steps.json> .playtest/` (gitignored). Steps: `press`, `down`/`up`, `click`, `move`, `wait`, `waitFor`, `shot`, `eval`; hold keys ~150 ms. Exit 0 = no page errors, 1 = page/step errors (see report), 2 = harness couldn't run. Read state with `eval` on `window.__game` rather than trusting pictures alone; look at every screenshot (before/after of polished moments). Other engines, or script missing: headless runs where possible, and report what wasn't driven.
- Headless runs have no audio and screenshots don't show motion: feel, mix and "does it feel better" need a human.

## 7. Close and wrap up

- Update `docs/POLISH.md` (items, bug table with tests), the GDD where presentation specs changed (§5 feedback, §11, §12, §13, §16; version bump + §20 line), `CLAUDE.md` for new config blocks, debug keys or tools, and add the "what to watch and listen for" checks to `docs/PLAYTEST.md` under the current milestone's section.
- **Commit** per area (`polish(feel): …`, `fix(B03): …`) if the project uses git; don't sweep unrelated changes in.

Tell the developer:
- What changed per area and how to see it (where, which keys).
- Performance before/after and vs targets (with the headless caveat).
- Bugs found / fixed (with regression tests) / open, by severity. Any open blocker or major means not ready to release — say so.
- What needs a human: feel, audio mix, target devices.
- Next: a playtest focused on feel; with no open blockers/majors, the release stage.
