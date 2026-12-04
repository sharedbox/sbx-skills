---
name: sbx-game-assets
description: Takes a game built with placeholder art and sound (docs/GDD.md exists, the project has a prototype or features) to final assets — a style guide from the GDD, an asset manifest (docs/ASSETS.md) with specs, source and license for every sprite, model, animation, sound, music track and font, an import pipeline per engine, and swapping placeholders (including shapes drawn by code) for finals without touching gameplay; where nobody will make an asset by hand, produces it by code (vector/pixel art, procedural sound) or writes briefs for artists, packs or AI tools, and tracks licenses and credits. This is the stage after sbx-game-feature and before polish/QA. Use it whenever the user wants final art or sound files, an art bible or style guide, an asset list, to replace placeholders, to bring in an asset pack, or asks "how do I get art/sound for my game?" — in any engine. Do NOT use it for hooking sounds to events, mixing or juice (sbx-game-polish), for new mechanics or content (sbx-game-feature), for store page images (sbx-game-store), or for a one-off engine import question.
---

# Game assets (placeholders → final)

This stage defines what "final" looks and sounds like, lists every asset the game needs, gets each one from a real source, and swaps it in — while the game keeps running and the logic tests stay green, untouched.

The game's logic shouldn't care whether an asset is a placeholder or final: presentation code loads assets **by key**, and gameplay values (speeds, collision sizes) stay in config. That makes this stage a swap, not a rewrite.

**Boundaries:** this stage delivers files and registers them by key. Hooking sounds to game events, the audio mix and juice belong to `sbx-game-polish`; new entities, levels or other GDD content belong to `sbx-game-feature`.

## 1. Read the inputs

- **`CLAUDE.md`**: engine, asset folders and the placeholder convention the scaffold set, build commands. If there's no scaffolded project with a prototype, stop and suggest the earlier stages.
- **`docs/GDD.md`** (warn if Status isn't `Approved`): §1 units & reference resolution; §3 pillars and feel; §7 entities; §8 levels; §11 UI/HUD; **§12 art** (style, references, palette, asset table); **§13 audio** (tracks and SFX); §14 platforms, performance and load time; §16 accessibility (contrast, colorblind cues, text size, languages).
- **`docs/STORY.md`** and `docs/characters/*.md` (appearance sections) for characters and places.
- **`docs/FEATURES.md`** / `docs/POLISH.md` if present. Assets come after the `[V1]` features are done; if many are still `todo`, say assets for them may change, and do finished ones first.
- **`docs/ASSETS.md`** if it exists — the resume point. Still re-walk the code for keys added since (features land after the manifest was written); rows `in progress` are half-done: check `git status` and finish or revert them first.

**Language:** documents in the language of the "Language preferences" section if present (default en-US; match existing docs). Asset IDs, file names, keys and section numbers stay untranslated.

## 2. Decide the sourcing

Ask the developer once (skip what they already said): **who makes each type of asset** — their own art, a hired artist/composer, asset packs, AI tools, or **made by code here** — and the budget if commissioning. If they don't answer, default to: made by code where it can be done well, briefs for the rest.

Be honest about what code does well: flat/geometric/vector art, small pixel art, UI, particles, shader effects, procedural SFX (synth blips, impacts, whooshes), simple ambient loops. Detailed character art, painterly backgrounds, voice and full music tracks usually need a human, a pack or an AI tool. If the GDD's style needs what code can't do, say so and offer either a style code can deliver (as a GDD §12 change, version bump + §20 line) or briefs for other sources.

**AI-generated assets**: allowed if the developer chooses them. Record it per asset in the manifest and check the tool's terms for commercial use; the store disclosure itself (e.g., Steam's content survey) is done by `sbx-game-store` from those records.

## 3. Style guide → `docs/ART_AUDIO_GUIDE.md`

About one page, derived from GDD §3/§12/§13. It becomes **the detailed source**: GDD §12/§13 keep a short summary and a link to it, so the two don't drift.
- **Visual**: palette (hex, with roles: background, player, threat, reward, UI); contrast rules (threats readable against backgrounds, colorblind-safe per §16); shape language (friendly vs dangerous); outline/shading; pixel density or line width; a **scale chart** in §1 world units (player vs tiles vs enemies); animation frame counts and fps; fonts and sizes.
- **Audio**: references, instrument/synth palette, formats, sample rate, loop rules, and consistent relative levels between files (every file peaks below −1 dBFS). Loudness targets and the final mix are polish's job.
- A few do/don't examples.

## 4. Manifest → `docs/ASSETS.md`

One table covering **everything the player sees or hears**, built from the GDD (§7, §8, §11, §12, §13) **and** the code:
- every key the code loads (search preload/loaders/resources), **and**
- every **placeholder drawn by code** (rectangles, circles, `Graphics`/ColorRect/primitive shapes) — these have no key yet; give each one an ID.

Columns: `ID / key` | type | used by (GDD § / scene) | spec (size, frames, anchor/pivot, format, loop, length) | source (`code` / `own` / `artist` / `pack` / `AI`) | status (`placeholder` / `brief` / `in progress` / `final`) | license / credit | AI-generated (`yes` / `no` / `agent-coded`) | file path

