# GDD — [Game Title]

> **Version:** 0.1 · **Date:** YYYY-MM-DD · **Status:** Draft | In review | Approved
> **Author(s):** …
> This is a living document: bump the version and the changelog (section 20) on every relevant change.

**Priority legend** used throughout the document (always written with brackets, including in table cells):
- **[MVP]**: must exist in the first playable.
- **[V1]**: must exist at launch.
- **[FUTURE]**: idea kept for later, out of current scope.

---

## Contents

1. Overview
2. Audience and market
3. Design pillars
4. Core loop and game structure
5. Mechanics
6. Controls and input
7. Characters and entities
8. World, levels and level design
9. Progression and economy
10. Narrative
11. Interface (UI/UX)
12. Art direction
13. Audio
14. Technical requirements
15. Monetization
16. Accessibility and localization
17. Scope, MVP and roadmap
18. Risks and open questions
19. Metrics and playtesting
20. Changelog

---

## 1. Overview

| Field | Value |
|---|---|
| **Title (working)** | |
| **Genre / subgenre** | e.g., top-down action roguelite |
| **Platform(s)** | web, PC, mobile, console |
| **Engine / technology** | see section 14 (single source) |
| **Units & conventions** | world unit (px / 1 tile = N px / 1 unit = 1 m), axis orientation (y up/down), reference resolution, fixed or variable timestep |
| **Perspective** | 2D side-view, top-down, isometric, 3D first/third person |
| **Game mode** | single-player, local co-op, online multiplayer |
| **Session length** | e.g., 5–15 min |
| **Total length** | e.g., 3–5 h to finish, replayable |
| **Age rating** | |
| **References** | 2–4 inspiring games, and **what** is taken from each |

**Elevator pitch (1–2 sentences):**
> "In [Title], you are [who] who must [goal] using [core mechanic], in a [tone/setting] world."

**Hook (what makes the game unique):**
…

**Player fantasy (what the player feels/experiences):**
…

---

## 2. Audience and market

- **Primary audience:** age, profile (casual, mid-core, hardcore), where they play.
- **Secondary audience:** …
- **Competing/comparable games:** name, what they do well, and how this game differs.
- **Why now / why this game:** …

---

## 3. Design pillars

Three to five statements that guide **every** decision. If a feature serves no pillar, it gets cut.

1. **[Pillar]:** short explanation. *Example: "Every death is the player's fault": precise controls, no random damage.*
2. **[Pillar]:** …
3. **[Pillar]:** …

**Anti-pillars (what the game is NOT):**
- …

---

## 4. Core loop and game structure

### 4.1 Loops

| Loop | Duration | Description |
|---|---|---|
| **Micro (seconds)** | 5–30 s | e.g., aim → shoot → dodge |
| **Core (minutes)** | 1–10 min | e.g., enter room → clear it → collect reward |
| **Meta (hours/sessions)** | sessions | e.g., spend coins → unlock weapons → attempt a longer run |

Main loop diagram:

```
[Action] → [Reward] → [Upgrade] → [Bigger challenge] → [Action]
```

### 4.2 Game flow (screens)

```
Boot → Main menu → (New game | Continue | Options | Credits)
     → Gameplay ⇄ Pause
     → Game Over / Victory → Results → Main menu
```

### 4.3 Win and lose conditions
- **Win:** …
- **Lose:** …
- **What happens on losing (penalty/retention):** …

---

## 5. Mechanics

Section 5.1 is always Global systems; mechanics follow as 5.2, 5.3, … 5.N. Numbers are starting balance values, not final ones, in the units defined in section 1.

### 5.1 Global systems
- **Physics/collision:** gravity, collision layers, what collides with what.
- **Combat/damage:** damage formula, hitbox/hurtbox, contact damage, invulnerability frames, knockback, friendly fire. ("Not applicable" for non-combat games.)
- **Camera:** type (fixed, follow, rails), zoom, bounds, shake.
- **Time:** pause, slow motion, day/night cycle.
- **Randomness:** where RNG is used, seeds, how to avoid frustration.

### 5.2 [Mechanic name] — [MVP] / [V1] / [FUTURE]

Repeat this block (5.3, 5.4, …) for each mechanic.

- **Description:** what the player does.
- **Purpose:** which pillar it serves and why it exists.
- **Rules:** step by step, with no ambiguity (the code comes from here).
- **Parameters:**

| Parameter | Starting value | Unit | Notes |
|---|---|---|---|
| speed | 200 | px/s | |
| cooldown | 0.5 | s | |

- **Feedback:** visual, audio, haptic ("juice": screen shake, particles, sound).
- **Interactions:** which other mechanics it combines with.
- **Edge cases:** what happens in odd situations (e.g., two actions on the same frame).
- **Acceptance criteria:** testable bullets that define "done" (e.g., "holding jump for 0.3 s reaches 3 tiles; tapping reaches 1.5 tiles").

