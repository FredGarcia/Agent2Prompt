// Reconstruction de l'historique Git du projet d'exemple résolu par l'arbre ABCDE-3620 (prototype
// « skill de ticket », lot 4). Mêmes fichiers, mêmes messages, même auteur et mêmes dates : les commits
// obtenus sont ceux du kit dev, empreinte comprise, sous Linux comme sous Windows. Depuis 1.9.0 (D12),
// l'exemple porte trois dépôts côte à côte : le dépôt de tickets, `tickets/`, le projet, et les dépôts de
// l'application, `back/` et `front/` ; chaque commit de l'historique nomme le sien.

import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
export const HISTORIQUE = JSON.parse(readFileSync(join(ICI, 'fixtures', 'historique-ABCDE-3620.json'), 'utf8'));
/** Le dossier de l'exemple, qui porte ses dépôts côte à côte. */
export const EXEMPLE = join(ICI, '..', ...HISTORIQUE.projet.split('/'));
/** Le dossier de chaque dépôt, sous celui de l'exemple, ou d'une copie. */
export const TICKETS = HISTORIQUE.depots[0];
/** Le projet : le dépôt de tickets de l'exemple, où l'arbre écrit. */
export const PROJET = join(EXEMPLE, TICKETS);
/** Les commits qui portent le ticket, après ceux de la base de chaque dépôt. */
export const COMMITS_DU_TICKET = HISTORIQUE.commits.filter((c) => !c.branche);

/**
 * Message d'un commit de l'historique : le titre, puis, pour un sous-ticket, la ligne qui le cite ; un
 * corps donné (`corps`) la remplace, pour les essais des lignes de la 1.1.0.
 */
export const messageDe = (c, cle = HISTORIQUE.cle) => {
  if (c.corps !== undefined) return `${c.titre}\n\n${c.corps}\n`;
  return c.sous_ticket && c.sous_ticket !== cle ? `${c.titre}\n\nSous-ticket : ${c.sous_ticket}\n` : `${c.titre}\n`;
};

/**
 * Construit les dépôts dans `cible`, un sous-dossier chacun, à partir des fichiers de `source`, commit
 * par commit ; renvoie l'empreinte de chaque commit, dans l'ordre de l'historique. La configuration Git
 * de la machine est écartée : `configuration` désigne un fichier vide, hors des dépôts.
 */
export function construireDepot(cible, { source = EXEMPLE, historique = HISTORIQUE, configuration = `${cible}.gitconfig` } = {}) {
  mkdirSync(cible, { recursive: true });
  writeFileSync(configuration, '');
  const { nom, courriel } = historique.auteur;
  const env = {
    ...process.env,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: configuration,
    GIT_AUTHOR_NAME: nom,
    GIT_AUTHOR_EMAIL: courriel,
    GIT_COMMITTER_NAME: nom,
    GIT_COMMITTER_EMAIL: courriel,
  };
  const git = (depot, args, { date, entree } = {}) => execFileSync('git', ['-C', join(cible, depot), '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', ...args], {
    encoding: 'utf8',
    input: entree,
    env: date ? { ...env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : env,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const faits = new Map();
  for (const depot of historique.depots) {
    mkdirSync(join(cible, depot), { recursive: true });
    git(depot, ['init', '-q']);
    git(depot, ['symbolic-ref', 'HEAD', `refs/heads/${historique.base}`]);
    faits.set(depot, 0);
  }
  const empreintes = [];
  for (const c of historique.commits) {
    const depot = c.depot;
    if (!c.branche && faits.get(depot) > 0 && git(depot, ['symbolic-ref', '--short', 'HEAD']).trim() !== historique.branche) git(depot, ['checkout', '-q', '-b', historique.branche]);
    for (const f of c.fichiers) {
      mkdirSync(dirname(join(cible, depot, ...f.split('/'))), { recursive: true });
      copyFileSync(join(source, depot, ...f.split('/')), join(cible, depot, ...f.split('/')));
    }
    git(depot, ['add', '--', ...c.fichiers]);
    git(depot, ['commit', '-q', '-F', '-'], { date: c.date, entree: messageDe(c, historique.cle) });
    faits.set(depot, faits.get(depot) + 1);
    empreintes.push(git(depot, ['rev-parse', 'HEAD']).trim());
  }
  return empreintes;
}
