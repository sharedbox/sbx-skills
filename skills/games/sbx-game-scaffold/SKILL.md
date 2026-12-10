---
name: sbx-game-scaffold
description: Sets up a new game project from an approved GDD (docs/GDD.md) in the engine the GDD chose (or a custom C++/C# engine) — the fixed root layout (docs/, game/, tools/, CLAUDE.md, AGENTS.md, AGENT.md), engine project files, input map from the GDD's action IDs, balance config files mirroring the GDD's parameter tables, the screen flow (boot, menu, gameplay, pause, game over) as empty but navigable scenes, a test setup for game logic, and a project guide for later coding and agent sessions — and verifies it runs. This is the stage after the GDD in the game-building workflow and before prototyping the core loop. Use it whenever the user wants to start, create, bootstrap, initialize or set up the project/codebase for a game they've designed — e.g. "set up the project", "create the Godot/Phaser/Unity project from the GDD", or "let's start coding the game" when no game codebase exists yet. Do NOT use it to design the game (no GDD yet), to implement gameplay mechanics in an existing project, for engine questions unrelated to starting a project, or to scaffold non-game apps and backends.
---

# Game project scaffold

You turn an approved GDD into a project that **runs**, where every later stage has an obvious place to put its code. You are not implementing gameplay yet: the goal is the skeleton the prototype stage fills in.

Why this stage exists: if the first coding session also has to invent folder layout, input names, where numbers live and how screens connect, those decisions get made ad hoc and inconsistently. Making them once, from the GDD, keeps every later session aligned.

## 1. Read the inputs

- **`docs/GDD.md`** — required. If it's missing, stop and suggest `sbx-game-concept`. If its Status isn't `Approved`, warn the developer and ask whether to continue (if they can't answer, continue and note it).
- What you need from it:
  - **§1** platform, perspective, **Units & conventions** (world unit, axis orientation, reference resolution, timestep).
  - **§4.2** game flow (screens and transitions).
  - **§5, §7, §9** parameter tables of `[MVP]` items (they become config); **§9.3** saving.
  - **§6** controls with **Action IDs** (they become the input map).
  - **§11** screen list and HUD.
  - **§14.1 Tools and platforms** and **§14.2 Code conventions** — required. If either is missing or has empty rows (e.g., a GDD written before these subsections existed), don't stop: fill the gaps with the engine guide's defaults marked `[ASSUMPTION]`, and tell the developer at the end to add them to the GDD (or run `sbx-game-concept` in review mode).
  - **§14** (rest) architecture, folder structure, testing.
- **`docs/STORY.md` and `docs/characters/`** if they exist — for the story-flag table (§8) and character IDs. Apply the same Status warning as for the GDD.
- **Project root** = the directory that holds `docs/`. Scaffold there, following the root layout in step 3.
  - If it already holds a project, don't overwrite it — scaffold only what's missing and say what you skipped. If an existing engine project sits at the root instead of in `game/`, don't move it on your own: ask the developer (moving breaks editor caches and paths); with no answer, leave it, document the real location in `CLAUDE.md`, and list the deviation in the wrap-up.
  - Official generators (e.g., `npm create …`, engine project wizards) expect an empty folder: run them in a temporary folder and merge the result into `game/`.
  - If `CLAUDE.md`, `AGENTS.md` or `AGENT.md` already exist, append the missing parts instead of replacing or skipping them.
- **Engine availability**: check the engine/toolchain is installed (`node`, `godot --version`, Unity Hub/Editor, etc.) before building. If it isn't, ask the developer whether to install it or continue with a files-only scaffold (fully possible for web and Godot; for Unity, scripts and layout plus a list of editor steps left to do). If they can't answer, do the files-only scaffold and say so.

If the GDD leaves something this stage needs undecided (e.g., no engine in §14), pick a sensible default, mark it `[ASSUMPTION]`, and list it at the end. If the developer chose the engine, follow it even if you'd pick differently.

## 2. Pick the engine guide

Read the matching file in `references/` before writing anything:

| Engine in GDD §14 | Guide |
|---|---|
| Phaser (or another JS/TS web framework: PixiJS, Kaplay, Three.js, Babylon.js) | `references/web.md` |
| Godot | `references/godot.md` |
| Unity | `references/unity.md` |
| Custom engine (the developer builds their own) in **C++ or C#** | `references/custom-native.md` |
| Anything else (Pygame, LÖVE, MonoGame, Bevy, Defold, a custom engine in another language…) | `references/other.md` |

A "custom engine" means the GDD (or the developer) says they'll write their own engine instead of using an existing one, on top of low-level libraries at most (SDL, raylib, GLFW, a graphics API). If the GDD says custom but names no language, ask; with no answer, pick C++ and mark it `[ASSUMPTION]`.

**Versions:** use the current stable release of the engine and libraries, checked at run time (e.g., `npm view phaser version`, the engine's download page or installed binary), not versions remembered from training. Record the exact versions in the project guide.

## 3. Build the skeleton

### Root layout (every engine)

The project root always has exactly this shape, so every later stage and every agent finds things in the same place regardless of engine:

```
docs/        design documents (GDD, story, characters…) — already there
game/        the game itself: engine project, source, assets, data, tests
tools/       project scripts that aren't part of the game (asset pipeline, build/release helpers)
CLAUDE.md    the project guide (step 4)
AGENTS.md    pointer for agents that read AGENTS.md (step 4)
AGENT.md     pointer for agents that read AGENT.md (step 4)
.gitignore   ignore engine build outputs, caches, OS files, etc. (step 4)
```

- The engine guide's layout goes **inside `game/`** (e.g., `game/package.json`, `game/project.godot`, `game/Assets/`). The folder structure in GDD §14 also describes the inside of `game/`. The custom C++/C# engine adds a few fixed root entries of its own (`build/`, `Game.sln`); its guide lists them.
- Don't add other folders or files at the root. Dotfiles the tooling needs (`.gitignore`, `.editorconfig`, `.gitattributes`) are the only exception. A human-facing intro goes in `game/README.md` if the developer wants one, not at the root.
- `tools/` may start empty — keep it in git with a `.gitkeep` — unless the engine guide puts a tool there.
- Every command in `CLAUDE.md` states the folder it runs from (usually `game/`).

### The parts

Whatever the engine, the scaffold has these parts. The engine guide says how each one looks in that engine.

1. **Engine project + folder structure** inside `game/`, following GDD §14. Keep game logic that can be tested without the engine (rules, economy, state) separate from engine-bound code (scenes, rendering, input).
2. **Input map** where every GDD §6 Action ID exists **with exactly that name**, bound to the listed keys/buttons. Gameplay code reads actions by these IDs, never raw keys, so remapping and touch support stay possible — and later stages look actions up by the GDD's names.
   - A directional action (e.g., `move` on WASD/stick) stays **one** action that returns a vector; don't split it into `move_up`/`move_left`… (those can exist internally as bindings, not as the public IDs).
   - A pointer/analog action (e.g., `aim` on mouse position) is still an action, returning a position or direction.
   - Extra actions the GDD doesn't list (debug keys) are allowed only with a `debug_` prefix, so they're easy to tell apart and strip.
   - Before finishing, compare the action list in code against GDD §6 and fix any missing or renamed ID.
3. **Balance config** — one or more data files (JSON or the engine's resource format) with every `[MVP]` parameter from the GDD §5, §7 and §9 tables, keys in snake_case matching the table's parameter names, values set to the starting values. Add a comment or a `_source` field pointing to the GDD section. A small typed loader reads them. This is what makes tuning possible without touching logic.
4. **Story flags and save**: if `docs/STORY.md` exists, a state definition in the pure-logic layer with every flag from the story bible's flag table — same names, types and defaults — and which ones persist, plus a constants list of character IDs (used as `speaker` in dialogue). If GDD §9.3 marks saving as `[MVP]`, add a save/load stub in the same layer that persists those fields.
5. **Screen flow** from GDD §4.2 (cross-check §11): one scene/state per screen; non-`[MVP]` screens (options, credits…) can be stubs or omitted — say which. Each is a placeholder with its name on screen and working transitions (e.g., Enter on the menu starts gameplay, the `pause` action pauses, a debug key triggers game over). The developer should be able to click through the whole flow on the first run.
6. **Display setup** from GDD §1: reference resolution, scaling mode (integer scaling for pixel art), target frame rate / timestep.
7. **Test setup** with one passing example test on a pure-logic module (e.g., the config loader), so later stages add tests instead of setting up tooling. Tests must not need the engine running.
8. **Debug helpers**: a toggle (e.g., F1) showing FPS and current scene, and a hotkey that reloads the balance config at runtime where the engine allows it — cheap now, and they make tuning in the prototype stage much faster.
9. **Placeholder assets convention**: gameplay entities start as simple colored shapes; document in the project guide where real art/audio go (`assets/…`) and how they'll replace placeholders.
10. **Project guide and agent pointers** at the project root (`CLAUDE.md`, `AGENTS.md`, `AGENT.md`) — see step 4.
11. **Version control**: `.gitignore` at the root for the engine (paths prefixed with `game/` where needed) (build outputs, caches, imported assets, OS files). Initialize git only if the directory isn't already a repo, and don't commit unless asked.

Don't add features the GDD didn't ask for (analytics, ads, networking, extra libraries). Each dependency is something later stages must learn and maintain.

## 4. The project guide (`CLAUDE.md`) and agent pointers

Later coding sessions start cold, and not every agent reads the same file: Claude reads `CLAUDE.md`, many other agents read `AGENTS.md`, some read `AGENT.md`. Keep one source of truth — `CLAUDE.md` — and make the other two point to it, so the instructions never drift apart.

### `CLAUDE.md`

Short and factual, with these sections in this order. **Tools and platforms** and **Code conventions** are required even when the GDD is thin: fill them from GDD §1/§14 and, where it is silent, from the engine guide's defaults marked `[ASSUMPTION]` — an agent that doesn't know the target platforms or the house style writes code that has to be redone.

1. **Project context** — what the game is (one line), and that the `docs/` folder is the context for every decision: list what's there and what each file owns — `docs/GDD.md` (design, numbers, Action IDs), `docs/STORY.md` and `docs/characters/` if they exist, and the stage docs later skills add (`docs/PROTOTYPE.md`, `docs/FEATURES.md`…). Tell the reader to read the relevant `docs/` file before changing behavior, and that design changes go into `docs/` first.
2. **Tools and platforms** — copied from GDD §14.1, completed with exact installed versions: target platforms and minimum specs (GDD §1, §14); engine/framework, language and toolchain (compiler/SDK/runtime) with exact versions; build system and IDE/project files; other tools (level editor, asset pipeline in `tools/`, formatter/linter, test runner); version control and CI if any (GDD §14 Tooling).
3. **Commands** — install, run, test, build (and format/lint if set up), each with the folder it runs from.
4. **Folder map** — the root layout plus what goes where inside `game/` and `tools/`.
5. **Code conventions** — copied from GDD §14.2: the house style for source code: language version/strictness; naming for files, types, functions, variables, constants and assets; formatting (indent, line length) and the formatter/linter that enforces it; module boundaries (pure logic never imports the engine; engine code stays thin); error handling (config and data fail loudly); test location and naming; comment and documentation style. Take what GDD §14.2 says; for rows it leaves empty, use the ecosystem's standard style (the engine guide names it). Add a root `.editorconfig` matching the indent/charset rules.
6. **Game conventions** — input by Action ID only; numbers come from config, never hard-coded; config keys mirror GDD parameter names; units from GDD §1; story flags only from the story bible's table; placeholder asset convention.
7. **Workflow** — when a mechanic's numbers change, update the GDD table and the config together.

### `AGENTS.md` and `AGENT.md`

Both files have the same short content: a mandatory instruction to read `CLAUDE.md` first, and no rules of their own (rules written here would drift from `CLAUDE.md`). For example:

```markdown
# Agent instructions

**Mandatory:** before doing anything in this repository, read [`CLAUDE.md`](CLAUDE.md) in full and follow it.
It is the single source of truth for this project: context (the `docs/` folder), tools and platforms,
commands, folder map, code conventions and game conventions. Don't duplicate or override its rules here.
```

If one of these files already exists with other content, add this instruction at the top and leave the rest.

## 5. Verify it runs

Run what can be run: install dependencies, build, run the tests, and start the game headless or briefly where the engine allows it (the engine guide says how). Fix what fails. If you can't run something (engine not installed, no display), say exactly what wasn't verified and give the developer the command to check it.

## 6. Wrap up

Tell the developer:
- What was created (short tree: the root layout and the main folders inside `game/`).
- How to run it and what they should see (the clickable screen flow).
- What was verified and what wasn't.
- Assumptions made (`[ASSUMPTION]`).
- Next stage: prototype the `[MVP]` core loop in the gameplay scene, using the config values and input actions already in place.
