---
name: sbx-game-feature
description: Adds features to a game that already has a working prototype (docs/GDD.md and docs/PROTOTYPE.md exist) — the GDD's [V1] items, a named feature, or promoted [FUTURE] work — one at a time: spec'd in the GDD, tested, built, verified and committed, keeping GDD, story bible and config in sync. The stage after sbx-game-prototype in the game-building workflow. Use it whenever the user wants to add or implement a feature, mechanic, enemy, level, item, system, menu or saving, or implement story content/dialogue from the bible — e.g. "add the V1 features", "add a second enemy type", "build level 3", "add saving" — in any engine. Do NOT use it to design a game (sbx-game-concept), write the story (sbx-game-story), set up a project (sbx-game-scaffold), build [MVP] items before the prototype is done (sbx-game-prototype), polish existing features (sbx-game-polish), or fix an isolated bug.
---

# Game features (V1 and beyond)

The prototype proved the core loop. This stage grows it into the full game, **one feature at a time**, without breaking what already works and without letting the code drift from the GDD.

Each feature should leave the game playable, tested, documented and committed. Many small finished features beat many half-built ones: the developer can play, cut or reorder at any point.

## 1. Read the inputs

- **`CLAUDE.md`** (from `sbx-game-scaffold`): engine, commands, folder map, conventions. Follow it.
- **`docs/PROTOTYPE.md`**: what was built, assumptions, the "Later" list. If there is no prototype (no playable core loop), stop and suggest `sbx-game-prototype` — features stacked on an unproven loop are wasted work.
- **`docs/PLAYTEST.md`**:
  - Results filled in → findings can reorder or change features. If they say the core loop isn't fun, say so and suggest fixing the loop first.
  - Results empty (not playtested yet) → warn once that the prototype's exit criterion is a playtest, then proceed.
- **`docs/GDD.md`**: §3 pillars (tie-breaker), §5 mechanics, §6 controls, §7 entities and AI tables, §8 levels, §9 progression/saving, §11 UI, §13 audio, §16 accessibility and languages, §17 scope (17.1 MVP, 17.2 roadmap, 17.3 deliberate cuts), §18 open questions. Warn if Status isn't `Approved`.
- **`docs/STORY.md`** and `docs/characters/*.md` when a feature touches story: beats, flags (§8 table), dialogue format (§9), character IDs. Warn if their Status isn't `Approved`.
- **`docs/FEATURES.md`** if it exists — the resume point (see step 2). A row left in `doing` is half-built work from an earlier session: check `git status` and the tests, then finish it or revert it before starting anything else.

**Language:** write `docs/FEATURES.md` and any GDD/STORY additions in the documents language from the "Language preferences" section, if present (default en-US; match the existing docs). Section numbers, tags, IDs, flag names and config keys are never translated.

## 2. Pick the features → `docs/FEATURES.md`

**What to build:**
- **A named feature**: build that one. If it's listed in GDD §17.3 (deliberate cuts) or fights an anti-pillar, tell the developer before building. If it isn't in the GDD at all, add it first (step 3), tagged `[V1]`, with a §20 changelog line.
- **"The V1 features" / "the next feature"**: list every `[V1]`-tagged item in GDD §5, §7, §8, §9, §11, §13 and §16 (some §13/§16 entries are untagged: treat them as in scope only if they need new code, otherwise they belong to polish). For each item in the PROTOTYPE.md "Later" list, look up its tag in the GDD; if it isn't in the GDD, ask the developer or add it as `[V1]` marked `[ASSUMPTION]`.
- **`[FUTURE]` items**: only if the developer promotes them — retag `[V1]` in the GDD with a §20 line.
- Use the §17.2 roadmap milestones (e.g., Alpha) to group features and place playtest checkpoints, not as a source of features.

**Order** — dependencies first, then what changes the play experience most per hour of work: systems other features need (saving, inventory, events) → new verbs/mechanics → enemies/items using them → content (levels, waves, dialogue) → menus, settings, accessibility. High-severity playtest findings jump the queue.

Write `docs/FEATURES.md`: a checklist with one row per feature — ID (`F01`, `F02`…), name, GDD sections, dependencies, status (`todo` / `doing` / `done` / `cut`), notes. Show the developer the ordered list and continue unless they want to change it; a long list doesn't need approval feature by feature.

## 3. Spec the feature (before code)

Mark it `doing`. Check the docs give you what you need to build it without guessing:
- **Mechanics (§5)**: rules, parameter table with units, feedback, interactions, edge cases, acceptance criteria — the 5.2 block format.
- **Entities (§7)**: stats row and AI state table. `[V1]` enemies usually lack an AI table (the template only requires them for `[MVP]`) — write it in §7.2 rather than stopping to ask.
- **Other sections (§8, §9, §11, §13, §16)** have no acceptance-criteria field: add an "Acceptance criteria" bullet list to that GDD subsection.
- New input → Action ID in §6; UI → mock in §11; story → flags in STORY §8.