`agent-coded` = produced by code an AI agent wrote (e.g., this skill's generators); whether that needs store disclosure is the developer's call, made in `sbx-game-store`.

This table replaces the GDD §12 asset table as the detailed list; keep §12's table short or link to it (GDD "made/bought/free" ≈ `own`+`code` / `pack`+`artist` / `pack` with free license).

- Keys the code loads that aren't in the GDD, or GDD assets the code never shows: list them as mismatches. Dead assets can be removed; new content goes to the GDD through `sbx-game-feature`.
- For each asset sourced outside code, write a **brief** under the table: purpose, spec, style-guide refs, mood, examples, deliverable format. Briefs are what you hand an artist, use to pick a pack, or turn into an AI prompt.

## 5. Pipeline

So that dropping a final file in is enough:
- **Load by key.** If entities are drawn as shapes in code, first move them to a small presentation helper that loads a texture/sound by its manifest key (with the shape as fallback only while the file doesn't exist). Do it as its own step, with tests green and the game looking the same; then swap files.
- **Animations** as data (frame ranges, fps per animation name) in config or the engine's animation resource, mapped to the existing gameplay states — the state machines don't change.
- **Folders and naming** per `CLAUDE.md` and the scaffold's engine reference (e.g., `public/assets/<type>/` on web, `res://assets/` in Godot, `Assets/Art/…` in Unity). Source files (`.aseprite`, `.psd`, `.blend`, stems) go in a separate folder outside the build; if they're large, suggest Git LFS or keeping them out of the repo.
- **Import settings:**
  - **Web (Phaser etc.)**: preload by key; atlases (JSON) for many small sprites; `pixelArt: true` / nearest filtering for pixel art. Audio compressed for everything (OGG plus an MP3/M4A fallback for Safari, e.g. Phaser's multi-URL array).
  - **Godot 4**: filtering is a project/CanvasItem setting (nearest for pixel art); shared import defaults in Project Settings › Import Defaults; SFX as WAV, music as OGG Vorbis with loop set at import; keep `res://` paths stable.
  - **Unity**: pixel art → Filter Mode Point, Compression None, one Pixels Per Unit for all sprites matching the §1 world unit, Pixel Perfect Camera; Sprite Atlas for many sprites; short SFX "Decompress On Load", music "Streaming". Use the `unity:*` skills when available.
  - Fonts with the glyphs the §16 languages need, and a license that allows embedding (and web use, for web games).
- **Size budget**: if §14 has none, propose one as `[ASSUMPTION]` (download size matters most on web and mobile) and add it to §14.

## 6. Make and swap, in priority order

Player character and core-loop threats → HUD and core UI → frequent SFX (core verb, hit, reward) → backgrounds/tiles → music → rare screens and content.

For each asset or batch:
1. Produce it (by code) or import it (delivered/pack/AI file), following the guide and spec.
2. Swap it in under its key; adjust only presentation data (anchor, scale, frames) in config. Gameplay collision and speed values stay as they are — if the art's size doesn't match them, note the mismatch for the developer rather than changing gameplay.
3. Sounds: register the file under its key. If the event already plays a placeholder sound with that key, the swap is enough; wiring new events is polish.
4. Update the manifest row (status, license, credit, AI flag, path), verify (step 7), commit per batch (`assets: keeper and creatures final`) if the project uses git.

**Code-made assets**: generate them with a script kept in the repo (e.g., `tools/gen_sprites.*`, `tools/gen_sfx.*`), reading palette and sizes from the guide or a data file, so they can be regenerated and tweaked. Commit the generated files too, so the build doesn't depend on running the generator.

## 7. Verify

- Tests, typecheck/compile and build (commands in `CLAUDE.md`); logic tests unchanged.
- **Every manifest key loads.** Missing or undecodable files don't always throw (Phaser shows a "missing" texture and may only warn), so check explicitly: e.g., an `eval` that tests `scene.textures.exists(key)` / the audio cache for every key, or the engine's equivalent.
- **Drive the game and look.** Web: the playtest script from `sbx-game-prototype`, installed next to this skill at `../sbx-game-prototype/scripts/web_playtest.mjs`. Start the preview server on a fixed port in the background (stop it after), then `node <script> <url> <steps.json> .playtest/` (gitignored). Steps: `press`, `down`/`up`, `click`, `move`, `wait`, `waitFor`, `shot`, `eval`; hold keys ~150 ms. Exit 0 = no page errors, 1 = page/step errors or failed loads (see report), 2 = harness couldn't run. Screenshot each scene and the busiest moment and compare against the guide: threats readable against the background, contrast, scale chart, palette. Other engines, or script missing: headless runs where possible plus a load-all-assets check, and report what wasn't driven.
- Build size vs the budget.
- Headless runs have no audio: list the sounds a human must listen to.

## 8. Credits and licenses → `CREDITS.md`

Every non-original asset: name, author, source URL, license and its requirements (attribution, commercial use, redistribution, embedding for fonts), modifications. Code libraries' licenses count too. Anything with unclear or non-commercial licensing is a **release blocker** — flag it. AI-generated assets are listed with the tool used.

## 9. Wrap up

Tell the developer:
- What is final, what is still placeholder (count by type), and which briefs wait for an outside source.
- Where the guide, manifest, briefs, generators and credits are.
- License issues (blockers first) and AI-generated assets.
- Build size and what a human must check (sounds, look on target screens).
- Next: polish/QA (feel, sound wiring and mix on final assets). Store-page work (`sbx-game-store`) can start once key art and real screenshots exist.
