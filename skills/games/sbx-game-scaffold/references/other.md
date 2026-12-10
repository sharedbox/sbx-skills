# Other engines and frameworks

For Pygame, LÖVE, MonoGame, Bevy, Defold, raylib, a custom engine or anything not covered by the other guides, apply the same skeleton using that ecosystem's conventions, with the engine project inside `game/` (for a custom engine in C++ or C#, use `custom-native.md` instead):

1. **Project setup** with the ecosystem's standard tool (e.g., `uv`/`pip` + `pyproject.toml` for Pygame, `cargo new` for Bevy, `dotnet new` for MonoGame), current stable versions checked at run time.
2. **Separate pure logic from engine code**: a `core`/`logic` module with no engine imports, unit-tested with the ecosystem's standard test runner (pytest, `cargo test`, xUnit, busted…).
3. **Input map**: a table from GDD §6 Action IDs to keys/buttons, and an `actions` API (`is_down("jump")`) that gameplay uses instead of raw keys.
4. **Balance config**: a data file (JSON/TOML/RON) with GDD `[MVP]` parameters, snake_case keys matching the GDD tables, and a typed loader that fails on missing keys.
5. **Screen flow**: a simple scene/state manager with one state per GDD §4.2 screen and working transitions.
6. **Display**: reference resolution, scaling and timestep from GDD §1 (fixed-timestep loop if the framework doesn't provide one).
7. **.gitignore** for the ecosystem's build outputs and caches.
8. **Code conventions** for the `CLAUDE.md`: the ecosystem's standard style guide (PEP 8 + `ruff format` for Python, `rustfmt`/clippy defaults for Rust, the LÖVE/Lua community style…), naming rules, and the formatter that ships with the toolchain.

## Verify

From `game/`: install dependencies, run the tests, and start the game briefly — headless where possible (e.g., `SDL_VIDEODRIVER=dummy` for Pygame, a `--frames N` debug flag that exits after N frames). If it can't run here, say what wasn't verified and give the commands.
