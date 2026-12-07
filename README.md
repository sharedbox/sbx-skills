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

Publicação: automática pelo GitHub Actions ([publish.yml](.github/workflows/publish.yml)) quando um PR de uma branch `release/*` é mergeado na `master` — suba a versão em `package.json` na branch release. O `prepack` preserva o `.gitignore` do template do scaffold, que o npm descartaria. Prefira o registry a `npx github:...`, que no npm 12 exige `--allow-git` e não executa o `prepack`.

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

## Workflow de jogos

Comece por `sbx-game`: ele lê os documentos do projeto (`docs/`), diz em que etapa o jogo está e qual o próximo passo — na ordem ou rumo ao que você quiser — e passa para a skill certa. Pergunte "qual o próximo passo?" a qualquer momento. Para entender o workflow antes de começar, use `sbx-game-help`: ele pergunta seu nível (iniciante, intermediário ou avançado) e explica as etapas no tom certo.

| # | Etapa | Skill |
|---|---|---|
| 1 | Conceito e GDD (história opcional antes do GDD) | `sbx-game-concept`, `sbx-game-story` |
| 2 | Estrutura do projeto na engine | `sbx-game-scaffold` |
| 3 | Protótipo jogável do MVP + playtest | `sbx-game-prototype` |
| 4 | Features `[V1]` | `sbx-game-feature` |
| 5 | Arte e som finais | `sbx-game-assets` |
| 6 | Polimento e QA | `sbx-game-polish` |
| 7 | Lançamento e pós-lançamento | `sbx-game-release` |
| ∥ | Loja e marketing (em paralelo, a partir das features) | `sbx-game-store` |

## Contextos

| Contexto | `-c` | Como instala |
|---|---|---|
| Desenvolvimento de software | `software` | o usuário escolhe as stacks (`--stacks nestjs,web-ui`) |
| Desenvolvimento de jogos | `games` | todas as `sbx-game-*` |
| Desenvolvimento de produtos | `product` | em breve |

Para adicionar um agente, edite [bin/agents.js](bin/agents.js). As skills ficam em `skills/<contexto>/<skill>/SKILL.md` (`games/`, `software/`, `product/`); a pasta define o contexto. Para adicionar uma skill, crie a pasta dela no contexto certo — o instalador a detecta sozinho. Em contextos com stacks (software), inclua o id na stack em [bin/catalog.js](bin/catalog.js); se não incluir, ela aparece em "Outras". Na instalação, as skills vão planas para o agente (`.claude/skills/<skill>/`). As pastas `evals/` das skills não são publicadas nem instaladas.

Idiomas: o instalador pergunta o idioma dos documentos gerados (padrão en-US) e o das conversas (padrão: o idioma em que o usuário escrever) e grava a escolha no fim de cada `SKILL.md` instalado. Seções numeradas, tags (`[MVP]`, `[ASSUMPTION]`), IDs e chaves de config não são traduzidos, para as skills continuarem se entendendo.

Opções: `-a/--agents`, `--doc-lang`, `--chat-lang`, `-c/--contexts`, `--stacks`, `-s/--skills`, `-g/--global`, `-p/--project`, `-y/--yes`, `--dry-run`, `-h/--help`.
