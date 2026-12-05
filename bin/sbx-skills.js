#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { AGENTS } from './agents.js';
import { CONTEXTS, resolveCatalog, contextSkills } from './catalog.js';
import { colors as c, multiselect, select, confirm } from './prompt.js';
import { banner } from './banner.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_DIR = path.join(ROOT, 'skills');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

// O npm descarta arquivos ".gitignore" ao empacotar; o prepack os renomeia e aqui revertemos.
const PACKED_RENAMES = { '.gitignore.sbx-pack': '.gitignore' };
// evals/ são testes das skills (para quem desenvolve as skills), não vão para o agente do usuário.
const LANGS = [
  { value: 'en-US', label: 'English (en-US)' },
  { value: 'pt-BR', label: 'Português (pt-BR)' },
  { value: 'es', label: 'Español (es)' },
];
const LANG_START = '<!-- sbx:language -->';
const LANG_END = '<!-- /sbx:language -->';

/** Bloco anexado ao SKILL.md instalado com as preferências de idioma do usuário. */
function languageBlock(docLang, chatLang) {
  const chat = chatLang === 'auto' ? 'reply in the language the user writes in' : `reply in ${chatLang}`;
  return [
    LANG_START,
    '## Language preferences',
    '',
    'Set by the sbx-skills installer; these override any language default stated above.',
    '',
    `- **Documents and generated files:** write in ${docLang}. In any language, keep machine-read tokens unchanged: section numbers, tags such as [MVP], [V1], [FUTURE] and [ASSUMPTION], IDs, file names, flag names, config keys and code identifiers.`,
    `- **Conversation with the user:** ${chat}.`,
    LANG_END,
    '',
  ].join('\n');
}

function applyLanguage(skillDir, docLang, chatLang) {
  const file = path.join(skillDir, 'SKILL.md');
  let md = fs.readFileSync(file, 'utf8');
  const i = md.indexOf(LANG_START);
  if (i !== -1) md = md.slice(0, i) + md.slice(md.indexOf(LANG_END) + LANG_END.length).replace(/^\n/, '');
  fs.writeFileSync(file, `${md.trimEnd()}\n\n${languageBlock(docLang, chatLang)}`);
}

const SKIP = new Set(['.DS_Store', 'node_modules', '__pycache__', 'evals']);

const HELP = `
${c.bold('sbx-skills')} v${PKG.version} — instala as skills SBX nos agentes de IA escolhidos.

${c.bold('Uso')}
  npx sbx-skills [install] [opções]   instala (interativo se nenhuma opção for passada)
  npx sbx-skills remove [opções]      remove as skills instaladas
  npx sbx-skills list                 lista skills e agentes suportados

${c.bold('Opções')}
  -a, --agents <ids>   agentes separados por vírgula (ou "all")
  -c, --contexts <ids> contextos: software, games, product… (ou "all")
      --stacks <ids>   stacks dos contextos que têm stacks (ou "all"; padrão: todas)
  -s, --skills <ids>   skills exatas, separadas por vírgula (ignora contextos/stacks)
      --doc-lang <tag> idioma dos documentos gerados (ex.: en-US, pt-BR, es; padrão: en-US)
      --chat-lang <tag> idioma da conversa (padrão: auto = o idioma em que o usuário escreve)
  -g, --global         instala no diretório do usuário (~)
  -p, --project        instala no projeto atual (padrão)
  -y, --yes            não pergunta nada; usa padrões para o que faltar
      --dry-run        mostra o que seria feito sem gravar nada
  -h, --help           ajuda
  -v, --version        versão

${c.bold('Exemplos')}
  npx sbx-skills
  npx sbx-skills -a claude,codex -g
  npx sbx-skills -a claude -c games -y
  npx sbx-skills -a claude -c games --doc-lang pt-BR --chat-lang pt-BR -y
  npx sbx-skills -a claude -c software --stacks nestjs -y
  npx sbx-skills -a all -s sbx-nestjs-clean-arch -y
  npx sbx-skills remove -a cursor -p
`;

/** Lê `skills/<contexto>/<skill>/SKILL.md`. Ids de skill precisam ser únicos entre contextos. */
function readSkills() {
  const skills = [];
  for (const ctx of fs.readdirSync(SKILLS_DIR, { withFileTypes: true })) {
    if (!ctx.isDirectory()) continue;
    for (const d of fs.readdirSync(path.join(SKILLS_DIR, ctx.name), { withFileTypes: true })) {
      const dir = path.join(SKILLS_DIR, ctx.name, d.name);
      if (!d.isDirectory() || !fs.existsSync(path.join(dir, 'SKILL.md'))) continue;
      if (skills.some((s) => s.id === d.name)) throw new Error(`Skill duplicada: ${d.name} (ids precisam ser únicos).`);
      const md = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
      const fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      const description = fm.match(/^description:\s*(.*)$/m)?.[1]?.trim() ?? '';
      skills.push({ id: d.name, context: ctx.name, dir, description });
    }
  }
  return skills;
}

