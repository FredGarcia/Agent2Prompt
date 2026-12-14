/**
 * Contexte d'un skill à son activation (EVOLUTION.md, EV39) : ce que l'IA charge de lui avant qu'il ne travaille.
 * Gemini CLI garde de chaque skill installé son nom et sa description dès son lancement, puis, à l'activation du
 * skill, le corps de son point d'entrée, sans son frontmatter. Tailles en caractères ; tokens estimés à un pour quatre
 * caractères, comme l'outil de mesure du générateur de skills de ticket, `mesurer-contexte.mjs`, à recaler sur le
 * poste par sa commande `calibrer`.
 *
 * `tools/verifier.mjs` mesure ainsi l'activation de chaque skill qui déclare un budget de contexte à son manifeste,
 * `budget.activation`, et refuse une version qui le dépasse. Les textes se lisent en fins de ligne Unix.
 * Node 20 ou plus récent, modules natifs.
 */

export const CARACTERES_PAR_TOKEN = 4;

/** Tokens estimés d'un nombre de caractères. */
export const tokens = (caracteres) => Math.ceil(caracteres / CARACTERES_PAR_TOKEN);

/** Le corps d'un point d'entrée, sans son frontmatter. */
export const corps = (texte) => texte.replace(/^---\n[\s\S]*?\n---\n/, '');

const champ = (texte, cle) => new RegExp(`^${cle}: (.*)$`, 'm').exec(/^---\n([\s\S]*?)\n---\n/.exec(texte)?.[1] ?? '')?.[1] ?? '';

/** Ce que Gemini CLI garde d'un skill installé avant son activation : son nom et sa description. */
export const annonce = (texte) => `${champ(texte, 'name')}: ${champ(texte, 'description')}\n`;

/** L'activation d'un skill, d'après son point d'entrée : son nom, sa description et son corps, en caractères et en tokens estimés. */
export function activation(texte) {
  const caracteres = annonce(texte).length + corps(texte).length;
  return { caracteres, tokens: tokens(caracteres) };
}
