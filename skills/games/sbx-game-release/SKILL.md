---
name: sbx-game-release
description: Ships a finished game and supports it after launch (docs/GDD.md exists): a release gate using polish's bug table, store claims and licenses; versioning; reproducible production builds per platform, including a desktop wrapper for web games on Steam; upload scripts for itch.io (butler) and Steam (SteamPipe) via a test branch; release notes; a launch-day checklist; and the post-launch loop (bug intake, hotfixes, patch notes, updates, post-mortem). The last stage of the game-building workflow, after sbx-game-polish. Use it whenever the user wants to release, ship or launch the game, make a release or desktop build, upload or publish a build, decide "is it ready to ship?", write patch notes, plan launch day, or ship a hotfix or update — in any engine. Do NOT use it for store page copy, images or marketing (sbx-game-store), bug hunting (sbx-game-polish), or new features in an update (sbx-game-feature).
---

# Release and post-launch

Uploading a file is not a launch. This stage makes sure what ships is the right build, that it can be rebuilt and patched, that the stores' fixed steps are done in time, and that the first weeks after launch — when bugs surface and visibility is decided — have a plan.

You prepare everything and run what's local; **account actions are the developer's**: paying fees, signing in to store dashboards, entering credentials or 2FA, pressing "Release". Never put credentials in the repo or in commands you log.

## 1. Read the inputs

- **`CLAUDE.md`**: engine, build/test commands, folders.
- **`docs/POLISH.md`** bug table, **`CREDITS.md`**, **`docs/STORE.md`** (platforms, "Claims to re-check", demo plan, AI-disclosure decision), **`docs/MARKETING.md`** (dates), `docs/FEATURES.md`, `docs/ASSETS.md`.
- **`docs/GDD.md`**: §1 platforms, §9.3 saving and §14 persistence (save format and versioning), §14 technical targets (and a size budget, if it states one), §15 price/model (checked against the store pages), §16 languages, §17.2 the Launch milestone's exit criterion.
- **`docs/RELEASE.md`** if it exists — the resume point. Re-run gate items marked `fail` or not yet checked, and rebuild artifacts if the code changed since they were built.

If there's no `docs/GDD.md`, stop and suggest the earlier stages. If there's no polish/QA record (`docs/POLISH.md`), say the game hasn't had a QA pass and offer `sbx-game-polish` first; if the developer doesn't answer, continue and mark the "Bugs" gate item `fail` (no QA record).

**Language:** documents in the language of the "Language preferences" section if present (default en-US). Release notes and patch notes in the store language(s) from `docs/STORE.md`. Section numbers, tags, IDs and config keys stay untranslated.

## 2. Targets and dates

