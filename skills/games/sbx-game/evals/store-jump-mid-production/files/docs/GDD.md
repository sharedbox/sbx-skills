# GDD — Last Light (working title)

> **Version:** 0.1 · **Date:** 2026-12-01 · **Status:** Approved
> **Author(s):** Developer + Claude (design partner)
> This is a living document: bump the version and the changelog (section 20) on every relevant change.

**Priority legend** used throughout the document (always written with brackets, including in table cells):
- **[MVP]**: must exist in the first playable.
- **[V1]**: must exist at launch.
- **[FUTURE]**: idea kept for later, out of current scope.

> The developer asked to skip the interview. Everything not stated in the original brief (lighthouse keeper, defend the lamp from sea creatures at night, spend salvaged scrap on upgrades during the day, ~15 min runs, desktop browser, keyboard + mouse, engine chosen by Claude) is marked `[ASSUMPTION]` and collected in section 18.

---

## Contents

1. Overview
2. Audience and market
3. Design pillars
4. Core loop and game structure
5. Mechanics
6. Controls and input
7. Characters and entities
8. World, levels and level design
9. Progression and economy
10. Narrative
11. Interface (UI/UX)
12. Art direction
13. Audio
14. Technical requirements
15. Monetization
16. Accessibility and localization
17. Scope, MVP and roadmap
18. Risks and open questions
19. Metrics and playtesting
20. Changelog

---

## 1. Overview

| Field | Value |
|---|---|
| **Title (working)** | Last Light `[ASSUMPTION]` |
| **Genre / subgenre** | Top-down 2D wave-defense action roguelite (twin-stick-style aiming with mouse) |
| **Platform(s)** | Web — desktop browsers only (Chrome, Firefox, Edge, Safari latest 2 versions) |
| **Engine / technology** | see section 14 (single source) |
| **Units & conventions** | 1 world unit = 1 px at the reference resolution **1280×720**. Origin top-left, **x right, y down** (Phaser convention). Angles in degrees, 0° = right (east), clockwise positive. Time in seconds, speeds in px/s. Fixed physics step **60 Hz** (Arcade Physics); rendering at display refresh. The lighthouse center is the world origin point **(640, 360)**. |
| **Perspective** | 2D top-down, single fixed screen (no scrolling) |
| **Game mode** | Single-player |
| **Session length** | One run ≈ 15 min (7 nights + 6 days) |
| **Total length** | Endless replayability; ~3–5 h to first win, ~10 h to see all upgrades `[ASSUMPTION]` |
| **Age rating** | ~PEGI 7 / ESRB E10+ (stylized creature violence, no gore) `[ASSUMPTION]` |
| **References** | *Kingdom*-likes: day/night rhythm where day = build, night = survive. *Vampire Survivors*-likes: short runs, escalating swarms, run-scoped power growth. Classic tower/base-defense (e.g., missile-defense arcade games): protect a fixed central object rather than yourself. *Slay the Spire*-likes: choosing 1 of 3 offers each day to build a run-specific "deck" of upgrades. |

**Elevator pitch (1–2 sentences):**
> "In Last Light, you are the last lighthouse keeper on a storm-battered rock who must keep the lamp burning until dawn using a harpoon gun and the lighthouse beam itself, in a moody, lantern-lit sea where things crawl out of the dark."

**Hook (what makes the game unique):**
The lamp is both **what you protect and your strongest weapon**. You steer the beam with the mouse: it repels and burns creatures, but every second it burns costs **oil**, and when oil runs out the lamp dims — and a dim lamp is easier to reach. Every night is a tension between shining (safety now) and saving oil (safety later).

**Player fantasy (what the player feels/experiences):**
Lonely, stubborn competence: a keeper alone against the dark, sweeping the beam across the waves, harpooning things just before they reach the rocks, and watching dawn break with the lamp still lit.

---

## 2. Audience and market

- **Primary audience:** 16–35, mid-core PC players who enjoy short-run roguelites and play in browser tabs (itch.io, web portals) during breaks. `[ASSUMPTION]`
- **Secondary audience:** casual players drawn by the atmospheric theme.
- **Competing/comparable games:** survivor-likes (great power fantasy, but you protect only yourself — here you protect a fixed point, which creates positional decisions); day/night builders (strong rhythm, but slow — here a full run is 15 min); base-defense arcade games (tight, but no run-to-run build variety).
- **Why now / why this game:** browser roguelites with no install are popular on web portals; a single-screen game with a strong theme is achievable for a small team.

---

## 3. Design pillars

1. **The light is life:** the lamp is the objective, the weapon and the resource. Every new feature should touch the light (its oil, its beam, its health) or justify why not.
2. **Tension of the night, calm of the day:** nights are loud, fast and dangerous; days are quiet, readable, and all about decisions. Never mix the two (no combat during the day, no shopping at night).
3. **Fifteen minutes, every time:** a run must fit in a break. Nights are short, days are timed-optional, no grinding inside a run.
4. **Readable in the dark:** despite the dark theme, every threat must be visible and telegraphed. Deaths come from choices, not from things the player couldn't see.

**Anti-pillars (what the game is NOT):**
- Not a city/base builder: no free placement of buildings.
- Not a story game: no dialogue trees or cutscenes.
- Not a grind: no permanent stat inflation that makes skill irrelevant.
- Not a bullet hell: enemy projectiles are rare and slow.

---

## 4. Core loop and game structure

### 4.1 Loops

| Loop | Duration | Description |
|---|---|---|
| **Micro (seconds)** | 2–10 s | spot a creature in/near the beam → aim → harpoon it (or sweep beam onto it) → collect scrap it drops on the rocks |
| **Core (minutes)** | ~2 min | Night (survive 60–100 s) → Dawn (scrap auto-collected) → Day (pick 1 of 3 upgrades, buy repairs/oil) → next Night |
| **Meta (hours/sessions)** | sessions | finish/lose a run → earn **Logbook pages** → unlock new upgrades in the pool and new starting keepers `[V1]` → attempt a run again |

Main loop diagram:

```
[Night: defend lamp] → [Scrap] → [Day: upgrades / oil / repair] → [Harder night] → [Night]
         └── run ends (lamp destroyed or Night 7 survived) → [Logbook pages] → [Unlocks] → [New run]
```

### 4.2 Game flow (screens)

```
Boot/Preload → Main menu → (New run | Logbook [V1] | Options | Credits)
     → Night ⇄ Pause
     → Day (shop) → Night … (×7)
     → Run over (Defeat | Dawn Victory) → Results → Main menu
```

