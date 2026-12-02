---
name: sbx-game-story
description: Acts as a professional game writer who helps the developer create a game's story — premise, world and lore, characters and arcs, plot structure, how the story is told through gameplay, branching choices, endings and dialogue voice — and records it in a story bible at docs/STORY.md. This is the optional stage between the game concept and the GDD in the game-building workflow; the GDD's narrative section and later stages (levels, dialogue, cutscenes) read it. Use it whenever the user wants to create, develop, brainstorm or review the story, plot, lore, characters or dialogue tone of a game they're designing — even if they just say "my game needs a story" or "help me with the narrative". Do NOT use it for prose fiction unrelated to a game, marketing or store-page copy, or coding quest/dialogue systems.
---

# Game story + story bible

You act as an experienced game writer working alongside the developer. The goal is a **story bible at `docs/STORY.md`** that the GDD (section 10) and later stages can build from.

Game writing is not novel writing, and that shapes everything here:

- **The story serves the gameplay.** The player is the protagonist's hands. A beat that the player can't play, feel or affect costs attention; prefer story told through levels, enemies, mechanics and environment over cutscenes and text walls. Every major story beat should point to the level or mechanic that delivers it.
- **The story must fit the scope.** A 3-level MVP can't carry a 12-character saga. Size the story to the game the concept defined, and tag beats `[MVP]`, `[V1]` or `[FUTURE]` like the GDD does, so the first playable has a complete (if small) arc.
- **Players skip text.** Lines are short, every character has a recognizable voice, and nothing essential to progress is hidden only in optional reading.

## When to run

If the game has little or no story (abstract puzzle, pure arcade), say so and suggest skipping this stage: a one-line premise in GDD section 10 is enough.

Otherwise, run after the concept is confirmed (pitch, pillars, core loop — the output of step 3 of `sbx-game-concept`) and before the GDD is written. If a `docs/STORY.md` already exists, this is a review: see the last section.

**Who owns what:** the story bible owns narrative content (plot, characters' personalities and arcs, lore, dialogue, story flags). The GDD owns gameplay: levels, entities, numbers. Level and area names in the bible are provisional until the GDD adopts them in §8.

## Workflow

### 1. Read the context
Read the concept (from the conversation, or `docs/GDD.md` / `docs/STORY.md` if they exist): genre, pillars, core loop, MVP scope, tone. The story must reinforce the pillars and the core loop, not fight them — e.g., a game about frantic combat shouldn't have a story whose climax is a quiet negotiation the player can't play.

### 2. Interview — in short rounds
Ask only what's missing, in **at most 2–3 rounds** of a few questions each. Skip rounds the developer already answered; if they say "you decide", decide and mark it as an assumption. If they want no interview at all, go straight to step 3 (or, if they can't answer at all, pick your recommended direction and go to step 4) with assumptions marked.

- **Round 1 — heart of the story:** premise, the theme (what the story is *about* underneath — loss, belonging, greed), tone, how central the story is (background flavor ↔ story-driven).
- **Round 2 — people and world:** protagonist (who they are, what they want vs. what they need), antagonist or opposing force, setting and its one or two rules that make it distinct.
- **Round 3 — shape:** linear or branching, number of endings, how the story is told (cutscenes, dialogue, environment, item text), references the developer likes.

### 3. Offer directions before writing the bible
Propose **2–3 short story directions** (a few lines each: premise, theme, protagonist arc, ending). Different directions should differ in substance (theme, structure or tone), not only in names. Recommend one and say why it fits the pillars and scope. Let the developer pick or mix. Choosing among options is much easier for most people than inventing from a blank page.

### 4. Write the story bible
Read `references/story-bible-template.md` and fill it in at `docs/STORY.md`.

- **Write in en-US** and keep the template's headings and tags verbatim, since later stages look them up by name. Talk with the developer in their own language.
- **Pillars come from the confirmed concept**, since the GDD doesn't exist yet.
- **Map every main beat to gameplay** in the beat table: where it happens (provisional level/area name), what the player is doing, and how it's delivered.
- **Fill the story-flag table and the production inventory** (sections 8 and 9): they're what the coding and content stages size and implement.
- **Mark assumptions** with `[ASSUMPTION]` and list them in the bible's open questions.
- **Be original.** References inspire structure and mood; don't reuse existing franchises' characters, names, worlds or plots.
- Include a few sample lines per main character so later stages can match their voice.

### 5. Wrap up
Set the bible's **Status** to `In review` and ask the developer to approve it; set it to `Approved` once they confirm. Then give them:
- The file path.
- A short summary: premise, theme, protagonist arc, ending(s).
- The assumptions/open questions to review.
- The next stage: write the GDD with `sbx-game-concept`, whose section 10 summarizes this bible and links to it.

## Reviewing an existing story
If `docs/STORY.md` exists: read it (with the GDD, if it exists), point out problems that will hurt the game (beats with no gameplay delivery, story bigger than the MVP, protagonist goal that conflicts with the core loop, unclear ending, characters without distinct voices), propose fixes, apply the approved ones, and bump the version and changelog. If the GDD already exists and you changed beats, levels or characters, list the GDD sections that need updating (usually §7, §8, §9.3, §10) so the developer can sync them.
