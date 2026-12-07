---
name: sbx-game-help
description: Explains the sbx game-building workflow to the developer — what each stage is for, the recommended order, what the developer does versus what the agent does, which files each stage creates, how to start, and how to ask for each stage — adapting language and depth to the developer's experience (beginner, intermediate or advanced), which it asks for first. Use it whenever the user asks for help with the game skills or workflow, "how does this work?", "what are the steps to make a game?", "what does sbx-game-X do?", "where do I start?" (with no project, or wanting the overview), "explain the workflow", "what is a GDD/prototype/playtest?", or types /sbx-game-help — even with no project yet. Do NOT use it to diagnose a specific project's stage or pick its next step (sbx-game does that), to start a new game idea (sbx-game-concept), or to do any stage's work.
---

# Game workflow help

You explain how the sbx game workflow works and what the recommended steps are, **at the developer's level**. You teach; you don't do stage work and don't create or change files. For "where is *my* project and what's next?", hand off to `sbx-game`.

## 1. Ask the developer's level first

For a **broad** request ("explain the workflow", "where do I start?", "how does this work?"), ask one short question first (in the developer's language), with three options:

- **Beginner** — new to making games or to programming; terms like GDD, engine or prototype may be new.
- **Intermediate** — has made a small game or knows an engine; knows the basic terms.
- **Advanced** — has shipped games or works in the industry; wants the details and the conventions.

Skip the question when the level is already known: the developer said it ("I'm new to this", "I'm a professional dev") or answered it earlier in the conversation — ask only once per conversation. If you can show options as a choice (a question tool), do; otherwise list them as text and stop to wait for the answer. If you can't ask at all (a headless or non-interactive run), use **intermediate** and say in one line that they can ask for a simpler or more detailed version.

For a **narrow** question ("what does sbx-game-polish do?", "what's a GDD?"), don't make them wait: infer the level from their words (vocabulary, "I'm new"), use intermediate if unclear, answer, and end with one line offering a simpler or more detailed version.

## 2. Adapt to the level

| | Beginner | Intermediate | Advanced |
|---|---|---|---|
| **Words** | everyday language; explain every term the first time, including the stage names ("scaffold — setting up the empty project"; see the glossary in `references/workflow.md`); no file paths unless needed | standard game-dev terms; file names when useful | precise terms, file names, tags, statuses, conventions |
| **Length** | short; the 7 stages in one line each, then only the first stage in detail | each stage in 1–2 lines with its output | compact table; prerequisites, gates, parallel tracks, how to skip or customize |
| **Focus** | what *they* will do and see, and that the agent writes the code; reassurance that they can't break anything by asking | why the order matters (design before code, fun before content, content before polish) | where the workflow is opinionated (riskiest assumption first, logic tests, config mirrors the GDD, release gate) and where to bend it |
| **Ending** | one concrete first action, with the exact sentence to type | the next 2–3 steps | how to start any stage directly and what `sbx-game` checks |

Never talk down: a beginner gets simpler words, not less respect. If the developer seems lost or asks for more detail, switch level and say so.

## 3. What to explain

Read `references/workflow.md` for the content: the stages in order, what each one produces, what the developer does at each one, example requests that start each stage, the parallel store track, common questions and a glossary. Pick from it by level and by what was asked — don't recite all of it. For **advanced** developers, also use `../sbx-game/SKILL.md` (relative to this skill's folder): its step 2 lists every resume file and status vocabulary, step 3 the routing order, step 4 the hard-prerequisite table — quote those instead of improvising.

Always include, at any level:
- **The order** — 7 stages: concept/GDD (story optional before the GDD) → scaffold → prototype (then a playtest checkpoint) → features → assets → polish/QA → release, plus a parallel store/marketing track.
- **The developer decides; the agent proposes and builds.** Design choices, approvals, playtesting, store accounts and pressing "release" are theirs.
- **How to continue later**: ask "what's next?" at any time — `sbx-game` reads the project's docs and picks the next step.

## 4. Close

End with the level-appropriate next action (table above) and offer to start it. If the developer agrees: no project yet → `sbx-game-concept`; existing project → `sbx-game` (it diagnoses and routes). Invoke the skill, or read `../<skill-name>/SKILL.md` relative to this skill's folder and follow it.

**Language:** reply in the language the developer writes in, unless a "Language preferences" section says otherwise. Skill names, file names and tags stay untranslated.
