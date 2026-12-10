# Web engines (Phaser, PixiJS, Kaplay, Three.js, Babylon.js)

Default stack: **TypeScript + Vite**, with the framework from GDD §14. Check current versions with `npm view <pkg> version`. If the official template exists (e.g., `npm create @phaserjs/game@latest`), you may use it, but then reshape it to the layout below and remove demo content.

## Layout (inside `game/`)

```
game/
index.html
package.json  tsconfig.json  vite.config.ts
public/assets/            # sprites, audio, fonts (served as-is)
src/
  main.ts                 # creates the game, registers scenes
  config/
    balance.json          # GDD §5/§7/§9 [MVP] parameters
    balance.ts            # typed loader + validation (throws on missing keys)
    input.ts              # Action IDs → keys/buttons (GDD §6)
    display.ts            # resolution, scale mode, fps (GDD §1)
  core/                   # pure logic, no framework imports — unit-tested
    state.ts              # game state; story flags if docs/STORY.md exists
  scenes/                 # BootScene, MenuScene, GameScene, PauseScene, GameOverScene
  ui/
tests/
  balance.test.ts
```

## Specifics

- **Input:** a small `Input` wrapper exposing `isDown(action)`, `justPressed(action)` keyed by Action ID; scenes never read raw keys. In Phaser, build it on `this.input.keyboard.addKeys` and the gamepad plugin (enable `input: { gamepad: true }` in the game config). Keep the Action ID → key table in `config/input.ts` as plain data (no Phaser import), so tests can load it.
- **Config:** import `balance.json` (Vite handles JSON imports; set `"resolveJsonModule": true` in tsconfig); `balance.ts` exports a typed object and fails loudly if a key is missing, so drift from the GDD is caught at startup.
- **Display:** Phaser `scale: { mode: Phaser.Scale.FIT, autoCenter: CENTER_BOTH }`, `pixelArt: true` and `roundPixels: true` for pixel art; base width/height from GDD §1.
- **Pause:** run `PauseScene` as an overlay (`scene.launch` + `scene.pause` on the game scene).
- **Tests:** Vitest (`npm i -D vitest`), script `"test": "vitest run"`. Tests import only from `src/core` and `src/config`; nothing there may import the framework (it touches `window` and breaks in Vitest's node environment).
- **Scripts:** `dev`, `build`, `preview`, `test`, plus `typecheck` (`tsc --noEmit`).
- **.gitignore** (root): `game/node_modules/`, `game/dist/`, `.DS_Store`, `*.log`.
- **Code conventions (defaults when GDD §14 is silent):** TypeScript `strict`; classes/types/scenes `PascalCase` (`GameScene.ts`), other files `camelCase.ts`, functions/variables `camelCase`, constants `UPPER_SNAKE_CASE`, config keys `snake_case` (they mirror the GDD); 2-space indent, LF, UTF-8; named exports; `src/core` and `src/config` never import the framework; tests in `tests/` as `<module>.test.ts`. Formatter/linter: Prettier + ESLint are the ecosystem standard, but they're extra dev dependencies — add them only if GDD §14 asks; otherwise document the style and rely on `typecheck`.

## Verify

From `game/`: `npm install && npm run typecheck && npm test && npm run build`. For a runtime check, start `npm run dev -- --port 5173 --strictPort` in the background and confirm the server responds (`curl -s localhost:5173`), then stop it. Then check it actually renders: if a browser tool is available, open the page; otherwise, if Chrome/Chromium is installed, run `npx vite preview --port 4317 --strictPort` in the background and take a headless screenshot with console logging (`chrome --headless=new --enable-logging=stderr --v=0 --virtual-time-budget=6000 --window-size=<w>,<h> --screenshot=shot.png http://localhost:4317/`). Look at the screenshot (it should show the menu) and at `CONSOLE` lines for uncaught errors; ignore GPU/display noise. Stop the server afterwards.
