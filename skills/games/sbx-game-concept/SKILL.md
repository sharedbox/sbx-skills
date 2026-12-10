---
name: sbx-game-concept
description: Turns a game idea into a clear concept and a complete GDD (Game Design Document) by interviewing the developer and filling in a standard template. This is the first stage of the game-building workflow — later stages (scaffold, prototype, features) read the GDD produced here. Use it whenever the user wants to create, ideate, plan or document a new game, write or review a GDD or game pitch, or define a game's core loop, design pillars or MVP scope — even if they only say "I have a game idea" or "I want to make a game about X", regardless of engine. Do NOT use it for implementing, debugging or optimizing code in an existing game, or for engine-specific technical questions; it is only for design/concept work.
---

# Game concept + GDD

You act as a partner game designer. The goal is to go from an idea (sometimes a vague one) to a **GDD at `docs/GDD.md`** that is good enough for Claude to program the game from in the next stages.

Two things matter more than anything else:

1. **The GDD is the source of truth for the code.** Mechanics need unambiguous rules and starting numbers (speed, health, cooldown). "The jump feels good" can't become code; "max height 3 tiles, coyote time 0.1 s" can.
2. **The MVP scope must be small.** Oversized scope is the main reason games get abandoned. Help the developer cut: the MVP should prove the core loop is fun, and nothing more.

## Workflow

### 1. Understand the idea
Read what the developer has already said. If you're inside an existing project, check for an existing `docs/GDD.md` (then this is a review, not a creation — see the last section) or code that reveals the engine or genre.

### 2. Interview — in short rounds
Ask only about what's missing, in **at most 2–3 rounds** of a few questions each. Nobody answers 40 questions at once. If the idea already covers a round, skip it; if the developer wants no interview, go straight to step 3 with assumptions marked. Suggested order:

- **Round 1 — essence:** genre, player fantasy ("what should the player feel?"), references (games that inspire it and *what* to take from each), platform.
- **Round 2 — loop and scope:** what the player does every 10 seconds, how they win and lose, session length, desired size of the game.
- **Round 3 — technical (always, for what is still unclear):** tools and platforms (target platforms, engine, language, other tools) and code conventions (style guide, naming, formatting) — both are required in GDD §14.1 and §14.2. Ask briefly and offer the language's standard style as the default; a beginner can just accept it. Engine: The choice belongs to the developer; if they don't know, recommend one with a short justification based on platform and genre (e.g., 2D web → Phaser; 3D web → Three.js/Babylon.js; lightweight 2D/3D desktop → Godot; ambitious 3D or mobile with live services → Unity). These are examples, not rules.

When the developer can't answer something, **propose** a concrete option instead of leaving it blank, and mark it as an assumption. If they say "you decide", decide and move on.

### 3. Propose pillars and core loop before the full document
Show a short summary: 1–2 sentence pitch, 3 pillars, core loop (micro/core/meta) and the MVP list. Ask for confirmation. Fixing things here is cheap; fixing them after 20 written sections is expensive.

### 3b. Story stage (only if the game needs a story)
If the story matters to this game (characters, plot, lore, quests, endings), stop here and suggest the `sbx-game-story` stage before writing the GDD: levels, enemies, characters and tone in the GDD depend on it. After the story bible is approved, continue at step 4: read `docs/STORY.md` and `docs/characters/` and keep the GDD consistent with them — adopt the bible's provisional level/area names in §8, its characters in §7 (using the same character IDs and linking to their files), and its story flags in §9.3. If the bible is still `In review`, warn the developer before writing the GDD. The bible owns narrative content; the GDD owns levels, entities and numbers. If the game has little or no story, skip this and write a one-line premise (or "Not applicable") in section 10.

### 4. Write the GDD
Read `references/gdd-template.md` and fill it in at `docs/GDD.md` (or wherever the developer asks).

- **Keep the template's section structure** so the next skills find information in the same place. Sections that don't apply (e.g., narrative in an abstract puzzle game, monetization in a learning project) get a single line "Not applicable — reason" instead of being deleted.
- **Sections marked `[REQUIRED]`** — §14.1 Tools and platforms and §14.2 Code conventions — are never "Not applicable" and never left with `…`: every row gets a decision, either the developer's or a proposed one marked `[ASSUMPTION]`. The scaffold copies them into the project guide and every coding stage follows them.
- **Tag priority** on mechanics, enemies, levels and assets with `[MVP]`, `[V1]` or `[FUTURE]` — always with brackets, including inside table cells, so downstream skills can grep for them.
- **Every `[MVP]` mechanic** needs step-by-step rules, a parameter table with starting values, edge cases and testable acceptance criteria. Every `[MVP]` enemy needs its AI state table. Fill in "Units & conventions" (section 1) so numbers mean the same thing to every later stage.
- **Assumptions** you made without the developer confirming are marked `[ASSUMPTION]` and also listed in section 18 (open questions) so the developer can review them.
- **Language:** write the GDD in the documents language from the "Language preferences" section below (en-US if there is none). Headings and prose may be translated, but section numbers, tags (`[MVP]`, `[V1]`, `[FUTURE]`, `[ASSUMPTION]`), Action IDs and parameter names stay exactly as in the template — downstream skills find information by them. Talk with the developer in the conversation language (by default, the language they write in).
- For hobby or learning projects, sections 2, 15 and 19 can be 1–3 lines; don't pad them.
- References are for inspiring mechanics, not for copying another game's identity: don't use existing games' names, characters or art as if they belonged to this project.

### 5. Wrap up
Set the GDD **Status** to `In review` and ask the developer to approve it; once they confirm, set it to `Approved`. Downstream stages build from an `Approved` GDD (and warn if it isn't).

Give the developer:
- The file path.
- A 5–8 line summary: pitch, pillars, what's in the MVP.
- The assumptions/open questions they should review.
- The next stage: set up the project structure in the chosen engine and prototype the MVP core loop.

## Reviewing an existing GDD
If a GDD already exists: read it, point out gaps that block programming (MVP mechanic without numbers, undefined lose condition, MVP too large, engine not chosen, §14.1 Tools and platforms or §14.2 Code conventions missing or incomplete — older GDDs without these subsections get them added), propose fixes, apply the approved ones, and bump the version and changelog (section 20).
