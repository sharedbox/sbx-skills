// Banner "SBX-SKILLS" exibido no início do instalador interativo.
const GLYPHS = {
  S: ['███████╗', '██╔════╝', '███████╗', '╚════██║', '███████║', '╚══════╝'],
  B: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔══██╗', '██████╔╝', '╚═════╝ '],
  X: ['██╗  ██╗', '╚██╗██╔╝', ' ╚███╔╝ ', ' ██╔██╗ ', '██╔╝ ██╗', '╚═╝  ╚═╝'],
  '-': ['      ', '      ', '█████╗', '╚════╝', '      ', '      '],
  K: ['██╗  ██╗', '██║ ██╔╝', '█████╔╝ ', '██╔═██╗ ', '██║  ██╗', '╚═╝  ╚═╝'],
  I: ['██╗', '██║', '██║', '██║', '██║', '╚═╝'],
  L: ['██╗     ', '██║     ', '██║     ', '██║     ', '███████╗', '╚══════╝'],
};

// Degradê ciano → violeta, uma cor por linha (paleta de 256 cores).
const ROW_COLORS = [51, 45, 39, 33, 63, 99];

function art(text) {
  return ROW_COLORS.map((_, row) => [...text].map((ch) => GLYPHS[ch][row]).join(''));
}

/** Devolve o banner pronto para imprimir; em terminais estreitos ou sem cor, uma linha simples. */
export function banner(version, { columns = process.stdout.columns || 80, color = !process.env.NO_COLOR } = {}) {
  const lines = art('SBX-SKILLS');
  const width = Math.max(...lines.map((l) => [...l].length));
  const tagline = `Skills para agentes de IA · v${version}`;
  if (columns < width + 2) {
    return color ? `\n\x1b[1m\x1b[38;5;45mSBX-SKILLS\x1b[0m \x1b[2mv${version}\x1b[0m\n` : `\nSBX-SKILLS v${version}\n`;
  }
  const paint = (s, i) => (color ? `\x1b[38;5;${ROW_COLORS[i]}m${s}\x1b[0m` : s);
  const pad = ' '.repeat(Math.max(0, Math.floor((width - tagline.length) / 2)));
  return ['', ...lines.map(paint), '', pad + (color ? `\x1b[2m${tagline}\x1b[0m` : tagline), ''].join('\n');
}
