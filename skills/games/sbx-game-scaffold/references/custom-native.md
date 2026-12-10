# Custom engine in C++ or C#

The developer is writing their own engine. The layout is fixed (below) so that build outputs, the solution and the asset pipeline are always in the same place. It's Visual Studio / MSBuild shaped: one solution at the root, one game project in `game/`, three build configurations.

## Layout (fixed)

```
build/                       # all compiler output — gitignored, created by the build
  debug/                     # final binaries per configuration
  development/
  release/
  intermediate/              # object files / obj per configuration
    debug/
    development/
    release/
docs/
game/
  assets/                    # source assets: sprites/ audio/ fonts/ data/ (data/balance.json lives here)
  source/                    # all game and engine code
  third-party/               # vendored libraries (SDL3, raylib, doctest…), each in its own folder with its license
  Game.vcxproj               # C++ — for C#, Game.csproj in the same place (see below)
tools/
  AssetCooker.py             # asset pipeline: game/assets → build/<config>/assets
Game.sln
AGENTS.md  CLAUDE.md  AGENT.md
```

Keep `build/` and its subfolders in the scaffold (with `.gitkeep` files, since the folders are part of the agreed layout) but gitignore their contents.

**C#:** a `.vcxproj` can only build C++, so a C# game uses `game/Game.csproj` (SDK-style) in the same place, with the same three configurations and the same output folders. Everything else in the layout is identical.

## Configurations

Three configurations, in both the solution and the project:

| Configuration | Purpose | C++ | C# |
|---|---|---|---|
| `Debug` | stepping through code | no optimization, full debug info, `GAME_DEBUG` defined, asserts on | `DEBUG;GAME_DEBUG`, `Optimize=false` |
| `Development` | daily playtesting | optimized (`/O2`), debug info, `GAME_DEVELOPMENT` defined, asserts and debug tools (F1 overlay, `debug_` actions, config reload) on | `GAME_DEVELOPMENT`, `Optimize=true`, `DebugType=portable` |
| `Release` | what ships | full optimization, `NDEBUG`, `GAME_RELEASE`; debug tools compiled out | `GAME_RELEASE`, `Optimize=true` |

Debug helpers from the skeleton (step 3.8) are compiled only when `GAME_DEBUG` or `GAME_DEVELOPMENT` is defined.

Map each configuration to its lowercase folder with a property, so output paths don't depend on the configuration name's case:

- **C++ (`Game.vcxproj`)**: per configuration, `<BuildDirName>debug|development|release</BuildDirName>`; `OutDir=$(SolutionDir)build\$(BuildDirName)\` and `IntDir=$(SolutionDir)build\intermediate\$(BuildDirName)\`. Platform `x64`; `LanguageStandard` = `stdcpp20` (or the GDD's); `game/source` and each `game/third-party/<lib>/include` on the include path; warning level 4. Write `Game.sln` with the three `Configuration|x64` pairs mapped to the project's.
- **C# (`Game.csproj`)**: `<Configurations>Debug;Development;Release</Configurations>`, `OutputType=Exe`, the current .NET LTS `TargetFramework` (check `dotnet --list-sdks`), `Nullable` and `ImplicitUsings` enabled; per configuration `BuildDirName` as above, `OutputPath=$(SolutionDir)build\$(BuildDirName)\`, `BaseIntermediateOutputPath`/`IntermediateOutputPath` under `build\intermediate\$(BuildDirName)\` (set `BaseIntermediateOutputPath` in a `game/Directory.Build.props` so restore uses it too), `AppendTargetFrameworkToOutputPath=false`. Create `Game.sln` with `dotnet new sln` + `dotnet sln add game/Game.csproj`, then add the `Development` configuration to the solution.

## Source layout (inside `game/source/`)

```
source/
  core/          # pure logic: rules, economy, state, story flags, save — no platform/graphics/audio headers or namespaces
  config/        # balance loader (reads assets/data/balance.json, fails loudly on missing keys), input map, display settings
  engine/        # the custom engine: window, renderer, audio, input backend, time/fixed-step loop, asset loading
  scenes/        # one scene/state per GDD §4.2 screen + the scene manager
  debug/         # FPS/scene overlay, config reload, debug_ actions (compiled out in Release)
  tests/         # unit tests for core/ and config/
  main.cpp | Program.cs
