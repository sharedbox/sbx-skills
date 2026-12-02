# sbx-skills

Skills SBX para agentes de IA, com instalador interativo via `npx`.

```bash
npx sbx-skills                 # menu: agentes → contexto → stacks → escopo (projeto/global)
npx sbx-skills -a claude,codex -g -y
npx sbx-skills -a claude -c games -y                    # todas as skills de jogos
npx sbx-skills -a claude -c software --stacks nestjs -y # só a stack NestJS
npx sbx-skills list            # skills e agentes suportados
npx sbx-skills remove          # desinstala
```

Publicação: `npm publish` (o `prepack` preserva o `.gitignore` do template do scaffold, que o npm descartaria). Prefira o registry a `npx github:...`, que no npm 12 exige `--allow-git` e não executa o `prepack`.

| Agente | Projeto | Global |
|---|---|---|
| Claude Code | `.claude/skills` | `~/.claude/skills` |
| OpenAI Codex | `.agents/skills` | `~/.codex/skills` |
| Gemini CLI | `.gemini/skills` | `~/.gemini/skills` |
| Google Antigravity | `.agent/skills` | `~/.gemini/antigravity/skills` |
| GitHub Copilot | `.github/skills` | `~/.copilot/skills` |
| Cursor | `.cursor/skills` | `~/.cursor/skills` |
| OpenCode | `.opencode/skills` | `~/.config/opencode/skills` |
| Windsurf | `.windsurf/skills` | `~/.codeium/windsurf/skills` |

## Contextos

| Contexto | `-c` | Como instala |
|---|---|---|
| Desenvolvimento de software | `software` | o usuário escolhe as stacks (`--stacks nestjs,web-ui`) |
| Desenvolvimento de jogos | `games` | todas as `sbx-game-*` |
| Desenvolvimento de produtos | `product` | em breve |

Para adicionar um agente, edite [bin/agents.js](bin/agents.js). As skills ficam em `skills/<contexto>/<skill>/SKILL.md` (`games/`, `software/`, `product/`); a pasta define o contexto. Para adicionar uma skill, crie a pasta dela no contexto certo — o instalador a detecta sozinho. Em contextos com stacks (software), inclua o id na stack em [bin/catalog.js](bin/catalog.js); se não incluir, ela aparece em "Outras". Na instalação, as skills vão planas para o agente (`.claude/skills/<skill>/`). As pastas `evals/` das skills não são publicadas nem instaladas.

Idiomas: o instalador pergunta o idioma dos documentos gerados (padrão en-US) e o das conversas (padrão: o idioma em que o usuário escrever) e grava a escolha no fim de cada `SKILL.md` instalado. Seções numeradas, tags (`[MVP]`, `[ASSUMPTION]`), IDs e chaves de config não são traduzidos, para as skills continuarem se entendendo.

Opções: `-a/--agents`, `--doc-lang`, `--chat-lang`, `-c/--contexts`, `--stacks`, `-s/--skills`, `-g/--global`, `-p/--project`, `-y/--yes`, `--dry-run`, `-h/--help`.