From `docs/STORE.md`/`docs/MARKETING.md` (ask only what's missing): stores and platforms, demo or not, release date, and whether this is a first release or an update. Read `references/packaging.md` for the engine's and stores' build and upload steps.

**Platform mismatch check**: a browser game can't ship on Steam as-is — it needs a desktop wrapper (see the reference). If the GDD says "web only" but the store plan includes Steam, raise it before building anything; with no answer, build the web targets and list the desktop build as a gate `fail`.

## 3. Release gate → `docs/RELEASE.md`

A checklist, each item **pass / fail / waived (by the developer, with reason)**. Don't ship on a `fail` without an explicit waiver.
- **Bugs**: no open **blocker** or **major** in `docs/POLISH.md`.
- **Tests, typecheck, build** green from a clean checkout.
- **Licenses**: no blockers in `CREDITS.md`; credits screen in-game matches it.
- **Store page** (from `docs/STORE.md`): Steam trailer uploaded (required), store page checklist complete, price matches GDD §15.
- **Store claims**: every item in "Claims to re-check" is shipped or removed from the page; screenshots still match the build; languages and system requirements match.
- **AI disclosure** answered per the decision recorded in `docs/STORE.md`.
- **Saves**: save format versioned; loading saves from the last public build (demo, beta, previous version) works or is migrated (GDD §9.3/§14).
- **Debug removed**: no debug overlay/keys, `window.__game`-style globals, cheat actions or test endpoints in the release build (or gated behind a dev flag stripped at build time).
- **Settings and first run**: fresh install with no save starts cleanly; options persist.
- **Performance/size** of the release build vs GDD §14 (record the size; compare only if §14 states a budget).
- **Launch milestone**: the GDD §17.2 Launch exit criterion is met.
- **Version shown** in-game matches the release.
- **Store steps due** (from `docs/MARKETING.md` and the reference): page live ≥ 2 weeks (Steam), build set live on the (unreleased) default branch and then build review submitted, demo, festival — list what the developer must do and by when.

## 4. Version and tag

- Semantic version (`1.0.0`; demo `1.0.0-demo` or its own line), from one source of truth the game reads (e.g., `package.json`, Godot project setting, Unity `bundleVersion`).
- Update `CHANGELOG.md` — the **player-facing** changelog (keep-a-changelog style: Added / Changed / Fixed), separate from GDD §20, which records design changes — commit, and tag `v1.0.0` if the project uses git. Don't push tags or anything else unless the developer asks.

## 5. Build every target

Write a **release script** (e.g., `npm run release` or `tools/release.*`) that builds every target from a clean checkout into `release/<version>/<target>/` (gitignored): web ZIP, desktop packages, engine exports, demo variants. Follow `references/packaging.md` for the engine and wrapper. Demo: `docs/STORE.md` defines its scope; the build flag that implements it comes from `sbx-game-feature` (see `docs/FEATURES.md` / `CLAUDE.md`) — if it doesn't exist yet, the demo is a gate `fail`, not something to hack in here. Version it `1.0.0-demo`.

For each artifact record name, size and checksum in `docs/RELEASE.md`.

## 6. Verify the artifacts, not the dev build

- **Web**: unzip the release ZIP to a temp folder and serve it statically on a fixed port in the background (stop it after). Drive it with the playtest script from `sbx-game-prototype` (`../sbx-game-prototype/scripts/web_playtest.mjs` next to this skill): `node <script> <url> <steps.json> .playtest/release/`; steps `press`, `down`/`up`, `click`, `move`, `wait`, `waitFor`, `shot`, `eval`; hold keys ~150 ms; exit 0 = no page errors, 1 = page/step errors or a failed resource load, 2 = harness couldn't run.
  - The release build has no `window.__game` or `debug_` actions, so drive it with **real input only** plus screenshots: start → play → reach a lose state by not defending (or a short win if feasible) → restart. Deeper state checks belong to the dev build, already covered by polish.
  - **Case check by script**: a local server on macOS/Windows forgives wrong-case paths, so compare every asset path the build references (and the files the game requests during the run) against the ZIP listing with exact case.
  - Check the ZIP against the store's limits.
- **Desktop**: **don't open visible windows on the developer's screen** — it interrupts their work. Check the package (contents, size, the game files inside it) and start it hidden or offscreen if the wrapper allows (e.g., Electron with `show: false` and a test flag that loads the game, logs errors to stdout and quits). Window, fullscreen, input, audio device and save location go on the "needs a human" list unless the developer asks you to open the app. Other OSes you can't run: say so; list them for the developer or CI.
- **Demo**: content limits hold; end screen shows the call to action.
- **Debug off**: press every `debug_` key listed in `CLAUDE.md` in the release build — nothing should happen — and check `window.__game` (or equivalent) is undefined.
- Script missing or other engine: run the exported build headless where possible, and report what wasn't driven.

## 7. Upload scripts (developer runs them)

Prepare, don't run with the developer's credentials:
- **itch.io**: `butler push` commands per channel with `--userversion` (see the reference); a dry checklist of the page's settings (embed size, platforms per file, pricing).
- **Steam**: SteamPipe `app_build`/`depot_build` VDF files per depot (and a separate set for the demo app), with `SetLive` on a **password-protected test branch** (the default branch can't be set live from a script); the `steamcmd +run_app_build` command (a `Preview` run first, which uploads nothing); then the checklist: test on the branch → set the build live on **default** in Steamworks (unreleased, so only developer accounts see it) → submit the build review (Valve reviews the default-branch build) → after approval, press **Release App** at launch time. Also list the one-time setup: depots in the store and developer packages, launch options per OS.
- **Mobile**: signed build steps; which track to upload to.

Write them into `docs/RELEASE.md` (and `tools/` scripts with placeholders for IDs, never secrets).

## 8. Release notes and launch day

- **Release notes / announcement**: what the game is, what's in this version, known issues, how to report bugs — from the real CHANGELOG, no invented quotes or numbers.
- **Launch-day checklist** in `docs/RELEASE.md` with times: final build live on the default branch, store page switches to released, announcement posts, community channels ready, press/creator keys already sent, someone watching reviews/forums for the first 48 h, a hotfix path ready.
- **Bug intake**: where players report bugs (store page/community link, form, Discord, email) and what to collect (version, OS, steps, save file location). An in-game report button is a feature (`sbx-game-feature`).

## 9. Post-launch loop

When the developer comes back after launch:
- **Triage** reports into the bug table in `docs/POLISH.md` (same columns, severities and statuses; add a `version` column if it's missing): severity, version, repro. Crashes and save-loss first.
- **Hotfix**: branch from the release tag, fix with a regression test (failing first), bump the patch version (`1.0.1`), rebuild, verify the artifacts (step 6), test on the store's test branch (Steam beta branch; on itch a separate hidden channel or a restricted test page), then ship with short patch notes. Saves must keep loading.
- **Updates** with new content go through `sbx-game-feature` (and polish), then back here with a minor version (`1.1.0`), patch notes and a store event/announcement.
- **Watch**: reviews, refund reasons, crash reports, metrics from GDD §19; feed design findings to GDD §18 open questions (with a version bump and a §20 line, like every GDD change).
- **Post-mortem** → `docs/POSTMORTEM.md` after the first month: what went right/wrong per stage of the workflow, numbers the developer shares (no invented ones), and what to do differently next game.

## 10. Wrap up

Tell the developer:
- Gate status (pass/fail/waived) and what blocks release, if anything.
- Mark the GDD §17.2 Launch milestone done when the game is out (version bump + §20 line).
- Version, artifacts (sizes, where), what was verified on which OS, what wasn't.
- The exact commands/steps they must run (uploads, dashboard actions) and the deadlines ahead.
- After launch: how to report bugs and how a hotfix will flow.
