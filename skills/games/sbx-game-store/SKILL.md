---
name: sbx-game-store
description: Prepares a game's store presence and pre-launch marketing — store page copy, tags, capsule/cover images, real gameplay screenshots, trailer shot list, press kit, the demo's scope, and a dated marketing timeline (Coming Soon page, wishlists, festivals, announcement) — for Steam, itch.io, web portals or mobile stores, built from the GDD and the actual game, with every claim checked against what ships. This stage runs in parallel with production, starting once the game has real screenshots (usually during sbx-game-feature or after sbx-game-assets), and feeds sbx-game-release. Use it whenever the user wants a Steam/itch page, store description, capsule art, screenshots, trailer plan, press kit, demo plan, wishlists, Next Fest, or "how do I market my game?" — for a game built with the sbx workflow (docs/GDD.md exists). Do NOT use it to make in-game art or sound (sbx-game-assets), to build, upload or launch the game (sbx-game-release), or for paid ad campaigns.
---

# Store page and pre-launch marketing

A store page is the game's pitch to strangers who give it a few seconds. Two facts drive this stage:
- **Time is the main asset.** Pages gather wishlists/followers while they're live; Steam also requires the Coming Soon page to be live at least two weeks before release, after a review. Starting late is the most common and least fixable mistake.
- **Honesty is required, not just nice.** Stores reject pages whose screenshots or features don't match the game, and players refund over it. Every claim and image must come from the game as it will ship.

## 1. Read the inputs