---

## 6. Controls and input

| Action | Action ID | Keyboard/Mouse | Gamepad | Touch |
|---|---|---|---|---|
| Move | `move` | WASD / arrows | Left stick | Virtual joystick |
| Jump | `jump` | Space | A | Right-side button |
| Pause | `pause` | Esc | Start | Pause icon |

Action IDs are the names used in the engine's input map.

- **Remapping:** yes/no.
- **Control feel:** coyote time, input buffering, acceleration/deceleration.

---

## 7. Characters and entities

### 7.1 Player character
- **Name / description / motivation:** …
- **Attributes:**

| Attribute | Base | Max | How it increases |
|---|---|---|---|
| Health | 100 | 300 | upgrades |
| Speed | | | |

- **Abilities:** list, referencing section 5.
- **States/animations:** idle, run, jump, attack, hurt, death.

### 7.2 Enemies

| Name | Behavior (AI) | Health | Damage | Speed | Where it appears | Drop | Priority |
|---|---|---|---|---|---|---|---|
| | patrols → chases on sight | | | | level 1+ | | [MVP] |

**AI states and transitions** (one table per `[MVP]` enemy):

| State | Entry condition | Behavior | Exit condition | Parameters |
|---|---|---|---|---|
| Patrol | spawn / lost player for 3 s | walks between waypoints | player within 5 tiles and in line of sight | speed 60 px/s |
| Chase | player detected | moves toward player | player beyond 8 tiles for 3 s | speed 120 px/s |

### 7.3 Bosses
For each boss: fight phases, attack patterns, telegraphing (how the player sees an attack coming), weaknesses.

### 7.4 NPCs
Role (shop, quest, dialogue), location.

### 7.5 Items and objects

| Item | Type (consumable, equipment, key, collectible) | Effect | Rarity | Price |
|---|---|---|---|---|

---

## 8. World, levels and level design

- **Setting:** where and when the game takes place.
- **World structure:** linear, hub with levels, open world, procedural.
- **Level/area list:**

| # | Name | Goal | New mechanic introduced | Enemies | Estimated duration | Priority |
|---|---|---|---|---|---|---|
| 1 | | | | | | [MVP] |

- **Level design principles:** e.g., teach → test → combine → challenge.
- **Difficulty curve:** how difficulty rises over the game (chart or description).
- **Procedural generation (if any):** rules, rooms, seeds, playability guarantees.

---

## 9. Progression and economy

### 9.1 Progression
- **Player (real skill):** what they learn to do better.
- **Character:** XP, levels, skill tree, equipment.
- **Content:** unlocking levels, characters, modes.

### 9.2 Economy

| Currency/resource | How it's earned (sources) | How it's spent (sinks) | Expected rate |
|---|---|---|---|
| Coins | enemies, chests | shop, upgrades | ~50 per level |

- **Upgrade/cost table:**

| Upgrade | Level 1 | Level 2 | Level 3 | Effect per level |
|---|---|---|---|---|

- **Economy risks:** inflation, farming, how to prevent them.

### 9.3 Saving / persistence
- What is saved, when (autosave/checkpoint/manual), where (local, cloud). File format and versioning: see section 14.
- Story flags to persist: see the story-flag table in `docs/STORY.md` §8 (if a story bible exists).

---

## 10. Narrative

> If `docs/STORY.md` (the story bible) exists, it is the source of truth for the story: summarize it here and link to it rather than duplicating it.

