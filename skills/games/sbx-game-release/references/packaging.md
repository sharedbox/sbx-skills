# Packaging and uploading — per engine and store

Checked in December 2026 (official docs where linked; rows marked *(community)* come from developer reports); confirm commands and flags against the linked pages before relying on them, and say so when you couldn't.

## Contents
- Web builds (itch.io, portals)
- Web game → desktop (Steam): wrappers
- Godot exports
- Unity builds
- itch.io: butler
- Steam: SteamPipe
- Mobile: signing and submission
- Build hygiene (all engines)

## Web builds

- Production build with relative paths (Vite: `base: './'`), no source maps unless intended, no dev-only globals (`window.__game`, debug actions) — or gate them behind a dev flag that the production build strips.
- itch.io HTML5 ZIP: `index.html` at the root, ≤ 1,000 files, ≤ 500 MB extracted, ≤ 200 MB per file, paths ≤ 240 chars, **case-sensitive names** — check that every referenced path matches the file's exact case.
- Test the built ZIP, not the dev server: unzip into a temp folder, serve it statically, drive it with the playtest script.

## Web game → desktop (Steam)

Steam sells downloadable apps, so a browser game needs a desktop wrapper:

| Wrapper | Pros | Cons |
|---|---|---|
| **Electron** | most documented path for Phaser/three.js games; bundled Chromium = same rendering everywhere; Steam via `steamworks.js` (or `steamworks-ffi-node`) — *check the library's maintenance status at run time; forks exist* | ~100+ MB download |
| **NW.js** | used by shipped Steam games (e.g., CrossCode); bundled Chromium | smaller ecosystem |
| **Tauri** | small download | uses the system webview (rendering differs per OS → test all three); Steam integration needs Rust; *(community)* Steam overlay often doesn't hook the webview |

Default to Electron unless size is critical. Essentials:
- Load the built game from local files (or a custom protocol), not a server.
- `backgroundThrottling: false` only if audio/simulation must keep running when unfocused; otherwise pause on blur.
- Fullscreen toggle, window title/icon, no DevTools or menu bar in release, quit handling.
- Steam overlay with Electron needs the library's opt-in (e.g., `electronEnableSteamOverlay()` in steamworks.js) and is unreliable on some platforms — test it; achievements/cloud saves via the same library.
- Electron fuses/security switches modify the binary and break its ad-hoc signature, so macOS kills the app at launch: with electron-builder, re-sign after flipping fuses (`resetAdHocDarwinSignature: true`) and verify with `codesign --verify --deep` in the release script.
- Package with `electron-builder` or Electron Forge per OS. Building Windows packages on macOS may need Wine or a CI runner on Windows; code signing needs the developer's certificates. **macOS builds on Steam must be 64-bit and notarized by Apple** ([Steam platforms](https://partner.steamgames.com/doc/store/application/platforms)), with entitlements `disable-library-validation` and `allow-dyld-environment-variables` and no app sandbox.

Sources: [Phaser: publishing web games on Steam with Electron](https://phaser.io/news/2025/03/publishing-web-games-on-steam-with-electron) · [steamworks.js](https://github.com/ceifa/steamworks.js) · [steamworks-ffi-node](https://github.com/ArtyProf/steamworks-ffi-node).

## Godot exports

- Install export templates matching the editor version (`--headless --export-release "<preset>" <path>` needs them). `<path>` is relative to the folder with `project.godot`, and its directory must already exist (`mkdir` first). Presets live in `export_presets.cfg` (commit it; keep credentials out).
- **Godot 4 C# projects can't export to web.**
- Web export: needs cross-origin isolation headers for threads unless exported without threads (Godot 4.3+ supports a no-threads web export, which suits itch.io).
- macOS: signing and notarization — required on Steam too (see above).

## Unity builds

- Batchmode build via a static method in an `Editor` folder: `-batchmode -quit -projectPath <path> -logFile <file> -executeMethod Builder.BuildWindows` (Unity 6 also has `-activeBuildProfile <profile> -build <path>`). Make failures fail: throw or `EditorApplication.Exit(1)`, and read the log — `-quit` can hide errors. One method per target; set version (`PlayerSettings.bundleVersion`), product name and company name. Use the `unity:*` skills (e.g., unity-cli, optimize-web) when available.
- Strip development builds' debug flags; IL2CPP vs Mono per platform needs.
- WebGL on itch.io: compressed builds (Brotli/gzip) fail without server headers unless **Decompression Fallback** is enabled.

## itch.io: butler

Official: [pushing builds](https://itch.io/docs/butler/pushing)

```
butler login            # or BUTLER_API_KEY env var for CI / non-interactive
butler push <dir-or-zip> <user>/<game>:<channel> --userversion 1.0.0
```

- Channels per platform, kebab-case: `html5`, `windows`, `mac`, `linux` (names containing `win`/`windows`, `mac`/`osx`, `linux`, `android` are auto-tagged; one channel can carry several, e.g. `win-linux-mac`); demo as a separate game or `windows-demo`. Don't name channels after versions — use `--userversion`.
- butler uploads only changed blocks; players using the itch app get patches.

## Steam: SteamPipe

Official: [uploading](https://partner.steamgames.com/doc/sdk/uploading) · [updating](https://partner.steamgames.com/doc/sdk/updating)

- Build scripts: an `app_build_<appid>.vdf` pointing to one `depot_build_<depotid>.vdf` per depot (usually one depot per OS), with `ContentRoot`, `BuildOutput` and file mappings (`LocalPath` / `DepotPath` / `recursive`).
- Upload: `steamcmd +login <user> +run_app_build <path>/app_build_<appid>.vdf +quit` — omit the password so steamcmd prompts (never put it in scripts); Steam Guard on first login (`set_steam_guard_code` in CI). Set `"Preview" "1"` in the app build for a dry run that uploads nothing.
- `SetLive` in the app build pushes the build to that branch immediately — use a **password-protected beta/test branch** (the default branch can't be set live from a script), test there, then set the default branch live on the Steamworks site.
- One-time setup: depots must be in both the store package and the developer comp package; launch options per OS (Installation › General) must be set and published, or the game won't start from Steam.
- The demo is its own app ID with its own depots and builds.
- Release flow ([review process](https://partner.steamgames.com/doc/store/review_process)): upload → test on the beta branch → **set live on default** (the app is unreleased, so only developer accounts see it) → submit build review (Valve reviews the default-branch build) → approval → press **Release App** at launch time. Approved apps never release by themselves.

Credentials never go into the repo; use the developer's own login or CI secrets.

## Mobile

- **Android**: release AAB signed with an upload key (keep the keystore and passwords out of git — back them up); `versionCode` must increase with every upload (max 2100000000); Play App Signing is mandatory for new apps; Play Console tracks (internal → closed → production); personal accounts' 14-day closed test.
- **iOS**: Xcode archive signed with the developer's team; the build number must be unique per version (increase it every upload); TestFlight internal testers need no review, external testers need Beta App Review.

## Build hygiene (all engines)

- One version number source (e.g., `package.json` version / project setting) that the game shows in the title or options screen and that matches the tag and the release notes.
- Reproducible: a script (`npm run release:*` or `tools/release.*`) that builds every target from a clean checkout.
- Record build sizes; compare with GDD §14 if it states a budget.
- Keep each shipped build's artifacts (or the commit tag) so a reported bug can be reproduced on the exact version.
