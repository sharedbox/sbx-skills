# The sbx game workflow — content for explanations

Pick from this by the developer's level and question. Example requests are in English; translate them to the developer's language.

## Contents
- Stages in order
- The store track (parallel)
- How to start or continue
- Common questions
- Glossary (for beginners)

## Stages in order

### 1. Concept and GDD — `sbx-game-concept`
- **What:** turns an idea into a design document (the GDD, `docs/GDD.md`): genre, pillars (3–5 short statements every design choice must serve), core loop, controls, MVP scope, art/audio direction, platforms, price.
- **Developer:** answers a short interview, chooses among options, approves the GDD (Status → `Approved`).
- **Agent:** proposes options, fills the standard template, flags gaps and assumptions (`[ASSUMPTION]`).
- **Start:** "I want to make a game about a lighthouse keeper fighting sea creatures at night."

### 1b. Story (optional) — `sbx-game-story`
- **What:** for games where the story matters: premise, world, characters, plot, endings, dialogue voice → `docs/STORY.md` and `docs/characters/`.
- **When:** after the concept's pitch, pillars and core loop are settled, before the GDD is written. The concept stage suggests it.
- **Developer:** picks one of 2–3 story directions, approves the bible.
- **Start:** "My game needs a story — help me with the narrative."

### 2. Scaffold — `sbx-game-scaffold`
- **What:** creates the project in the GDD's engine (e.g., Phaser/web, Godot, Unity): folders, empty but navigable screens (menu, game, pause, game over), input map, a config file with the GDD's numbers, a test setup, and `CLAUDE.md` (the project guide later sessions read).
- **Developer:** runs it once to see it starts; nothing to design.
- **Start:** "The GDD is approved — set up the project."

### 3. Prototype — `sbx-game-prototype`
- **What:** the first playable version: only the `[MVP]` core loop, in small playable slices, with placeholder shapes for art. The riskiest idea ("is aiming the beam fun?") goes in first. Writes `docs/PROTOTYPE.md` (progress) and `docs/PLAYTEST.md` (what to try).
- **Developer:** **plays it** and writes down what felt good or bad. This is the most important checkpoint: if the core loop isn't fun, fix it now — it's far cheaper than after more content.
- **Start:** "Let's build the prototype."

### 4. Features — `sbx-game-feature`
- **What:** adds the `[V1]` items (everything planned for launch) one at a time: menus, saving, more enemies, levels, options. Each one specified in the GDD, tested, built and committed. Tracks them in `docs/FEATURES.md`.
- **Developer:** reviews the ordered list, plays at milestones.
- **Start:** "Add the V1 features." / "Add a boss fight."

### 5. Assets — `sbx-game-assets`
- **What:** replaces placeholders with final art and sound: a style guide (`docs/ART_AUDIO_GUIDE.md`), a list of every asset (`docs/ASSETS.md`), art/sound made by code where that works well, briefs for artists, packs or AI tools, and `CREDITS.md` with licenses.
- **Developer:** decides who makes each kind of asset (themselves, an artist, packs, AI, code) and the budget; listens to the sounds.
- **Start:** "Let's replace the placeholder art."

