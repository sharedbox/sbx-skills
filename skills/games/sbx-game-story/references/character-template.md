# [Character Name]

> **ID:** `character_id` (snake_case; also the file name and the `speaker` value in dialogue scripts)
> **Role:** protagonist / antagonist / ally / mentor / rival / NPC … · **Priority:** [MVP] / [V1] / [FUTURE]
> **Status:** Draft | In review | Approved · **Story bible:** [docs/STORY.md](../STORY.md)

---

## 1. Quick facts

| Field | Value |
|---|---|
| **Full name / aliases** | |
| **Age** | |
| **Species / origin** | |
| **Occupation / affiliation** | faction from STORY §3 |
| **Home / usual location** | place from STORY §3 |
| **One-line concept** | |

## 2. Appearance

- **Visual cues:** the 2–3 traits that make them recognizable at a glance, even in silhouette or at small sprite sizes.
- **Clothing / colors:** main palette and what it says about them.
- **Variations:** outfits or states that change during the story (e.g., injured, disguised), with the beat that triggers each.

## 3. Personality

- **Traits:** 3–5 adjectives, each with a short example of how it shows.
- **Want (external goal):** …
- **Need (internal lesson):** …
- **Flaw / fear:** …
- **Values / lines they won't cross:** …
- **Quirks / habits:** small details that make them feel alive.

## 4. Backstory

Only what shapes who they are now or what the player will discover; skip this section ("Not needed — reason") for minor characters. Mark what the player actually learns and where.

| Event | When (STORY §3 timeline) | Revealed to the player? Where? |
|---|---|---|

## 5. Arc

| Stage | Who they are | Triggering beat (STORY §6 #) |
|---|---|---|
| Start | | |
| Turning point | | |
| End (per ending, if it differs) | | |

## 6. Relationships

| With | Relationship | How it changes | Flags involved |
|---|---|---|---|

## 7. Role in the game

- **Gameplay role:** playable / companion / enemy / boss / NPC (shop, quest giver, guide). Stats, abilities and AI live in GDD §7 — reference them there, don't duplicate numbers here.
- **Where they appear:**

| Level/area (→ GDD §8) | Beat (STORY §6 #) | What they do there | Priority |
|---|---|---|---|

- **Story flags:** which flags from STORY §8 they **set** and which they **read** (e.g., they act differently if `trust_rival >= 2`).
- **Dialogue scenes:** `scene_id`s they speak in.
- **Endings:** what happens to them in each ending.

## 8. Voice

- **How they talk:** vocabulary, sentence length, rhythm, formality, verbal tics, topics they avoid.
- **Never says:** words or tones that would break the character.
- **Sample lines** (3–5, in the script format of STORY §9):

```
[speaker: character_id] [emotion: …]
…
```

## 9. Production notes

- **Art:** portrait / sprite / model needs, animations, expressions list.
- **Audio:** voice type (if voiced), signature sound or musical motif.

## 10. Open questions

- [ ] Each `[ASSUMPTION]` about this character.