function short(text, n = 70) {
  return text.length > n ? text.slice(0, n - 1) + '…' : text;
}

function parseList(value, valid, kind) {
  if (!value) return undefined;
  const ids = value.split(',').map((s) => s.trim()).filter(Boolean);
  if (ids.includes('all')) return valid;
  const unknown = ids.filter((id) => !valid.includes(id));
  if (unknown.length) {
    throw new Error(`${kind} desconhecido(s): ${unknown.join(', ')}. Válidos: ${valid.join(', ')}`);
  }
  return [...new Set(ids)];
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, PACKED_RENAMES[entry.name] ?? entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else if (entry.isFile()) fs.copyFileSync(from, to);
  }
}

/** Resolve os diretórios de destino, deduplicando agentes que compartilham o mesmo caminho. */
function targets(agentIds, scope) {
  const byDir = new Map();
  for (const id of agentIds) {
    const agent = AGENTS.find((a) => a.id === id);
    const dir = scope === 'global' ? agent.global : path.resolve(process.cwd(), agent.project);
    if (!byDir.has(dir)) byDir.set(dir, []);
    byDir.get(dir).push(agent.name);
  }
  return [...byDir].map(([dir, names]) => ({ dir, names }));
}

function display(p) {
  const home = process.env.HOME;
  const rel = path.relative(process.cwd(), p);
  if (!rel.startsWith('..') && !path.isAbsolute(rel)) return rel || '.';
  return home && p.startsWith(home) ? '~' + p.slice(home.length) : p;
}

