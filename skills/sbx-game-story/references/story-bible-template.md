# Story Bible — [Game Title]

> **Version:** 0.1 · **Date:** YYYY-MM-DD · **Status:** Draft | In review | Approved
> **Author(s):** …
> Companion to `docs/GDD.md` (section 10 summarizes this document). Bump the version and the changelog (section 12) on every relevant change.

**Priority legend** (same as the GDD, always with brackets): **[MVP]** in the first playable · **[V1]** at launch · **[FUTURE]** kept for later.
**Assumption marker:** `[ASSUMPTION]` on anything decided without the developer's confirmation.

---

## Contents

1. Story at a glance
2. Theme and tone
3. World and lore
4. Characters
5. Plot structure
6. Beat map (story ↔ gameplay)
7. Storytelling methods
8. Choices, branching and endings
9. Dialogue and voice guide
10. Glossary
11. Open questions
12. Changelog

---

## 1. Story at a glance

| Field | Value |
|---|---|
| **Logline (1 sentence)** | "When [inciting event], [protagonist] must [goal] before [stakes]." |
| **Story importance** | background flavor / supports gameplay / story-driven |
| **Structure** | linear / branching / emergent |
| **Number of endings** | |
| **Estimated text/dialogue volume** | e.g., ~2,000 words for the MVP |

**Synopsis (one paragraph, spoilers included):**
…

**How the story reinforces the design pillars:** one line per pillar (from the confirmed concept).

**Ludonarrative check:** any place where the story's goals contradict the core loop (e.g., a pacifist hero in a game about killing), and how it's resolved.

---

## 2. Theme and tone

- **Theme (what it's really about):** e.g., "letting go of the past".
- **Central question the story asks:** …
- **Tone:** e.g., melancholic but hopeful; light comedy in dialogue.
- **Mood references:** books, films, games — and **what** is taken from each (mood, structure, pacing), not their characters or plots.
- **Content boundaries:** what the story will not depict (violence level, themes to avoid, age rating).

---

## 3. World and lore

- **Setting:** where and when.
- **World rules:** the 1–3 rules that make this world distinct (magic, technology, society) and their costs/limits.
- **History:** only what the player will actually see or feel; deeper lore goes in a short list.
- **Timeline:** key backstory events in order, so later writing stays consistent.

| When | Event | Seen by the player? |
|---|---|---|

- **Places** (level/area names are provisional until the GDD adopts them in §8):

| Place | Description | Story purpose | Level/area (→ GDD §8) | Priority |
|---|---|---|---|---|

- **Factions / groups (if any):** name, goal, relationship to the protagonist.

---

## 4. Characters

Repeat for each main character. Minor characters can go in the table at the end.

### 4.x [Name] — [role: protagonist / antagonist / ally / mentor …] — [MVP] / [V1] / [FUTURE]

- **Concept (one line):** …
- **Want (external goal):** …
- **Need (internal lesson):** …
- **Flaw / fear:** …
- **Arc:** who they are at the start → what changes them → who they are at the end.
- **Gameplay role:** playable / enemy / boss / NPC (shop, quest giver) — the GDD details it in §7.
- **Visual cues:** 2–3 traits that make them recognizable (for art direction).
- **Voice:** how they talk (vocabulary, rhythm, verbal tics).
- **Sample lines:** 3–5 lines in their voice.

**Minor characters:**

| Name | Role | One-line description | Where they appear | Priority |
|---|---|---|---|---|

**Relationships:** short map of who relates to whom and how (diagram or list).

---

## 5. Plot structure

Use the structure that fits (three acts, hero's journey, kishōtenketsu, episodic). Keep each beat short.

| Act / part | Summary | Ends with (turning point) | Priority |
|---|---|---|---|
| Act 1 — Setup | | | [MVP] |
| Act 2 — Confrontation | | | |
| Act 3 — Resolution | | | |

**MVP story slice:** the complete mini-arc the first playable tells (beginning, turn, ending), even if the full game tells more.

---

## 6. Beat map (story ↔ gameplay)

The core of the bible: every beat says where and how the player experiences it.

| # | Beat | Level/area (→ GDD §8) | Player activity at that moment | Delivery method | Mechanic or reward tied to it | Priority |
|---|---|---|---|---|---|---|
| 1 | Inciting incident | Level 1 | first exploration | short in-engine scene | unlocks [mechanic] | [MVP] |

**Pacing notes:** where the story pauses so gameplay breathes, and where story and gameplay peak together.

---

## 7. Storytelling methods

Tick what the game uses and how much:

| Method | Used? | Notes (length limits, skippable, where) |
|---|---|---|
| Cutscenes (in-engine / pre-rendered) | | e.g., max 30 s, always skippable |
| Dialogue (NPC conversations) | | |
| Barks (short in-gameplay lines) | | |
| Environmental storytelling | | |
| Item / collectible text | | |
| UI text (quest log, loading tips) | | |
| Narrator / voice-over | | |

---

## 8. Choices, branching and endings

- **Choice philosophy:** none / cosmetic / consequential.
- **Key choices:**

| Choice | Where | Options | Consequences (short and long term) | Priority |
|---|---|---|---|---|

- **Story flags** (state the code must store; later stages implement exactly these, and GDD §9.3 persists them):

| Flag | Type | Default | Set where | Read where | Persisted? | Meaning |
|---|---|---|---|---|---|---|
| `saved_villager` | bool | false | `lvl2_fire` choice | ending check | yes | player saved the villager |
| `trust_rival` | int 0–3 | 0 | several dialogues | `lvl5_duel` | yes | how much the rival trusts the player |
- **Endings:**

| Ending | Conditions to reach it | Summary | Priority |
|---|---|---|---|

---

## 9. Dialogue and voice guide

- **General style:** sentence length, formality, humor level, profanity rules.
- **Line length limits:** e.g., max 2 lines / ~120 characters per text box.
- **Naming conventions:** how places, items and abilities are named.
- **Do / Don't:** short list (e.g., "Don't explain the controls in-world"; "Do let characters react to the player's last action").
- **Dialogue script format** (how dialogue is written so later stages can turn it into data):

```
[scene_id: lvl1_intro]
[speaker: Mira] [emotion: worried]
The lamp's been dark for three nights.
[if: saved_villager]
[speaker: Mira] [emotion: grateful]
And thank you for getting Tomas out of that fire.
[end_if]
[choice]
  > "I'll fix it."        -> lvl1_intro_accept   [sets: accepted_job = true]
  > "Not my problem."     -> lvl1_intro_refuse
```

- **IDs:** `scene_id` is `<level>_<moment>` in snake_case; each choice target is another `scene_id`. Conditions use `[if: <flag>]` / `[if: <flag> >= N]` … `[end_if]`, with flags from section 8 only.

- **Localization notes:** avoid wordplay that can't be translated, or flag it.

### Production inventory

What later stages must build, so the work can be sized:

| Asset | Count | Where (level/area) | Notes | Priority |
|---|---|---|---|---|
| Cutscenes | | | max length | [MVP] |
| Dialogue scenes | | | ~lines each | |
| Barks | | | | |
| Collectible / item texts | | | | |
| Endings | | | | |

---

## 10. Glossary

| Term | Meaning | First appears |
|---|---|---|

---

## 11. Open questions

- [ ] …
- [ ] Each `[ASSUMPTION]` above, restated here for review.

---

## 12. Changelog

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | | First draft | |