**Fill gaps in the docs themselves**, in their own format, marking invented parts `[ASSUMPTION]` and adding real open questions to GDD §18. Bump the version and add a changelog line (GDD §20; STORY §12 when the bible changes). Ask the developer only when a gap would change the design meaningfully (a new resource, a pillar trade-off); otherwise decide with the pillars.

**Check interactions**: list which existing systems this feature touches (economy, saving, AI, HUD, balance). A new feature that silently breaks the economy is the most common failure of this stage.

Note the acceptance criteria in the feature's row (or a sub-section) of `docs/FEATURES.md`.

## 4. Build it

Same discipline as the prototype — it keeps a growing game manageable:

1. **Tests first** from the acceptance criteria and edge cases, for rules and numbers, in the pure logic layer.
2. **Logic** in the pure layer; extend existing systems rather than duplicating them. If a system needs reshaping, refactor it first in a separate step with the existing tests green, then add the feature.
3. **Engine glue**: thin scenes/nodes/components calling the logic.
4. **Conventions** from `CLAUDE.md`:
   - **Code conventions** and **Tools and platforms** sections: follow the naming, formatting and module rules (run the formatter if one is set up); a new library, tool or platform is a decision for the developer — ask, then record it in GDD §14.1 and `CLAUDE.md`.
   - **Input**: add the exact GDD Action ID to the input map (and to GDD §6 if missing). Never bind keys directly.
   - **Numbers**: the scaffold only put `[MVP]` parameters in config — add the feature's parameter table there on first use, snake_case keys mirroring the GDD names, `_source` pointing at the GDD section; never literals. Config reload must keep working.
   - **Story flags**: only ones in the STORY §8 table. A new flag goes into the table (Set where / Read where / Persisted?), the logic-layer flag definitions, and the save data if persisted. `speaker` values are character IDs (the `docs/characters/` file names), not display names.
   - **Saving**: state that must persist (GDD §9.3) goes into the save data with a version bump and a default/migration for older saves.
   - **Text**: new UI and dialogue strings go in the project's string files if GDD §16 uses them.
   - **Art/audio**: placeholders following the scaffold's convention, named as the final assets will be.
5. **Content**: levels, waves, items, dialogue as data files where the project keeps data, to the amount the GDD lists.
6. **Readable feedback** only (hit, pickup, unlock); juice belongs to polish.
7. **Debug aids** on `debug_`-prefixed actions (spawn the new enemy, unlock the new level) — they make the feature testable by you and by playtesters.

## 5. Verify

- **Whole test suite** plus typecheck/compile and build (commands in `CLAUDE.md`). Old tests failing means the feature broke something — fix it; change an old test only if the GDD changed that rule, and say so.
- **Run the game and drive the feature *and* one pass of the core loop** (to catch regressions).
  - **Web**: use the playtest script from `sbx-game-prototype`, installed next to this skill: `../sbx-game-prototype/scripts/web_playtest.mjs` relative to this skill's folder. Start the preview server on a fixed port in the background (stop it afterwards), then `node <script> <url> <steps.json> .playtest/` (gitignored). Steps: `press`, `down`/`up`, `click`, `move`, `wait`, `waitFor`, `shot`, `eval`; hold keys ~150 ms. Exit 0 = no page errors, 1 = page/step errors (see report), 2 = harness couldn't run. Expose state (e.g., `window.__game`) in dev builds so `eval`/`waitFor` can assert on it. Look at every screenshot.
  - **Script missing or other engines**: headless runs where the engine allows (see `CLAUDE.md`), plus logic tests and debug actions that script the feature — and report the feature as not driven.
- **Balance sanity**: if the feature adds income, damage or difficulty, check the GDD §9.2 source/sink rates still hold (a simple test running N rounds when cheap). Can the game still be won and lost? Change numbers in config and the GDD table together, with a §20 line.

## 6. Close the feature

- Mark it `done` in `docs/FEATURES.md` with: acceptance criteria → **tested**, **driven** or **needs a human**; assumptions; doc changes.
- Update `CLAUDE.md` if the feature added a folder, a command, a debug key or a convention.
- Add what to try for it to `docs/PLAYTEST.md` (one short section per milestone, not per feature, to keep it readable).
- **Commit** if the project uses git: one commit per finished feature, message naming the feature ID. Don't sweep unrelated uncommitted changes into it.
- Then the next feature. After every 3–4 features, or when a §17.2 milestone is reached, suggest a playtest before going further.

If a feature turns out much bigger than expected or fights the pillars, stop, mark it `cut` or split it, and tell the developer — don't leave the build half-done.

## 7. Wrap up

Tell the developer:
- Features done (with IDs), what each adds and how to try it (keys, debug actions).
- Per feature: acceptance criteria tested / driven / needs a human; anything not done.
- GDD, STORY and config changes (versions, assumptions, new open questions, numbers tuned).
- What's next: remaining features in `docs/FEATURES.md`, a playtest if a milestone was reached, and — when all `[V1]` items are `done` — final assets (`sbx-game-assets`), then polish and QA. Store-page work (`sbx-game-store`) can start in parallel once the game has real screenshots.