```

- **Engine dependencies**: the developer is building the engine, so keep third-party minimal: a platform layer (SDL3 is a safe default for window/input/audio; raylib if they want something simpler) and a JSON parser (C++: nlohmann/json or a single-header one; C#: `System.Text.Json`, built in). Use what GDD §14 names. Vendor C++ libraries under `game/third-party/<name>/` (headers, prebuilt libs or sources, `LICENSE`) — no system-wide installs; C# packages come from NuGet. If you can't download a library here, write the code against it, list what to put in `third-party/`, and say the build wasn't verified.
- **Input map**: `config/input` holds the GDD §6 Action ID → key/button table as plain data; `engine/` translates platform events into those actions; gameplay asks `input.isDown("jump")`.
- **Fixed timestep** loop in `engine/` with the GDD §1 timestep, rendering interpolated; reference resolution and integer scaling for pixel art.

## Tests without extra project files

The layout has one game project, so tests live in the same executable: `Game --run-tests` runs every test under `source/tests/` and exits with a non-zero code on failure, without opening a window.

- **C++**: doctest (single header in `third-party/doctest/`) with `DOCTEST_CONFIG_IMPLEMENT`; `main` runs `doctest::Context` when `--run-tests` is passed. Tests are compiled in Debug and Development, excluded from Release.
- **C#**: a tiny runner in `source/tests/` (methods marked with a `[Test]` attribute found by reflection, `Assert` helpers that throw) — no xUnit project needed. Compiled out of Release with `#if !GAME_RELEASE`.

Tests exercise `core/` and `config/` only, never the engine layer.

## `tools/AssetCooker.py`

The asset pipeline. Python 3, standard library only, so it runs anywhere without setup:

```
python tools/AssetCooker.py --config debug|development|release [--clean]
```

- Reads `game/assets/`, writes `build/<config>/assets/` (the game loads assets relative to its executable).
- For now it: validates that every JSON file in `assets/data/` parses (the strict key check stays in the game's config loader, so there's one list of keys), copies everything else unchanged, skips files whose output is newer than the source, and writes `build/<config>/assets/manifest.json` (path, size, hash). Real conversion steps (texture packing, audio transcoding) get added later — leave a clear `COOKERS` table keyed by file extension where they plug in.
- Exits non-zero with a readable message on any error.
- Hook it as a post-build step so the game always has fresh assets: C++ `PostBuildEvent` running `python "$(SolutionDir)tools\AssetCooker.py" --config $(BuildDirName)`; C# an `Exec` target `AfterTargets="Build"` doing the same. If Python might be missing on the developer's machine, say so in `CLAUDE.md`.

## Code conventions (defaults when GDD §14 is silent)

- **C++**: C++20; types and functions `PascalCase` (`GameState`, `LoadBalance()`), variables and parameters `camelCase`, members `m_camelCase`, constants `kPascalCase`, macros `GAME_UPPER_SNAKE`; files `PascalCase.h`/`.cpp`, one main type per pair; `#pragma once`; namespace `game` (`game::core`, `game::engine`); 4-space indent, braces on new lines; RAII and `std::unique_ptr` for ownership, no naked `new`/`delete`; no exceptions across the engine boundary unless GDD §14 allows them; `core/` includes only the standard library. Formatter: `clang-format` with a `game/.clang-format` (based on Microsoft style) — it ships with Visual Studio and LLVM.
- **C#**: .NET conventions — `PascalCase` types, methods and properties; `_camelCase` private fields; `camelCase` locals; file-scoped namespaces `Game.Core`, `Game.Engine`…; one type per file; nullable enabled with warnings as errors in `core/`. Formatter: `dotnet format` with the root `.editorconfig`.

## .gitignore

`build/*/` contents (keep the `.gitkeep` files: `build/**` then `!build/**/` and `!**/.gitkeep`), `.vs/`, `*.user`, `*.suo`, `*.VC.db`, `*.ipch`, `game/bin/`, `game/obj/` (in case a tool ignores the configured paths), `.DS_Store`.

## Verify

- **C# (any OS with the .NET SDK)**: from the root, `dotnet build Game.sln -c Debug`, `-c Development` and `-c Release`; check outputs landed in `build/<config>/` and intermediates in `build/intermediate/<config>/`; run `build/debug/Game --run-tests`; then start the game briefly (a `--frames N` debug flag that exits after N frames; on a machine without a display, say the window check wasn't verified).
- **C++ on Windows** with Visual Studio Build Tools: `msbuild Game.sln /p:Configuration=Debug /p:Platform=x64` (and Development, Release), then `build\debug\Game.exe --run-tests` and a `--frames 120` run.
- **C++ elsewhere** (macOS/Linux, no MSBuild): the `.vcxproj` can't be built here. Do a smoke compile of `core/`, `config/` and the tests with the local compiler (e.g., `clang++ -std=c++20 -Igame/source -Igame/third-party/doctest -DGAME_DEBUG` with a small test-only `main`) into `build/intermediate/debug/`, run the tests, and say clearly that the solution build and the game window were not verified, giving the developer the `msbuild` commands.
- In every case run `python tools/AssetCooker.py --config debug` and check the manifest was written.