- **Story bible:** `docs/STORY.md` or "none".
- **Premise:** …
- **Structure:** acts / main arcs.
- **Story characters:** …
- **How the story is told:** cutscenes, dialogue, environmental storytelling, none.
- **Tone:** serious, comedic, dark, cute.
- **Endings:** single / multiple (and how they're reached).

---

## 11. Interface (UI/UX)

- **Screen list:** main menu, options, HUD, pause, inventory, shop, game over, credits.
- **HUD:** what's shown during play and where.

```
┌───────────────────────────────┐
│ HP ###   Level 1-2    $ 120   │
│                               │
│           (gameplay)          │
│                               │
│   [ability 1]   [ability 2]   │
└───────────────────────────────┘
```

- **Onboarding/tutorial:** how the player learns each mechanic (preferably by playing, not reading).
- **UI feedback:** click sounds, transitions, states (hover, disabled).
- **Options:** volume (music/SFX), resolution, fullscreen, language, controls, accessibility.

---

## 12. Art direction

- **Style:** pixel art (base resolution, e.g., 320×180), low-poly, vector, hand-drawn.
- **Color palette:** main colors and what each communicates (e.g., red = danger).
- **Visual references:** links/images.
- **Scaling:** e.g., integer scaling for pixel art (reference resolution is in section 1).
- **Asset list:**

| Asset | Type | Animations/frames | Size | Priority | Source (made/bought/free/placeholder) |
|---|---|---|---|---|---|

- **Readability:** player, enemies and items must stand out from the background.

---

## 13. Audio

- **Music style:** …
- **Tracks:**

| Track | Where it plays | Mood | Loops? | Priority |
|---|---|---|---|---|

- **Sound effects (SFX):**

| Event | Sound | Priority |
|---|---|---|
| jump | short "boing" | [MVP] |

- **Mixing:** channels (music, SFX, UI, voice) with independent volume.

---

## 14. Technical requirements

### 14.1 Tools and platforms [REQUIRED]

Never "Not applicable": every game runs somewhere and is built with something. Unknown items get a proposed value marked `[ASSUMPTION]`.

| Item | Decision |
|---|---|
| **Target platforms and minimum specs** | e.g., desktop Chrome/Edge/Firefox (last 2 versions); 2018 integrated GPU; 1366×768 |
| **Engine/framework and version** | … **Rationale:** … (or "custom engine" + what it's built on, e.g., SDL3) |
| **Language and version** | e.g., TypeScript 5 (strict), C++20, GDScript, C# 12 |
| **Toolchain / SDK / runtime** | e.g., Node LTS, .NET LTS SDK, MSVC / clang, Godot export templates |
| **Build system and IDE** | e.g., Vite, MSBuild (`Game.sln`), Godot editor, Unity Editor |
| **Other tools** | level editor (Tiled, LDtk), asset pipeline, art/audio tools, formatter/linter, test runner |
| **Version control and CI** | e.g., Git + GitHub, Git LFS for binaries, CI builds per platform |

### 14.2 Code conventions [REQUIRED]

Never "Not applicable": these keep code written across many sessions consistent. If the developer has no preference, use the language's standard style guide and mark it `[ASSUMPTION]`.

| Item | Decision |
|---|---|
| **Style guide** | e.g., official GDScript style guide, Microsoft C# conventions, own C++ style |
| **Naming** | files, types/classes, functions, variables, constants, private members, assets |
| **Formatting** | indentation, line length, braces; formatter that enforces it (Prettier, clang-format, dotnet format, gdformat) |
| **Language rules** | e.g., strict mode / static typing, nullable enabled, no exceptions in engine code, no naked `new` |
| **Module boundaries** | pure logic never imports the engine; engine code stays thin |
| **Errors and logging** | config/data fail loudly at startup; how runtime errors are logged |
| **Tests** | location and naming of test files |
| **Comments and docs** | when to comment, doc-comment style |
| **Commits** | message style (e.g., Conventional Commits), if any |

### 14.3 Other technical requirements

- **Performance target:** e.g., 60 FPS on a mid-range laptop, load time < 3 s.
- **Architecture:** scene organization, entities/components, state manager, events.
- **Folder structure:**

```
/src  /scenes  /entities  /systems  /ui
/assets  /sprites  /audio  /fonts
/data  (balance configs as JSON/resources)
```

- **Balance data outside the code:** numbers from sections 5, 7 and 9 live in config files, so they can be tuned without touching logic. Config keys mirror the parameter names in those tables, in snake_case.
- **Persistence:** save file format and versioning (what/when is in section 9.3).
- **Networking (if any):** server-authoritative or P2P, tolerated latency.
- **Tooling:** level editor (Tiled, LDtk), version control, CI/builds.
- **Testing:** what's tested automatically (pure logic, economy) and what's manual.

---

## 15. Monetization

- **Model:** premium, free-to-play, ads, donations, none.
- **What can be bought:** …
- **Ethical limits:** e.g., no pay-to-win, no loot boxes.

---

## 16. Accessibility and localization

- **Accessibility:** remapping, subtitles, colorblind mode, reduced shake/flashing, difficulty options, font size.
- **Languages:** list and when they're added. Strings in translation files from day one.

---

## 17. Scope, MVP and roadmap

### 17.1 MVP definition (first playable)
The smallest game that proves the core loop is fun:
- [ ] …
- [ ] …

**MVP "done" criterion:** e.g., "a playtester plays for 10 min without explanation and wants to play again".

### 17.2 Roadmap

| Milestone | Content | Exit criterion |
|---|---|---|
| Prototype | core loop with placeholders | loop is fun in playtesting |
| Vertical slice | 1 complete level with final art/audio | represents final quality |
| Alpha | all features | playable start to finish |
| Beta | all content, polish | no blocking bugs |
| Launch | final build on all platforms | |

### 17.3 Out of scope (deliberate cuts)
- …

---

## 18. Risks and open questions

| Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|

**Open questions:**
- [ ] …

---

## 19. Metrics and playtesting

- **What each playtest should validate:** …
- **Metrics:** time per level, where players die most, drop-off rate, sessions per day.
- **Playtest script:** task given, what to observe, closing questions.

---

## 20. Changelog

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | | First draft | |