### 6. Polish and QA — `sbx-game-polish`
- **What:** makes the game feel good (impact effects, screen shake, sound wiring and mix, menus, accessibility, performance) and hunts bugs, logging them in `docs/POLISH.md` and fixing the serious ones with tests. Doesn't change rules or numbers.
- **Developer:** plays and judges feel and sound (a headless test can't hear or feel).
- **Start:** "Polish the combat and do a QA pass."

### 7. Release and post-launch — `sbx-game-release`
- **What:** a release checklist (`docs/RELEASE.md`: no serious bugs, licenses, store page, saves, debug removed…), the version number and player-facing `CHANGELOG.md`, builds for each platform (including a desktop wrapper for web games on Steam), upload scripts, a launch-day plan, then hotfixes, updates and a post-mortem (`docs/POSTMORTEM.md`).
- **Developer:** store accounts, fees, passwords, uploads and pressing "Release" — the agent prepares the scripts and checklists but never uses the developer's accounts or passwords.
- **Start:** "Is the game ready to ship?" / "Make the release build."

## The store track (parallel) — `sbx-game-store`
- **What:** the store page (Steam, itch.io, web portals, mobile): description, tags, capsule images, real screenshots, trailer plan, press kit, demo plan, and a dated marketing timeline (`docs/STORE.md`, `docs/MARKETING.md`).
- **When:** the copy and the marketing timeline can start any time after the GDD; screenshots, capsules and the trailer once there's real gameplay (usually during features or after assets). Store pages need weeks of lead time (Steam: the "Coming Soon" page live at least 2 weeks before release, plus review time), so don't leave it to the end. Images go in `store/`.
- **Start:** "Make the Steam page." / "How do I market my game?"

## How to start or continue
- **No project yet:** describe the idea → concept stage.
- **Any time later:** "what's next?" → `sbx-game` reads `docs/` and recommends the next step (finishing half-done work first, then urgent store dates, then the order above).
- **Skipping ahead** is allowed; `sbx-game` says what's missing and the shortest path.
- **Each stage leaves a resume file** in `docs/` (scaffold: `CLAUDE.md`), so work can stop and continue in a new session.
- **Missing a skill?** Install the set with `npx sbx-skills` (interactive) or `npx sbx-skills -a <agent> -c games`.

## Common questions
- **Do I need to know how to program?** No for the design stages; the agent writes the code. Knowing a little helps when reviewing; the beginner path explains what's happening.
- **Which engine?** The developer chooses; if they don't know, the concept stage recommends one from the platform and genre — e.g., 2D web → Phaser; 3D web → Three.js/Babylon.js; lightweight 2D/3D desktop → Godot; ambitious 3D or mobile with live services → Unity. Web games are the quickest to try (they open in a browser).
- **Can I skip a stage?** Yes, but some stages need earlier ones (no prototype without a project; no store screenshots without a playable game). Story is optional; assets can be partly placeholders at first.
- **Can I change the design later?** Yes. The GDD is a living document: every change gets a version bump and a changelog line, and the later stages read it.
- **Where do I see progress?** The files in `docs/` (`PROTOTYPE.md`, `FEATURES.md`, `ASSETS.md`, `POLISH.md`, `STORE.md`, `MARKETING.md`, `RELEASE.md`), or ask "what's next?".
- **Does the agent publish anything for me?** No. Accounts, payments, uploads and releases are always the developer's actions.

## Glossary (for beginners)
- **Engine:** the tool the game is built with (like Phaser, Godot, Unity) — it draws the screen, plays sound, reads the controls.
- **GDD (Game Design Document):** the game's plan in writing — what it is, how it plays, what's in the first version.
- **Pillars:** 3–5 short statements every design decision must serve ("tense but fair").
- **Core loop:** the action the player repeats all game (e.g., aim → shoot → collect → upgrade).
- **MVP:** the smallest version that shows whether the game is fun. `[MVP]` items are built first, `[V1]` items before launch, `[FUTURE]` maybe later.
- **Prototype:** the first playable version, with simple shapes instead of final art.
- **Playtest:** playing the game on purpose to find what's fun, boring, confusing or broken.
- **Placeholder:** temporary art or sound, replaced later.
- **Polish / "juice":** small effects (shake, flashes, sounds) that make actions feel satisfying.
- **QA:** systematic testing to find bugs.
- **Agent / skill:** the agent is the AI assistant you're talking to; a skill is a set of instructions it follows for one stage.
- **Scaffold:** setting up the empty project — folders, blank screens and settings — so there's a place to build the game.
- **Feature:** one piece of the game (a menu, saving, a new enemy). `[V1]` features are the ones planned for launch.
- **Config:** a settings file with the game's numbers (speed, health, prices), so they can be tuned without touching the code.
- **Commit:** a saved checkpoint of the project's files (with git), so a change can be undone.
- **Resume file:** a document in `docs/` that records a stage's progress, so work can continue in a new session.
- **Store page:** the game's page on Steam, itch.io or a mobile store, where players see it and buy or wishlist it.
- **Release gate:** the checklist the game must pass before launch.
- **Build:** the packaged game that players download or open.
- **Capsule:** the banner images a store shows for the game.
