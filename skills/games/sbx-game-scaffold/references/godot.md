# Godot 4

Use the current stable Godot 4.x (check `godot --version` if installed). Default to **GDScript** unless GDD §14 says C#. Godot project files are text, so you can write them directly; the editor fills in the rest (`.godot/`, `.import` files) on first open.

## Layout (inside `game/` — `res://` is `game/`)

```
game/
project.godot
icon.svg
assets/  sprites/ audio/ fonts/
data/
  balance.json                 # GDD §5/§7/§9 [MVP] parameters
scripts/
  autoload/
    config.gd                  # loads data/balance.json; fails loudly on missing keys
    game_state.gd              # run state; story flags if docs/STORY.md exists
    scene_router.gd            # change_scene_to_file wrappers for the GDD §4.2 flow
  core/                        # pure logic (RefCounted classes, no Node deps) — unit-tested
scenes/
  boot.tscn  main_menu.tscn  game.tscn  pause_menu.tscn  game_over.tscn
  ui/
tests/
  test_config.gd
```

## Specifics

- **Input map:** write Action IDs into `project.godot` under `[input]` (one entry per GDD §6 action, with `InputEventKey` / `InputEventJoypadButton` events), or create them in a boot-time script with `InputMap.add_action` if hand-writing the serialized events is error-prone. Gameplay uses `Input.is_action_pressed("jump")` only.
- **Autoloads:** register `Config`, `GameState`, `SceneRouter` in `[autoload]`.
- **Display:** `[display]` `window/size/viewport_width/height` from GDD §1; for pixel art `window/stretch/mode="viewport"`, `window/stretch/scale_mode="integer"`, and `rendering/textures/canvas_textures/default_texture_filter=0` (nearest). Physics tick from the GDD timestep (`physics/common/physics_ticks_per_second`).
- **Pause:** `pause_menu` uses `process_mode = PROCESS_MODE_ALWAYS`; toggle `get_tree().paused`.
- **Tests:** GUT or gdUnit4 are common but are addons to download; if you can't fetch them, write a minimal headless test runner (`tests/run_tests.gd` extending `SceneTree`, run with `godot --headless -s tests/run_tests.gd`) and say so. Scripts run with `-s` don't load autoloads, so tests target `scripts/core/` and the config loader as plain classes, never the `Config` autoload.
- **.gitignore** (root): `game/.godot/`, `*.translation`, `game/export_presets.cfg` if it contains credentials (e.g., keystore passwords), `.DS_Store`, `game/build/`.
- **Code conventions (defaults when GDD §14 is silent):** the official GDScript style guide — files and folders `snake_case` (`game_state.gd`, `main_menu.tscn`), `class_name` `PascalCase`, functions/variables `snake_case`, constants and enum values `UPPER_SNAKE_CASE`, signals in past tense (`health_changed`), private members with a leading `_`; tabs for indentation (Godot's default); static typing everywhere (`var speed: float`, typed returns); `scripts/core/` never extends `Node`. For C#, the .NET conventions (`PascalCase` members, `_camelCase` private fields). Formatter: `gdformat` (gdtoolkit) if the developer has it — document, don't require.

## Verify

Run from `game/` (or pass `--path game`). If `godot` is on the PATH: `godot --headless --import` (Godot 4.3+; on older versions `--editor --quit`) to check the project opens without errors, then run the tests headless, then `godot --headless --quit-after 120` (~120 frames) from the main scene to confirm it boots. If Godot isn't installed, say so and give the developer these commands.