async function main() {
  const { values: opts, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      agents: { type: 'string', short: 'a' },
      contexts: { type: 'string', short: 'c' },
      stacks: { type: 'string' },
      'doc-lang': { type: 'string' },
      'chat-lang': { type: 'string' },
      skills: { type: 'string', short: 's' },
      global: { type: 'boolean', short: 'g' },
      project: { type: 'boolean', short: 'p' },
      yes: { type: 'boolean', short: 'y' },
      'dry-run': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });

  if (opts.help) return console.log(HELP);
  if (opts.version) return console.log(PKG.version);

  const command = positionals[0] ?? 'install';
  if (!['install', 'add', 'remove', 'uninstall', 'list'].includes(command)) {
    throw new Error(`Comando desconhecido: ${command}. Use --help.`);
  }
  const removing = command === 'remove' || command === 'uninstall';

  const skills = readSkills();
  const skillIds = skills.map((s) => s.id);
  const agentIds = AGENTS.map((a) => a.id);
  const catalog = resolveCatalog(skills);
  const describe = (id) => short(skills.find((s) => s.id === id)?.description ?? '', 80);

  if (command === 'list') {
    for (const ctx of catalog) {
      console.log(`\n${c.bold(ctx.name)} ${c.dim(`(-c ${ctx.id})`)}`);
      if (ctx.stacks) {
        for (const st of ctx.stacks) {
          console.log(`  ${c.yellow(st.name)} ${c.dim(`(--stacks ${st.id})`)}`);
          for (const id of st.skills) console.log(`    ${c.cyan(id)}  ${c.dim(describe(id))}`);
        }
      } else {
        for (const id of ctx.skills) console.log(`  ${c.cyan(id)}  ${c.dim(describe(id))}`);
      }
    }
    console.log(`\n${c.bold('Agentes')}`);
    for (const a of AGENTS) {
      console.log(`  ${c.cyan(a.id.padEnd(12))} ${a.name.padEnd(20)} ${c.dim(`${a.project}  |  ${display(a.global)}`)}`);
    }
    return console.log();
  }

  const interactive = process.stdin.isTTY && process.stdout.isTTY && !opts.yes;
  if (!interactive && !opts.agents) {
    throw new Error('Sem terminal interativo: informe os agentes com --agents (ex.: --agents claude,codex).');
  }

  console.log(interactive ? `${banner(PKG.version)}\n` : `\n${c.bold('sbx-skills')} ${c.dim('v' + PKG.version)}\n`);

  // 1. Agentes
  let chosenAgents = parseList(opts.agents, agentIds, 'Agente');
  if (!chosenAgents) {
    chosenAgents = await multiselect(
      removing ? 'De quais agentes remover?' : 'Para quais agentes instalar?',
      AGENTS.map((a) => {
        const detected = a.detect.some((p) => fs.existsSync(p));
        return { value: a.id, label: a.name, hint: detected ? '(detectado)' : '', selected: detected };
      }),
    );
  }

  // 2. Skills: por contexto → stacks, ou direto com --skills
  let chosenSkills = parseList(opts.skills, skillIds, 'Skill');
  if (!chosenSkills) {
    const ctxIds = catalog.map((x) => x.id);
    const empty = CONTEXTS.filter((x) => !ctxIds.includes(x.id) && opts.contexts?.split(',').map((v) => v.trim()).includes(x.id));
    if (empty.length) throw new Error(`O contexto ${empty.map((x) => `"${x.name}"`).join(', ')} ainda não tem skills (em breve).`);
    let chosenCtx = parseList(opts.contexts, ctxIds, 'Contexto');
    if (!chosenCtx) {
      chosenCtx = interactive
        ? await multiselect(
            removing ? 'De quais contextos remover skills?' : 'Qual o contexto do seu trabalho?',
            catalog.map((x) => ({
              value: x.id,
              label: x.name,
              hint: x.stacks ? `(${x.stacks.length} stack(s))` : `(${x.skills.length} skill(s))`,
            })),
          )
        : ctxIds;
    }

    const withStacks = catalog.filter((x) => chosenCtx.includes(x.id) && x.stacks);
    const allStackIds = withStacks.flatMap((x) => x.stacks.map((st) => st.id));
    let chosenStacks = parseList(opts.stacks, allStackIds, 'Stack');
    if (!chosenStacks) {
      chosenStacks = [];
      for (const ctx of withStacks) {
        chosenStacks.push(
          ...(interactive
            ? await multiselect(
                `${ctx.name}: quais stacks?`,
                ctx.stacks.map((st) => ({ value: st.id, label: st.name, hint: c.dim(st.skills.join(', ')) })),
              )
            : ctx.stacks.map((st) => st.id)),
        );
      }
    }

    chosenSkills = [
      ...new Set(
        catalog
          .filter((x) => chosenCtx.includes(x.id))
          .flatMap((x) => (x.stacks ? x.stacks.filter((st) => chosenStacks.includes(st.id)).flatMap((st) => st.skills) : contextSkills(x))),
      ),
    ];
    if (!chosenSkills.length) throw new Error('Nenhuma skill corresponde aos contextos/stacks escolhidos.');
  }

  // 3. Escopo
  let scope = opts.global ? 'global' : opts.project ? 'project' : undefined;
  if (!scope) {
    scope = interactive
      ? await select('Onde?', [
          { value: 'project', label: 'Neste projeto', hint: display(process.cwd()) },
          { value: 'global', label: 'Global (usuário)', hint: 'disponível em todos os projetos' },
        ])
      : 'project';
  }

  // 4. Idiomas (só na instalação)
  let docLang = opts['doc-lang'];
  let chatLang = opts['chat-lang'];
  if (!removing) {
    if (!docLang) {
      docLang = interactive ? await select('Idioma dos documentos gerados (GDD, história, guias)?', LANGS) : 'en-US';
    }
    if (!chatLang) {
      chatLang = interactive
        ? await select('Idioma das conversas com o agente?', [
            { value: 'auto', label: 'O mesmo em que eu escrever', hint: '(automático)' },
            ...LANGS,
          ])
        : 'auto';
    }
  }

  // 5. Plano
  const plan = targets(chosenAgents, scope);
  console.log(`\n${c.bold(removing ? 'Será removido:' : 'Será instalado:')}`);
  if (!removing) console.log(c.dim(`  idioma dos documentos: ${docLang} · conversa: ${chatLang === 'auto' ? 'automático' : chatLang}`));
  for (const { dir, names } of plan) {
    console.log(`  ${c.cyan(display(dir))} ${c.dim(`(${names.join(', ')})`)}`);
    for (const id of chosenSkills) {
      const exists = fs.existsSync(path.join(dir, id));
      const tag = removing ? (exists ? '' : c.dim(' (não instalada)')) : exists ? c.yellow(' (será atualizada)') : '';
      console.log(`    • ${id}${tag}`);
    }
  }
  console.log();

  if (opts['dry-run']) return console.log(c.dim('--dry-run: nada foi alterado.'));
  if (interactive && !(await confirm('Continuar?'))) return console.log(c.dim('Cancelado.'));

  // 6. Execução
  let count = 0;
  for (const { dir } of plan) {
    for (const id of chosenSkills) {
      const dest = path.join(dir, id);
      if (removing) {
        if (!fs.existsSync(dest)) continue;
        fs.rmSync(dest, { recursive: true, force: true });
      } else {
        // Substitui por completo para não deixar arquivos obsoletos de versões anteriores.
        fs.rmSync(dest, { recursive: true, force: true });
        copyDir(skills.find((s) => s.id === id).dir, dest);
        applyLanguage(dest, docLang, chatLang);
      }
      count++;
      console.log(`${c.green('✔')} ${removing ? 'removida' : 'instalada'} ${c.dim(display(dest))}`);
    }
  }
  console.log(`\n${c.green(c.bold('Pronto!'))} ${count} operação(ões) concluída(s).`);
  if (!removing && count) console.log(c.dim('Reinicie o agente (ou abra uma nova sessão) para carregar as skills.\n'));
}

main().catch((err) => {
  process.stdout.write('\x1b[?25h');
  console.error(`\n${c.red('✖')} ${err.message}`);
  process.exit(1);
});
