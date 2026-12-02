/**
 * Catálogo de contextos de skills.
 *
 * Cada contexto agrupa skills de uma área. Ele pode:
 *  - ter `stacks`: o usuário escolhe quais stacks quer, e cada stack lista suas skills; ou
 *  - ter `skills` direto (ids exatos ou prefixos terminados em "*"): instala todas de uma vez.
 *
 * Para adicionar uma skill: crie `skills/<id>/SKILL.md` e inclua o id (ou um prefixo) aqui.
 * Skills que não estiverem em nenhum contexto aparecem no contexto "Outras", para nunca sumirem do menu.
 * Contextos sem nenhuma skill existente ficam fora do menu até ganharem a primeira.
 */
export const CONTEXTS = [
  {
    id: 'software',
    name: 'Desenvolvimento de software',
    stacks: [
      {
        id: 'nestjs',
        name: 'NestJS (backend)',
        skills: ['sbx-nestjs-clean-arch', 'sbx-nestjs-secure-scaffold'],
      },
      {
        id: 'web-ui',
        name: 'Front-end / UI (HTML, React Native, Next.js)',
        skills: ['sbx-web-designer'],
      },
    ],
  },
  {
    id: 'games',
    name: 'Desenvolvimento de jogos',
    skills: ['sbx-game-*'],
  },
  {
    id: 'product',
    name: 'Desenvolvimento de produtos',
    stacks: [],
  },
];

const matches = (pattern, id) => (pattern.endsWith('*') ? id.startsWith(pattern.slice(0, -1)) : pattern === id);
const pick = (patterns, ids) => ids.filter((id) => patterns.some((p) => matches(p, id)));

/**
 * Resolve o catálogo contra as skills que existem em disco.
 * Devolve só contextos/stacks com pelo menos uma skill, mais "Outras" para as não catalogadas.
 */
export function resolveCatalog(skillIds) {
  const used = new Set();
  const contexts = [];
  for (const ctx of CONTEXTS) {
    if (ctx.stacks) {
      const stacks = ctx.stacks
        .map((s) => ({ id: s.id, name: s.name, skills: pick(s.skills, skillIds) }))
        .filter((s) => s.skills.length);
      stacks.forEach((s) => s.skills.forEach((id) => used.add(id)));
      if (stacks.length) contexts.push({ id: ctx.id, name: ctx.name, stacks });
    } else {
      const skills = pick(ctx.skills, skillIds);
      skills.forEach((id) => used.add(id));
      if (skills.length) contexts.push({ id: ctx.id, name: ctx.name, skills });
    }
  }
  const rest = skillIds.filter((id) => !used.has(id));
  if (rest.length) contexts.push({ id: 'other', name: 'Outras', skills: rest });
  return contexts;
}

/** Todas as skills de um contexto (somando as stacks, se houver). */
export const contextSkills = (ctx) => (ctx.stacks ? ctx.stacks.flatMap((s) => s.skills) : ctx.skills);