### 4.3 Win and lose conditions
- **Win:** survive Night 7 (the "Long Night") with Lamp HP > 0. The sun rises → victory screen.
- **Lose:** Lamp HP reaches 0 at any time. The keeper cannot die (see 5.2); being knocked down costs time, not the run.
- **What happens on losing (penalty/retention):** the run is lost; all scrap and upgrades are discarded. The player earns Logbook pages = nights survived (+3 on victory) `[V1]`, shown on the Results screen with "One more night?" button (single click to restart).

---

## 5. Mechanics

Numbers are starting balance values, not final ones, in the units defined in section 1. All values live in `/data/*.json` (section 14).

### 5.1 Global systems
- **Physics/collision:** Phaser Arcade Physics, no gravity (top-down). Collision layers:
  - `keeper` collides with `rocks` (island boundary) and `lighthouse` (solid circle, r = 40 px).
  - `creature` overlaps `lighthouse` (triggers attack state), overlaps `keeper` (contact damage → knockdown), does **not** collide with other creatures (they may overlap; separation via light steering, see 7.2).
  - `harpoon` overlaps `creature`; ignores everything else; destroyed at screen edge.
  - `beam` is not a physics body — it's a cone test (angle + range) evaluated each physics step.
- **Combat/damage:** `damage_dealt = base_damage × (1 + sum of % bonuses)`, rounded to integer, min 1. Creatures have no armor in [MVP]. Creatures flash white 0.08 s when hit; no invulnerability frames on creatures. Knockback on harpoon hit: 40 px away from keeper. No friendly fire.
- **Camera:** fixed, whole island visible at 1280×720 letterboxed (FIT scale mode). Screen shake: 0.15 s / intensity 0.004 when lamp takes a hit; 0.3 s / 0.008 when lamp drops below 25%. Shake toggleable (section 16).
- **Time:** phases are **Night** (timed, combat) and **Day** (untimed shop, player clicks "Light the lamp" to continue). Pause (Esc) freezes everything during Night; Day is already paused by nature. No slow motion in [MVP]; 0.25 s hit-stop at 0.2× time scale on lamp near-destruction (< 10% HP) `[V1]`.
- **Randomness:** used for (a) spawn side and position on the sea ring, (b) which creature type from the night's spawn table, (c) the 3 upgrade offers each day, (d) scrap drop amount within a range. Each run has a **seed** (shown on Results, enterable in Options `[V1]`) feeding a seeded PRNG (mulberry32). Anti-frustration: no more than 3 consecutive spawns from the same 90° quadrant; the day's 3 offers never contain duplicates and never offer an upgrade already at max level.

### 5.2 Keeper movement — [MVP]
- **Description:** the keeper walks around the rocky island ring around the lighthouse with WASD.
- **Purpose:** positioning near the threatened side (Pillar 4, readable decisions) and collecting scrap.
- **Rules:**
  1. Input vector from WASD/arrows, normalized (diagonals are not faster).
  2. Velocity accelerates toward `input × move_speed` at `accel`; decelerates at `decel` when no input.
  3. The keeper is confined to the island: an annulus between the lighthouse (r = 40) and the shoreline (r = `island_radius`). Leaving the annulus is blocked (position clamped).
  4. On contact with a creature: keeper is **knocked down** for `knockdown_time` (cannot move or shoot), pushed 60 px toward the lighthouse, then gets `invuln_time` of invulnerability (blinking). The keeper has no HP.
- **Parameters:**

| Parameter | Starting value | Unit | Notes |
|---|---|---|---|
| move_speed | 180 | px/s | |
| accel | 1400 | px/s² | |
| decel | 1800 | px/s² | |
| island_radius | 200 | px | from lighthouse center; sea beyond |
| keeper_radius | 12 | px | hitbox circle |
| knockdown_time | 1.2 | s | |
| invuln_time | 1.0 | s | after getting up |

- **Feedback:** footstep taps on rock; dust puff on knockdown; "oof" grunt; stars over head while down.
- **Interactions:** harpoon (5.3) fires from keeper position; scrap pickup (5.5) by proximity.
- **Edge cases:** knocked down while touching the lighthouse → pushed along tangent instead. Two creatures touching on the same frame → one knockdown only. Knocked down during the night's final second → knockdown cancelled at dawn.
- **Acceptance criteria:**
  - Holding D from standstill reaches 180 px/s in ≤ 0.15 s; releasing stops in ≤ 0.12 s.
  - Holding W+D moves at 180 px/s, not 254.
  - The keeper can never be rendered outside r ∈ [40+12, 200−12] from the lighthouse center.
  - Touching a crawler disables input for 1.2 s, then 1.0 s of no further knockdowns.

### 5.3 Harpoon gun — [MVP]
- **Description:** left-click fires a harpoon from the keeper toward the mouse cursor.
- **Purpose:** the precise, free, skill-based tool (Pillar 4). Contrasts with the beam, which is area-based and costs oil.
- **Rules:**
  1. Hold or click LMB: if `cooldown` has elapsed and keeper is not knocked down, spawn a harpoon at the keeper, direction = keeper→cursor.
  2. Harpoon travels in a straight line at `harpoon_speed` up to `harpoon_range`, then despawns.
  3. On first overlap with a creature: deal `harpoon_damage`, apply knockback, despawn (unless `pierce` > 0: decrement and continue).
  4. Holding LMB auto-fires at the cooldown rate.
- **Parameters:**

| Parameter | Starting value | Unit | Notes |
|---|---|---|---|
| harpoon_damage | 10 | HP | |
| harpoon_cooldown | 0.45 | s | |
| harpoon_speed | 700 | px/s | |
| harpoon_range | 520 | px | reaches spawn ring edge |
| harpoon_pierce | 0 | creatures | upgrades raise it |
| harpoon_knockback | 40 | px | |

- **Feedback:** "thunk" + rope whip SFX; small recoil (keeper sprite offset 2 px); hit spark + creature white flash; dull "plip" on miss into water.
- **Interactions:** creatures inside the beam take +25% harpoon damage ("Exposed" — `beam_exposed_bonus`). Upgrades modify every parameter.
- **Edge cases:** cursor exactly on the keeper → fire at last valid direction (default 0°). Cursor outside canvas → still aims using last known position. Harpoon hits two creatures on the same frame → damages the nearest one only (if pierce 0).
- **Acceptance criteria:**
  - Holding LMB for 4.5 s fires exactly 10 harpoons (±1).
  - A 30-HP Crawler dies in exactly 3 unexposed hits; exposed hits deal 13 (12.5 rounded) and also kill it in 3.
  - No harpoon fires while knocked down.

