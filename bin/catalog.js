/**
 * Catálogo de contextos de skills.
 *
 * O contexto de uma skill é a pasta em que ela está: `skills/<contexto>/<skill>/SKILL.md`.
 * Aqui ficam só o nome exibido de cada contexto e, quando houver, as stacks (o usuário escolhe
 * quais quer; cada stack lista suas skills). Contextos sem stacks instalam todas as suas skills.
 *
 * Para adicionar uma skill: crie a pasta dela dentro do contexto. Se o contexto tem stacks,
 * inclua o id na stack certa; skills de um contexto com stacks que não estejam em nenhuma stack
 * aparecem numa stack "Outras" desse contexto, para nunca sumirem do menu.
 * Pastas de contexto que não estão aqui aparecem com o próprio nome da pasta.
 * Contextos sem nenhuma skill ficam fora do menu até ganharem a primeira.
 */
export const CONTEXTS = [
  {
    id: 'software',
    name: 'Desenvolvimento de software',
    stacks: [
      { id: 'nestjs', name: 'NestJS (backend)', skills: ['sbx-nestjs-clean-arch', 'sbx-nestjs-secure-scaffold'] },
      { id: 'web-ui', name: 'Front-end / UI (HTML, React Native, Next.js)', skills: ['sbx-web-designer'] },
    ],
  },
  { id: 'games', name: 'Desenvolvimento de jogos' },
  { id: 'product', name: 'Desenvolvimento de produtos' },
];

/**
 * Monta o menu a partir das skills em disco ([{ id, context }]).
 * Devolve só contextos (e stacks) com pelo menos uma skill.
 */
export function resolveCatalog(skills) {
  const folders = [...new Set(skills.map((s) => s.context))];
  const known = CONTEXTS.map((x) => x.id);
  const order = [...known.filter((id) => folders.includes(id)), ...folders.filter((id) => !known.includes(id)).sort()];

  return order.map((id) => {
    const def = CONTEXTS.find((x) => x.id === id) ?? { id, name: id };
    const ids = skills.filter((s) => s.context === id).map((s) => s.id);
    if (!def.stacks) return { id, name: def.name, skills: ids };
    const stacks = def.stacks
      .map((st) => ({ id: st.id, name: st.name, skills: st.skills.filter((s) => ids.includes(s)) }))
      .filter((st) => st.skills.length);
    const rest = ids.filter((s) => !stacks.some((st) => st.skills.includes(s)));
    if (rest.length) stacks.push({ id: `${id}-other`, name: 'Outras', skills: rest });
    return { id, name: def.name, stacks };
  });
}

/** Todas as skills de um contexto (somando as stacks, se houver). */
export const contextSkills = (ctx) => (ctx.stacks ? ctx.stacks.flatMap((s) => s.skills) : ctx.skills);