- **`docs/GDD.md`**: §1 pitch/genre/platforms, §2 audience and comparable games, §3 pillars (the page's message), §4 core loop, §12 art style, §14 platforms/requirements, §15 monetization/price, §16 languages and accessibility, §17 scope and dates. Warn if Status isn't `Approved`.
- **`docs/STORY.md`** for the premise hook (no spoilers past the opening).
- The **game itself** (`CLAUDE.md` for how to run it), `docs/FEATURES.md` (what's `done`), `docs/ART_AUDIO_GUIDE.md`, `docs/ASSETS.md` and `CREDITS.md` (AI-generated assets, licenses).
- `docs/PLAYTEST.md` results — what players liked is often the best hook.
- **`docs/STORE.md`** if it exists — the resume point.

If there's no `docs/GDD.md`, stop and suggest `sbx-game-concept` — the page's message comes from the pillars and audience.

If the game has no real gameplay yet (only placeholders), say a public page now would show placeholders; offer to do the copy, plan and timeline now and the images later.

**Language:** documents in the language of the "Language preferences" section if present (default en-US). Store copy is written in the language(s) the developer sells in — ask if unclear; en-US is the usual primary store language.

## 2. Platforms and dates

Ask once (skip what's answered): **target stores** (Steam, itch.io, web portals, App Store, Google Play), **target release window**, **price/model** (from §15), **demo yes/no**, and any festival they're aiming at (e.g., Steam Next Fest). Then read `references/platforms.md` for those stores' rules and asset specs, and tell the developer about the fixed lead times (fees, reviews, the Steam two-week Coming Soon rule).

## 3. Positioning (before any copy)

In `docs/STORE.md`, settle the message:
- **Hook**: one sentence — genre + twist + feeling ("A lighthouse-keeper roguelite: hold the light through seven nights against what rises from the sea").
- **Three to five selling points** from the pillars, each provable by a screenshot or clip.
- **Comparable games** (§2 comparable games) — used for tags and to understand the audience, not to name-drop in copy.
- **Audience** and what they search for.

## 4. Store copy → `docs/STORE.md`

Per store, at its limits (see the reference): name, short description, long description (scannable: hook, selling points as short headed blocks with a GIF or image each, feature list, content/scope honestly stated), tags/genres (most specific and accurate first), languages (interface/audio/subtitles, from §16 — only what ships), accessibility features, system requirements (from §14 and measured build data), content descriptors/age ratings (GDD §1 age rating), price.

Rules:
- Every feature claim maps to something built (`done` in `docs/FEATURES.md`, or an `[MVP]` item that exists) **or** a `[V1]` item planned for launch. While the game is in production, a page may describe launch features, but list each `[V1]` claim in `docs/STORE.md` under "Claims to re-check" and re-check them against the build before the release review — cut any that won't ship. Never `[FUTURE]` items; features not in the build at review time must be clearly labeled as planned (Steam checks the page against the build).
- **No invented quotes, reviews, awards, player counts or press mentions.** Leave placeholders like `[press quote — add when you have one]`.
- **AI disclosure**: draft the answers for the store's content survey from the AI-generated column of `docs/ASSETS.md` (and any AI used at runtime). Assets, images or copy written by an AI agent (including code-made assets and the store materials from this stage) are a judgment call under the store's rules: show the developer what was AI-made, let them decide what to disclose, and record the decision in `docs/STORE.md`.

## 5. Visual assets → `store/` folder

Keep store images out of the game build (e.g., `store/<platform>/`), with sources and generators beside them.

- **Screenshots — always real gameplay.** Capture them from the running game at the store's size (Steam: at least 1920×1080).
  - Web: the playtest script from `sbx-game-prototype`, installed next to this skill at `../sbx-game-prototype/scripts/web_playtest.mjs`. Run a dev/preview build on a fixed port in the background (stop it after), then `PLAYTEST_SIZE=1920x1080 node <script> <url> <steps.json> <out-dir>`. Steps: `press`, `down`/`up`, `click`, `move`, `wait`, `waitFor`, `shot`, `eval`; hold keys ~150 ms; exit 0 = no page errors, 1 = page/step errors, 2 = harness couldn't run. Use debug actions (dev builds) to reach the interesting moments, then **turn the debug overlay off** (the scaffold's F1 toggle) before each `shot`. Copy the chosen shots to `store/<platform>/`.
  - **Check the game fills the frame**: a fixed-size canvas in a bigger window gives black bars or blurry upscaling. Use the game's scale mode (fit/zoom; integer zoom for pixel art) so the canvas fills 1920×1080, and check the PNG dimensions. Portrait mobile shots: e.g. `PLAYTEST_SIZE=1206x2622`.
  - Other engines (or script missing): the engine's screenshot capture or a debug key at the store resolution.
  - Pick variety: core verb, threat, progression/shop, another level, a dramatic moment. Look at every one before choosing.
- **Capsules/cover/key art**: from the game's own art (sprites, palette, logo). Compose them by code at exact sizes — e.g., a small HTML/canvas page per capsule using the game's sprites and fonts, opened as a `file://` URL with the playtest script and `PLAYTEST_SIZE=920x430` and steps like `[{"wait":800},{"shot":"header_capsule"}]` (wait for fonts), or write a **brief** for an artist (sizes, safe areas, logo legibility at small size, mood, references) when the art needs more than code can do. The game's name must be readable at the smallest capsule size — check it scaled down.
- **Logo**: transparent PNG; if none exists, a code-made wordmark from the guide's fonts/palette, or a brief.
- **Trailer** (required on Steam — a release blocker there): a shot list and script (≤ 60–90 s; gameplay in the first 5 seconds; hook → core loop → variety → escalation → title card + call to action "Wishlist now"), optionally each shot linked to the debug actions that reproduce it. Recording/editing is usually done by the developer; if a recording tool is available (e.g., ffmpeg), you may capture clips.

Record every image's source, size and the assets it uses (credits/licenses flow from `CREDITS.md`).

## 6. Demo plan (if any)

Define the demo's scope in `docs/STORE.md`: which content (usually the first part of the game or a fixed slice that shows the hook and core loop, 15–45 minutes), what's locked, the end screen (wishlist/buy call to action), and whether saves carry over. On Steam a demo is a separate app with its own page and build review, and Next Fest needs it public when the festival starts (see the reference for the review lead times). Implementing it — a build-time flag that limits content, tested and driven like any feature — goes through `sbx-game-feature`, and `sbx-game-release` packages it.

## 7. Press kit and community → `store/presskit/`

- Fact sheet (developer, release date/window, platforms, price, links), description, features, the screenshots, logo and key art, trailer link, contact. A `presskit.md` the developer can paste into a press-kit page.
- Community channels the developer wants (Discord, socials, newsletter, devlogs), with links on the store page.

## 8. Marketing timeline → `docs/MARKETING.md`

A dated plan counted back from the release date: page submission (review lead time), Coming Soon live (as early as there are good screenshots — months, not weeks, if possible), announcement post/trailer, devlog cadence, demo release, festival dates — look up the current edition's dates and registration deadline on the store's site, never guess them; for Next Fest, count back the demo review lead time, press/creator outreach (send keys 2–4 weeks before launch), launch week; for Google Play personal accounts, the 14-day closed test. Mark fixed store deadlines distinctly from recommendations. Note what to measure (wishlists/followers, page visits → wishlist conversion) and where to see it.

Rough wishlist or sales numbers from blogs are anecdotes, not benchmarks — don't present them as targets.

## 9. Verify

- Every image at the exact required size and format (check the files' dimensions programmatically); capsules readable when scaled down; screenshots from real gameplay with no debug UI.
- Copy within each store's character limits; every feature claim traced to a `done` feature; languages and requirements match the build.
- Specs that come from `references/platforms.md`: if you couldn't confirm them against the store's current docs, say so.

## 10. Wrap up

Tell the developer:
- Where the copy, images, press kit and timeline are; what still needs a human (trailer edit, artist key art, account setup and fees, submitting the page — you prepare, they press the buttons on store dashboards).
- The next fixed date (e.g., "submit the Steam page for review by …").
- Claims that need their confirmation (price, release window, languages).
- Next: keep the page updated as features land and re-check the "Claims to re-check" list; when the game is ready, `sbx-game-release` (if it isn't installed, give the developer the upload steps from `references/platforms.md`).