### 5.4 Lamp beam and oil — [MVP]
- **Description:** the lighthouse lamp projects a beam cone that rotates toward the mouse cursor. Holding RMB **focuses** the beam: it narrows, burns creatures and pushes them back, but drains oil quickly. The lamp also passively burns a little oil to stay lit.
- **Purpose:** Pillar 1 — the light is objective, weapon and resource.
- **Rules:**
  1. Beam direction rotates toward the angle (lighthouse center → cursor) at `beam_turn_speed` (it lags — it's a heavy lamp).
  2. **Idle beam** (RMB not held): cone of `beam_idle_width`° and `beam_range` px. Creatures inside are **Exposed** (visible + take +25% harpoon damage) and move at `beam_slow` speed multiplier. Oil cost: `oil_idle_drain`/s.
  3. **Focused beam** (RMB held, oil > 0): cone narrows to `beam_focus_width`°, deals `beam_focus_dps` to creatures inside (applied each physics step × dt) and pushes them outward at `beam_push` px/s. Oil cost: `oil_focus_drain`/s.
  4. Outside the beam, the sea is dark: creatures are drawn only as glowing eyes beyond `dark_visibility_radius` from the lighthouse (inside that radius, the lamp's ambient glow shows them fully).
  5. **Oil** starts each run at `oil_max`. At 0 oil: lamp is **Dimmed** — no focus, idle beam width halves, ambient glow radius shrinks to 60%, and creatures attacking the lamp deal ×1.5 damage. Oil is only refilled during the Day (section 9).
- **Parameters:**

| Parameter | Starting value | Unit | Notes |
|---|---|---|---|
| beam_range | 460 | px | from lighthouse center |
| beam_turn_speed | 240 | deg/s | |
| beam_idle_width | 40 | deg | full cone angle |
| beam_focus_width | 18 | deg | |
| beam_slow | 0.7 | × speed | idle and focus |
| beam_exposed_bonus | 0.25 | % dmg | to harpoon only |
| beam_focus_dps | 14 | HP/s | |
| beam_push | 50 | px/s | outward |
| oil_max | 100 | oil | |
| oil_idle_drain | 0.15 | oil/s | ≈ 13 oil over a 90 s night |
| oil_focus_drain | 6 | oil/s | ≈ 14 s of focus from full |
| dark_visibility_radius | 230 | px | ambient glow radius |
| dimmed_damage_mult | 1.5 | × | lamp damage taken while dimmed |

- **Feedback:** beam is a soft additive gradient cone; focusing adds a bright core, hum SFX rising in pitch, embers on burning creatures. Oil gauge on HUD pulses red under 20. Dimming: lamp sputter SFX + flicker.
- **Interactions:** harpoon Exposed bonus; creature AI (Shade flees the beam, 7.2); upgrades (lens, reservoir, etc.).
- **Edge cases:** RMB held at 0 oil → idle beam only, "click-sputter" SFX once per press. Cursor inside lighthouse radius → beam keeps last direction. Oil cannot go negative; drains clamp at 0 within the frame.
- **Acceptance criteria:**
  - Moving cursor 180° around takes the beam 0.75 s to follow.
  - Holding RMB from 100 oil empties the tank in ≈ 16.3 s (combined drain 6.15 oil/s; accept 16–17 s).
  - A Crawler (30 HP) held inside the focused beam dies in ≈ 2.1 s.
  - At 0 oil, a Crawler attack on the lamp deals 1.5× its normal damage.

### 5.5 Lamp health and creature attacks — [MVP]
- **Description:** the lamp (lighthouse) has HP. Creatures that reach the lighthouse base attack it.
- **Purpose:** the lose condition; makes positioning and beam use matter.
- **Rules:**
  1. Lamp starts each run at `lamp_hp_max`. HP persists between nights; only repaired in the Day.
  2. A creature whose body touches the lighthouse circle (r = 40) enters Attack state and deals its `damage` every `attack_interval` until killed.
  3. When Lamp HP ≤ 0 → immediate run over (Defeat).
- **Parameters:**

| Parameter | Starting value | Unit | Notes |
|---|---|---|---|
| lamp_hp_max | 100 | HP | |
| lighthouse_radius | 40 | px | |

- **Feedback:** stone crack SFX + screen shake per hit; HUD lamp bar flashes; lighthouse sprite shows cracks at 66% and 33%.
- **Interactions:** Dimmed multiplier (5.4); Repair in Day (9.2).
- **Edge cases:** lamp reaches 0 on the same frame the night timer ends → Defeat (damage resolves first).
- **Acceptance criteria:** one Crawler left alone at the lighthouse destroys a full lamp in 100 / 5 × 1.0 s = 20 s.

### 5.6 Scrap drop and collection — [MVP]
- **Description:** killed creatures drop scrap on the rocks (or bob in the shallows); the keeper walks over it to collect.
- **Purpose:** risk/reward positioning — leave the threatened side to grab scrap?
- **Rules:**
  1. On death, a creature drops `scrap_min..scrap_max` scrap (uniform integer) as one pickup at its position, clamped to the island ring at most 30 px beyond the shoreline (`r ≤ 230`).
  2. Keeper within `pickup_radius` → scrap flies to keeper over 0.2 s and is added.
  3. At dawn, all remaining scrap on the map is auto-collected at `dawn_collect_ratio` (50%).
- **Parameters:**

| Parameter | Starting value | Unit | Notes |
|---|---|---|---|
| pickup_radius | 36 | px | magnet upgrade raises it |
| dawn_collect_ratio | 0.5 | × | |

- **Feedback:** coin-like metallic clinks, rising pitch for quick consecutive pickups; "+N" floating text.
- **Edge cases:** scrap dropped beyond r = 230 is clamped inward. Scrap has no despawn timer.
- **Acceptance criteria:** walking over a 3-scrap pickup increases the counter by 3; leaving 10 scrap uncollected yields 5 at dawn.

### 5.7 Night/Day cycle and spawning — [MVP]
- **Description:** each night lasts a fixed time while creatures spawn from the sea ring; after the timer ends, remaining creatures retreat and the Day begins.
- **Purpose:** Pillars 2 and 3 — rhythm and fixed run length.
- **Rules:**
  1. Night N has duration `night_duration[N]` and a spawn budget `spawn_points[N]` (see 8). The director spends the budget evenly over the first 85% of the night, picking creature types from that night's table weighted by `weight`, each costing its `cost`.
  2. Spawn position: random angle (respecting the 3-in-a-row quadrant rule), radius `spawn_radius` from lighthouse center (offscreen-ish sea ring; clamp to canvas + 40 px margin).
  3. When the timer reaches 0: "Dawn" — all living creatures switch to Retreat (move outward, then despawn), no more damage dealt, scrap auto-collect (5.6), transition to Day after 2.5 s.
  4. Day: shop screen (section 9). Clicking "Light the lamp" starts Night N+1.
- **Parameters:**

| Parameter | Starting value | Unit | Notes |
|---|---|---|---|
| nights_per_run | 7 | nights | |
| spawn_radius | 560 | px | |
| dawn_transition | 2.5 | s | |

- **Feedback:** night start horn + music swell; last 10 s: sky edge warms; dawn: gulls + bright chord.
- **Edge cases:** pausing freezes the timer. Creatures mid-attack at dawn stop immediately.
- **Acceptance criteria:** a run with no upgrades has total Night time of 615 s (section 8); spawn budget of each night is fully spent by 85% of its duration.

### 5.8 Daily upgrade draft — [MVP]
- **Description:** each Day the player is offered 3 random upgrades and may buy any number they can afford, plus fixed services (oil, repair). Unbought offers vanish.
- **Purpose:** run variety (roguelite build-crafting) and the "calm decision" half of Pillar 2.
- **Rules:**
  1. Draw 3 distinct upgrades from the unlocked pool (excluding maxed ones), weighted by rarity (Common 60 / Rare 30 / Epic 10).
  2. Each upgrade shows name, effect, current → next level, price. Buying applies immediately and removes it from the offer.
  3. **Reroll** button: costs `reroll_cost` (increases +5 per use per Day) and redraws all remaining offers.
  4. Services always available: Buy Oil, Repair Lamp (prices in 9.2).
- **Parameters:**

| Parameter | Starting value | Unit | Notes |
|---|---|---|---|
| offers_per_day | 3 | cards | |
| reroll_cost | 10 | scrap | +5 each reroll same day |

- **Feedback:** cards slide in; hover lift; purchase "ka-ching" + card stamps "INSTALLED".
- **Edge cases:** fewer than 3 eligible upgrades → show what's left. Can't afford → button disabled with price in red.
- **Acceptance criteria:** over 1000 seeded draws, no day offers duplicates or maxed upgrades; same seed + same purchases → identical offers.

### 5.9 Logbook meta-progression — [V1]
- **Description:** pages earned per run unlock new upgrades into the pool and alternate starting keepers. No raw stat boosts (anti-pillar: no grind).
- **Rules:** pages = nights survived (+3 on win). Unlock costs 5–20 pages; listed in 9.1.
- **Acceptance criteria:** unlocks persist across browser sessions (localStorage) and survive a version bump via save migration.

---

## 6. Controls and input

| Action | Action ID | Keyboard/Mouse | Gamepad | Touch |
|---|---|---|---|---|
| Move | `move` | WASD / arrows | Not applicable — desktop KB+M only | Not applicable |
| Fire harpoon | `fire` | Left mouse button (hold = auto) | — | — |
| Aim (harpoon + beam) | `aim` | Mouse position | — | — |
| Focus beam | `focus_beam` | Right mouse button (hold) | — | — |
| Pause | `pause` | Esc / P | — | — |
| Confirm (Day: Light the lamp) | `confirm` | Enter / click button | — | — |
| Reroll (Day) | `reroll` | R / click button | — | — |

The browser context menu is suppressed on the canvas so RMB works.

- **Remapping:** keyboard keys remappable in Options `[V1]`; mouse buttons swappable (left-handed) `[V1]`.
- **Control feel:** short acceleration (5.2), no input buffering needed (hold-to-fire). Beam deliberately lags (240°/s) to feel heavy; harpoon is instant for precision.

---

## 7. Characters and entities

### 7.1 Player character
- **Name / description / motivation:** "The Keeper" — unnamed, oilskin coat and lantern hat. Keeps the light because ships still depend on it.
- **Attributes:**

| Attribute | Base | Max | How it increases |
|---|---|---|---|
| Move speed | 180 px/s | 252 px/s | Sea Legs upgrade |
| Harpoon damage | 10 | 25 | Barbed Tips upgrade |
| Harpoon cooldown | 0.45 s | 0.25 s | Oiled Winch upgrade |
| Pickup radius | 36 px | 108 px | Magnet Hook upgrade |
| Lamp HP max | 100 | 175 | Stone Mortar upgrade |
| Oil max | 100 | 175 | Reservoir upgrade |

- **Abilities:** Movement (5.2), Harpoon (5.3), Beam control (5.4).
- **States/animations:** idle, walk (4 directions), fire (arm recoil), knocked down, get up, victory wave.

### 7.2 Enemies

| Name | Behavior (AI) | Health | Damage | Speed | Where it appears | Drop | Priority |
|---|---|---|---|---|---|---|---|
| Crawler (crab-thing) | walks straight to lighthouse, attacks base | 30 | 5 per 1.0 s to lamp; knocks keeper down on contact | 55 px/s | Night 1+ | 1–2 scrap | [MVP] |
| Shade (eel wraith) | circles at range, darts in when outside beam; flees beam | 20 | 8 per hit, then retreats | 90 px/s orbit, 200 px/s dart | Night 2+ | 2–3 scrap | [MVP] |
| Bulwark (shell brute) | slow tank; front shell blocks harpoons from the front 90° | 120 | 15 per 2.0 s | 30 px/s | Night 4+ | 6–8 scrap | [MVP] |
| Spitter (lamprey) | stops at 260 px and spits slow globs at the lamp | 25 | 4 per glob (glob 150 px/s, can be harpooned) | 60 px/s | Night 5+ | 3–4 scrap | [V1] |
| Swarmlings | groups of 6, tiny, fast | 6 | 1 per 0.5 s | 110 px/s | Night 3+ | 0–1 scrap each | [V1] |
| Fogcaller | buffs nearby creatures' darkness (invisible outside beam) | 50 | none | 40 px/s | Night 6+ | 5 scrap | [FUTURE] |

**AI states and transitions — Crawler [MVP]:**

| State | Entry condition | Behavior | Exit condition | Parameters |
|---|---|---|---|---|
| Approach | spawn | moves straight toward lighthouse center; ×0.7 speed in beam; small lateral separation from other creatures (steer away if < 20 px) | touches lighthouse (dist ≤ 40 + 14) | speed 55 px/s, radius 14 |
| Attack | touches lighthouse | stays still, deals 5 dmg to lamp every 1.0 s (first hit after 0.5 s) | killed / Dawn | attack_interval 1.0 s |
| Retreat | Dawn | moves outward at 2× speed, no damage | beyond spawn_radius → despawn | |
| Dead | HP ≤ 0 | death anim 0.3 s, drop scrap | — | |

**AI states and transitions — Shade [MVP]:**

| State | Entry condition | Behavior | Exit condition | Parameters |
|---|---|---|---|---|
| Approach | spawn | moves toward orbit radius | dist ≤ orbit radius | speed 90 px/s, orbit_radius 280 px |
| Orbit | reached orbit / finished Recover | circles lighthouse (random direction) | 2.5–4 s elapsed (random) AND not inside beam → Telegraph | angular speed derived from 90 px/s |
| Telegraph | Orbit timer done | stops, eyes flare bright, 0.6 s | 0.6 s elapsed → Dart; enters beam → Flee | telegraph 0.6 s |
| Dart | Telegraph done | straight line to lighthouse at 200 px/s | hits lighthouse (deal 8) → Recover; enters focused beam → Flee | dart_speed 200 px/s |
| Flee | inside beam (idle or focus) during Orbit/Telegraph, or focused beam during Dart | moves outward 150 px/s for 1.0 s | 1.0 s elapsed → Orbit | flee 1.0 s |
| Recover | after hitting lamp | moves outward to orbit radius | at orbit radius → Orbit | |
| Retreat / Dead | as Crawler | as Crawler | | |

**AI states and transitions — Bulwark [MVP]:**

| State | Entry condition | Behavior | Exit condition | Parameters |
|---|---|---|---|---|
| Approach | spawn | moves straight to lighthouse, always facing it; harpoons hitting within ±45° of its facing deal 0 damage ("clank") and are destroyed; beam damage and slow apply normally | touches lighthouse | speed 30 px/s, radius 26 |
| Attack | touches lighthouse | slam: 15 dmg every 2.0 s, 0.4 s wind-up glow before each slam | killed / Dawn | attack_interval 2.0 s |
| Retreat / Dead | as Crawler | as Crawler | | |

Note: because Bulwarks face the lighthouse, the keeper must walk to their flank/back (they come from the sea side, so their back faces the sea — the keeper shoots them from the side by moving along the ring) or use the focused beam. This is the designed positional puzzle.

### 7.3 Bosses
- **The Leviathan's Maw — [V1]:** appears at 50% of Night 7. A giant mouth rises at a random sea angle (stationary, 600 HP, hit zone = its tongue/eye, 40 px). Phases: (1) 100–60%: spawns 2 Crawlers every 4 s; (2) 60–25%: plus a wave-slam — a telegraphed (1.0 s, white foam line) 30° arc wave that knocks the keeper down if standing in it; (3) < 25%: submerges for 3 s every 10 s and reappears at a new angle. Weakness: focused beam deals ×2 to it. Killing it ends the night immediately (Victory). In [MVP], Night 7 is just the densest regular night.

### 7.4 NPCs
Not applicable in [MVP] — the shop is a diegetic "workbench" UI, not a character. `[FUTURE]`: a supply boat captain who trades every 3rd day.

### 7.5 Items and objects

| Item | Type (consumable, equipment, key, collectible) | Effect | Rarity | Price |
|---|---|---|---|---|
| Scrap pickup | currency | +N scrap | — | — |
| Oil can (Day service) | consumable | +25 oil (up to max) | — | 15 scrap |
| Repair (Day service) | consumable | +20 lamp HP (up to max) | — | 20 scrap |
| Upgrades | equipment (run-scoped) | see 9.2 | Common/Rare/Epic | see 9.2 |

---

## 8. World, levels and level design

- **Setting:** a single rocky islet with a stone lighthouse, in a cold northern sea, timeless late-19th-century feel. Something old is waking in the deep.
- **World structure:** single fixed arena; difficulty progresses over 7 nights (handcrafted spawn tables + random positions).
- **Level/area list (nights):**

| # | Name | Goal | New mechanic introduced | Enemies | Estimated duration | Priority |
|---|---|---|---|---|---|---|
| 1 | First Watch | survive | harpoon, beam, scrap | Crawler | 60 s night | [MVP] |
| 2 | Restless Tide | survive | focus beam vs. Shade | Crawler, Shade | 75 s | [MVP] |
| 3 | Cold Current | survive | oil pressure (more creatures) | Crawler, Shade (+Swarmlings [V1]) | 85 s | [MVP] |
| 4 | Shell Night | survive | flanking Bulwarks | Crawler, Shade, Bulwark | 90 s | [MVP] |
| 5 | Spitting Rain | survive | ranged threats [V1] | all above (+Spitter [V1]) | 95 s | [MVP] |
| 6 | Black Water | survive | mixed high density | all | 100 s | [MVP] |
| 7 | The Long Night | survive / defeat boss [V1] | boss [V1] | all (+Leviathan's Maw [V1]) | 110 s | [MVP] |

Total night time = 615 s ≈ 10.3 min; 6 Days at ~40–60 s each ≈ 4–6 min → run ≈ 15 min.

**Spawn tables (MVP):** `cost`: Crawler 1, Shade 2, Bulwark 5.

| Night | spawn_points | Weights (Crawler / Shade / Bulwark) |
|---|---|---|
| 1 | 14 | 100 / 0 / 0 |
| 2 | 24 | 70 / 30 / 0 |
| 3 | 36 | 60 / 40 / 0 |
| 4 | 48 | 50 / 35 / 15 |
| 5 | 62 | 45 / 35 / 20 |
| 6 | 78 | 40 / 35 / 25 |
| 7 | 100 | 35 / 35 / 30 |

Creature HP scales by `+8%` per night after Night 1 (`hp × 1.08^(N−1)`).

- **Level design principles:** introduce → isolate → combine. Each new creature first appears with low weight in a night where it is the only new thing.
- **Difficulty curve:** roughly linear spawn budget growth (~+40%/night early, +25% late) against the player's upgrade growth; Night 4 (Bulwark) and Night 7 are intended spikes; Night 5 is a slight breather in oil terms.
- **Procedural generation (if any):** only spawn positions/types and upgrade offers (seeded). The arena is fixed.

---

## 9. Progression and economy

### 9.1 Progression
- **Player (real skill):** leading shots on Shades, rationing focus beam, flanking Bulwarks, choosing when to leave a side to grab scrap.
- **Character:** run-scoped upgrades only (9.2); reset each run.
- **Content:** `[V1]` Logbook unlocks with pages: Chain Harpoon (8 p), Lens Prism (10 p), Fog Horn (12 p), Second Keeper "The Apprentice" — faster, weaker harpoon (15 p), Seed entry (5 p). No permanent stat boosts.

### 9.2 Economy

| Currency/resource | How it's earned (sources) | How it's spent (sinks) | Expected rate |
|---|---|---|---|
| Scrap | creature drops (5.6), dawn collection | upgrades, oil, repair, reroll | ~25 on Night 1 → ~120 on Night 7; ~450 per full run |
| Oil | starts at oil_max; Oil can (Day) | beam (5.4) | ~13 idle + 0–40 focus per night |
| Lamp HP | starts at max; Repair (Day) | creature attacks | — |
| Logbook pages [V1] | nights survived (+3 win) | meta unlocks | 3–10 per run |

- **Upgrade/cost table (MVP pool — 8 upgrades, scrap):**

| Upgrade | Level 1 | Level 2 | Level 3 | Effect per level |
|---|---|---|---|---|
| Barbed Tips (Common) | 25 | 45 | 70 | +5 harpoon_damage |
| Oiled Winch (Common) | 25 | 45 | 70 | −0.065 s harpoon_cooldown (0.45 → 0.25 at L3) |
| Sea Legs (Common) | 20 | 35 | 55 | +12% move_speed |
| Magnet Hook (Common) | 15 | 30 | 45 | +24 px pickup_radius |
| Reservoir (Rare) | 35 | 60 | 90 | +25 oil_max and refill +25 now |
| Stone Mortar (Rare) | 35 | 60 | 90 | +25 lamp_hp_max and heal +25 now |
| Fresnel Lens (Rare) | 40 | 70 | 100 | +8° beam_idle_width, +60 px beam_range |
| Twin Harpoon (Epic) | 80 | 140 | — | L1: +1 pierce; L2: fires 2 harpoons in a 10° spread |

Services: Oil can 15 scrap (+25 oil), Repair 20 scrap (+20 HP), Reroll 10 (+5 per use same day).

- **Economy risks:** (a) hoarding then buying everything late — mitigated by unbought offers vanishing daily and rising upgrade prices; (b) "farming" a night — impossible, nights are timed with fixed budgets; (c) death spiral when lamp is low and money goes to repairs — mitigated by cheap repair and dawn auto-collect.

### 9.3 Saving / persistence
- **In-run:** not saved in [MVP] (15-min runs; closing the tab ends the run). `[V1]`: autosave at the start of each Day so a refresh resumes at that Day.
- **Persistent:** options (volumes, shake toggle) and, in `[V1]`, Logbook pages/unlocks and best run stats — local only (localStorage). Format/versioning in section 14.

---

## 10. Narrative

- **Premise:** the keeper refuses to abandon the last lighthouse even as the sea grows hostile.
- **Structure:** none beyond the 7-night run; each night has a title card.
- **Story characters:** the Keeper; the thing below (the Leviathan, [V1]).
- **How the story is told:** environmental — night title cards, 1-line logbook entries on the Day screen ("Night 3. The water is colder. They came from the north."). Logbook lore pages `[V1]`.
- **Tone:** melancholic, stoic, a touch of cozy during the Day.
- **Endings:** single — dawn after Night 7.

---

## 11. Interface (UI/UX)

- **Screen list:** Main menu, Options, Night HUD, Pause, Day (workbench shop), Dawn transition, Results (Defeat/Victory), Credits, Logbook `[V1]`.
- **HUD (Night):**

```
┌──────────────────────────────────────────────────────┐
│ LAMP ██████████░░ 78/100     NIGHT 3/7     ⚙ 42 scrap │
│ OIL  ███████░░░░░ 61/100     ◔ 0:47 to dawn           │
│                                                      │
│                    (sea + island)                    │
│                        ▲ lighthouse                  │
│ ◄ off-screen threat arrows at screen edge            │
│                                                      │
└──────────────────────────────────────────────────────┘
```
  Off-screen/dark creatures near the edge get a small directional arrow indicator (Pillar 4).
- **Day screen:** left: lighthouse status (Lamp HP, Oil, scrap); center: 3 upgrade cards + Reroll; right: Services (Oil, Repair); bottom: logbook line + "Light the lamp" button.
- **Onboarding/tutorial:** Night 1 shows contextual prompts that disappear once performed: "WASD to move", "Left-click to harpoon", "Right-click to focus the beam (uses oil!)". Day 1 shows a one-line tip on the cards. No separate tutorial level.
- **UI feedback:** hover lift + tick sound on buttons; disabled state greyed with red price; screen transitions as 0.4 s fades.
- **Options:** master/music/SFX volume, screen shake on/off, flash reduction, fullscreen toggle, (language [V1]).

---

## 12. Art direction

- **Style:** pixel art, base resolution **320×180** rendered with 4× integer scaling to 1280×720 reference `[ASSUMPTION]`. Note: world units in section 1 are in reference px (1280×720); sprite art is authored at 1/4 and scaled ×4.
- **Color palette:** deep navy/teal sea and sky (calm, dark); warm amber/cream for light, beam, lamp UI (safety, life); creature eyes and telegraphs in cyan-white (danger readable in dark); red reserved for lamp damage and low-resource warnings; scrap in copper.
- **Visual references:** moody pixel-art seascapes; lighthouse paintings with storm light. (Team to collect a moodboard.)
- **Scaling:** integer scaling, `pixelArt: true` (nearest-neighbour), letterboxing with Phaser FIT.
- **Asset list:**

| Asset | Type | Animations/frames | Size | Priority | Source (made/bought/free/placeholder) |
|---|---|---|---|---|---|
| Island + lighthouse | background sprite | lamp flicker 4f, cracks 3 states | 320×180 | [MVP] | placeholder → made |
| Sea | tiled/animated bg | 8f wave loop | 320×180 | [MVP] | placeholder → made |
| Keeper | spritesheet | idle 4, walk 4×4 dirs, fire 2, down 4, up 3 | 16×16 | [MVP] | placeholder → made |
| Crawler | spritesheet | walk 4, attack 3, death 4 | 12×12 | [MVP] | placeholder → made |
| Shade | spritesheet | swim 6, telegraph 2, dart 2, death 4 | 16×8 | [MVP] | placeholder → made |
| Bulwark | spritesheet | walk 4, slam 4, death 5 | 24×24 | [MVP] | placeholder → made |
| Harpoon + rope | sprite | 1 | 8×2 | [MVP] | made |
| Beam cone / glow | shader-free additive texture | — | procedural | [MVP] | made (generated) |
| Scrap pickup | sprite | spin 4 | 6×6 | [MVP] | made |
| UI panels, cards, bars, icons | UI | hover states | 9-slice | [MVP] | placeholder → made |
| Spitter, Swarmling | spritesheets | — | — | [V1] | made |
| Leviathan's Maw | large sprite | rise, idle, slam, submerge | 64×64 | [V1] | made |
| Pixel font | font | — | — | [MVP] | free (OFL licensed) |

- **Readability:** the darkness overlay never covers the keeper, scrap or creature eyes; creatures inside dark areas still show bright eyes; all attack wind-ups use the cyan-white telegraph color.

---

## 13. Audio

- **Music style:** sparse ambient strings + low drones at night with percussion layer that intensifies with creature count; warm accordion/folk motif during the Day.
- **Tracks:**

| Track | Where it plays | Mood | Loops? | Priority |
|---|---|---|---|---|
| Night theme (2 layers) | Night | tense, building | yes | [MVP] (1 layer) / [V1] (dynamic layer) |
| Day theme | Day / shop | calm, cozy | yes | [MVP] |
| Menu theme | Main menu | melancholic | yes | [V1] |
| Long Night / boss | Night 7 | climax | yes | [V1] |
| Dawn sting | Victory / dawn | relief | no | [MVP] |

- **Sound effects (SFX):**

| Event | Sound | Priority |
|---|---|---|
| harpoon fire | thunk + rope whip | [MVP] |
| harpoon hit / clank on shell | wet hit / metallic clank | [MVP] |
| creature death | squelch + splash | [MVP] |
| beam focus | rising electric hum (loop) | [MVP] |
| oil empty / lamp dims | sputter + click | [MVP] |
| lamp hit | stone crack + low thud | [MVP] |
| scrap pickup | metallic clink (pitch rises on streak) | [MVP] |
| keeper knocked down | grunt + dust | [MVP] |
| Shade telegraph | high shriek | [MVP] |
| night start / dawn | fog horn / gull cries + chord | [MVP] |
| UI hover / buy / disabled | tick / ka-ching / dull buzz | [MVP] |
| ambient waves + wind | loop | [MVP] |

- **Mixing:** channels Music, SFX, UI with independent volume (Master on top). Audio unlocks on first user click (browser autoplay policy).

---

## 14. Technical requirements

- **Engine/framework and version:** **Phaser 3 (latest 3.x stable, e.g., 3.90)** + **Vite** bundler. **Rationale:**
  - The game is **2D, single-screen, desktop-browser only** — Phaser is purpose-built for exactly this: it ships to the web natively (no WASM export, multi-MB runtime or loading screen as with Unity/Godot web exports), so first load stays small (target < 5 MB) and fast on game portals.
  - It covers everything the GDD needs out of the box: Arcade Physics (circle overlaps), keyboard + mouse input including right-click, sprite animation, tweens, camera shake, a scene system that maps 1:1 to our flow (Boot/Menu/Night/Day/Results), WebAudio, and additive blend modes for the beam/darkness.
  - TypeScript + Vite gives fast iteration (hot reload) and lets balance logic (economy, spawn director, upgrade draft) be plain, unit-testable TS modules.
  - Alternatives considered: **Godot 4** (great editor, but web export is heavier, has threading/SharedArrayBuffer hosting caveats and C# doesn't export to web); **Unity** (overkill for 2D single-screen, large WebGL builds, slow load); **PixiJS** (renderer only — we'd hand-build physics, input, scenes, audio); **Three.js/Babylon.js** (3D-focused). Phaser is the smallest tool that does the whole job.
  - Risk: Phaser 4 is in development; we pin Phaser 3.x for the project and don't plan to migrate mid-development.
- **Language:** TypeScript (strict mode).
- **Target platforms and minimum specs:** desktop Chrome/Edge/Firefox/Safari (last 2 versions), WebGL with Canvas fallback; 2018-era integrated GPU laptop, 1366×768 minimum window. Mobile explicitly unsupported (show a "desktop only" notice).
- **Performance target:** 60 FPS with 80 creatures + 30 harpoons + particles on a mid-range laptop; initial load < 3 s on broadband; build < 5 MB.
- **Architecture:**
  - Phaser Scenes: `BootScene` (preload), `MenuScene`, `NightScene` (gameplay), `HudScene` (parallel overlay), `DayScene` (shop), `ResultsScene`, `PauseScene` (overlay).
  - `RunState` — a plain TS object (lamp HP, oil, scrap, upgrades, night index, seed, RNG) passed between scenes; the single source of run data.
  - Systems as plain modules called from `NightScene.update`: `SpawnDirector`, `BeamSystem`, `CombatSystem`, `ScrapSystem`. Entity classes extend Phaser Arcade sprites with an explicit state machine (`enum` states per section 7.2 tables).
  - Event bus (Phaser `EventEmitter`) for cross-system events: `lamp_damaged`, `creature_killed`, `oil_empty`, `night_ended`.
  - Pure logic (damage formula, upgrade draft, economy, spawn budgeting) has no Phaser imports → unit-testable.
- **Folder structure:**

```
/src
  /scenes     Boot, Menu, Night, Hud, Day, Results, Pause
  /entities   Keeper, Crawler, Shade, Bulwark, Harpoon, ScrapPickup
  /systems    SpawnDirector, BeamSystem, CombatSystem, ScrapSystem, UpgradeDraft
  /state      RunState, SaveData, rng.ts (mulberry32)
  /ui         Bar, UpgradeCard, Button
/assets  /sprites  /audio  /fonts
/data    keeper.json, harpoon.json, beam.json, lamp.json, creatures.json, nights.json, upgrades.json, economy.json
/tests   (vitest) pure-logic tests
```

- **Balance data outside the code:** numbers from sections 5, 7 and 9 live in `/data/*.json`, imported at build time. Config keys mirror the parameter names in those tables, in snake_case (e.g., `beam.json → oil_focus_drain: 6`).
- **Persistence:** localStorage key `lastlight_save`, JSON `{ "version": 1, "options": {...}, "logbook": {...} }`. On load, run a migration chain `v1 → v2 …`; unknown/corrupt data → reset to defaults (never crash).
- **Networking (if any):** none.
- **Tooling:** Git; Vite dev server; ESLint + Prettier; Aseprite (or equivalent) for sprites; no level editor needed (single arena). CI: GitHub Actions runs lint + tests + build; deploy static build to itch.io / GitHub Pages `[ASSUMPTION]`.
- **Testing:** automated (Vitest): damage formula, upgrade draft rules (no duplicates/maxed, seeded determinism), economy totals, spawn budget spent by 85% of night, oil drain math, save migration. Manual: feel, readability, balance playtests (section 19).

---

## 15. Monetization

- **Model:** premium-free / pay-what-you-want on itch.io `[ASSUMPTION]`; possible web-portal revenue share later.
- **What can be bought:** nothing in-game.
- **Ethical limits:** no ads interrupting runs, no loot boxes, no pay-to-win.

---

## 16. Accessibility and localization

- **Accessibility:** screen shake toggle [MVP]; flash reduction (no full-screen flashes; beam flicker off) [MVP]; key remapping and left-handed mouse swap [V1]; colorblind-safe telegraphs — threats use brightness + shape (eye flare, outline), not only hue [MVP]; "Gentle Tide" mode: lamp takes 50% damage, does not disable Logbook [V1]; UI scale 100/125/150% [V1].
- **Languages:** en-US at launch; strings in `/data/strings/en.json` from day one; pt-BR and es [V1] `[ASSUMPTION]`.

---

## 17. Scope, MVP and roadmap

### 17.1 MVP definition (first playable)
The smallest game that proves the core loop is fun:
- [ ] Single arena: island + lighthouse + sea, placeholder art.
- [ ] Keeper movement (5.2), harpoon (5.3), beam with idle/focus and oil (5.4), lamp HP (5.5).
- [ ] 3 creatures: Crawler, Shade, Bulwark with the AI tables in 7.2.
- [ ] 7 nights driven by `nights.json` spawn tables (5.7, 8).
- [ ] Scrap drop/collect + dawn auto-collect (5.6).
- [ ] Day shop with 3-card draft, reroll, oil and repair (5.8, 9.2) — 8 upgrades.
- [ ] HUD, pause, results screen, restart.
- [ ] Core SFX list + 2 music tracks (placeholder OK).
- [ ] All balance values in JSON.

**MVP "done" criterion:** a playtester completes a run (win or lose) in 12–18 min without explanation beyond the in-game prompts, and at least 3 of 5 testers choose to start another run.

### 17.2 Roadmap

| Milestone | Content | Exit criterion |
|---|---|---|
| Prototype | Night 1–3 with Crawler + harpoon + beam + oil, no shop | beam-vs-oil decision feels meaningful in playtests |
| MVP | full 17.1 list | MVP done criterion above |
| Vertical slice | final art/audio for island, keeper, Crawler, Shade, Day screen | represents final quality |
| Alpha | V1 features: Spitter, Swarmlings, boss, Logbook, autosave, remapping | playable start to finish with meta |
| Beta | all content, balance pass, accessibility options, localization | no blocking bugs; median run 13–17 min |
| Launch | build on itch.io (+ web portals) | |

### 17.3 Out of scope (deliberate cuts)
- Mobile/touch and gamepad support.
- Multiple islands/maps or scrolling arenas.
- Building placement (turrets, walls) — upgrades are cards only.
- Co-op/multiplayer, online leaderboards.
- Story cutscenes, voice acting.

---

## 18. Risks and open questions

| Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|
| Darkness hurts readability (dark theme vs. Pillar 4) | High | Medium | glowing eyes always visible, edge arrows, early grey-box playtests with lighting on |
| Beam is strictly better than harpoon (or useless) | High | Medium | tune oil_focus_drain first; track focus-seconds per night in playtests |
| Runs drift away from 15 min (long Day decisions) | Medium | Medium | measure Day time; add optional Day timer [V1] if median > 60 s |
| Two simultaneous aims (harpoon + beam, same cursor) feel muddy | Medium | Medium | prototype first; fallback: beam follows keeper's facing or Q/E rotation |
| Bulwark flanking frustrating on a small island | Medium | Low | tune shell arc (90° → 60°) and beam effectiveness |
| Web audio autoplay / RMB context menu quirks | Low | Medium | unlock audio on first click; preventDefault contextmenu on canvas |

**Open questions:**
- [ ] `[ASSUMPTION]` Engine: Phaser 3 + TypeScript + Vite (justification in section 14).
- [ ] `[ASSUMPTION]` Working title "Last Light".
- [ ] `[ASSUMPTION]` Top-down, single fixed screen; keeper confined to the island ring.
- [ ] `[ASSUMPTION]` The lamp beam is a steerable weapon fed by oil (the core hook) — confirm this fits your vision.
- [ ] `[ASSUMPTION]` Keeper has no HP (knockdown only); the only lose condition is Lamp HP = 0.
- [ ] `[ASSUMPTION]` 7 nights per run; Day is untimed.
- [ ] `[ASSUMPTION]` Run-scoped upgrades via 3-card daily draft; meta progression (Logbook) is [V1] and unlocks variety only, no stat boosts.
- [ ] `[ASSUMPTION]` Pixel art at 320×180 ×4.
- [ ] `[ASSUMPTION]` Audience, monetization (free/PWYW on itch.io), languages, age rating.
- [ ] `[ASSUMPTION]` No mid-run save in [MVP].
- [ ] Should the Day have a timer to protect the 15-min target?

---

## 19. Metrics and playtesting

- **What each playtest should validate:** Prototype — is beam vs. oil a real decision? MVP — does a run take ~15 min and do testers want another run? Later — upgrade build diversity, difficulty spikes.
- **Metrics (logged locally, exported as JSON in dev builds):** run duration; time per Day; night reached on defeat; lamp HP lost per night and by which creature; oil spent on focus per night; harpoon accuracy; upgrades bought (pick rate per card); rerolls used.
- **Playtest script:** task: "Keep the lamp lit as long as you can." Observe without helping: do they discover RMB focus? do they notice oil? do they flank Bulwarks? Closing questions: what killed you? what would you buy differently? what did you feel during the night? would you play again right now?

---

## 20. Changelog

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-12-01 | First draft from developer brief (interview skipped; assumptions marked) | Claude + Developer |
