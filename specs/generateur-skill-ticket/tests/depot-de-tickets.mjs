// Dépôts de tickets d'épreuve (generateur-skill-ticket 1.9.0, D12) : depuis 1.9.0, chaque outil du générateur qui
// écrit ne le fait que dans le dépôt de tickets de l'application, un dépôt Git du poste, sans dépôt distant, qui
// nomme ses dépôts de l'application, à côté de lui, dans docs/c7e/depots.json (orchestrateur-c7e, D14). Un projet
// d'épreuve de la recette en devient un.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/** La configuration d'un dépôt d'épreuve, sans rien lire de celle de la machine. */
export const CONFIGURATION = [['user.name', 'Epreuve'], ['user.email', 'epreuve@exemple.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']];

export const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/** Un dépôt Git d'épreuve, sur sa branche main, configuré ; créé s'il n'existe pas. Renvoie son dossier. */
export function depotGit(dossier) {
  mkdirSync(dossier, { recursive: true });
  if (!existsSync(join(dossier, '.git'))) {
    git(dossier, 'init', '-q');
    git(dossier, 'symbolic-ref', 'HEAD', 'refs/heads/main');
    for (const [k, v] of CONFIGURATION) git(dossier, 'config', k, v);
  }
  return dossier;
}

/** Le docs/c7e/depots.json d'un dépôt de tickets, qui nomme ses dépôts de l'application, chacun par son chemin relatif. */
export function ecrireDepots(projet, application) {
  mkdirSync(join(projet, 'docs', 'c7e'), { recursive: true });
  const entrees = Object.entries(application).map(([nom, chemin]) => ({ nom, chemin: relative(projet, chemin).split(sep).join('/') }));
  writeFileSync(join(projet, 'docs', 'c7e', 'depots.json'), `${JSON.stringify({ format: 'orchestrateur-c7e.depots/1', application: entrees }, null, 2)}\n`);
}

/**
 * Fait de `projet` un dépôt de tickets : un dépôt Git, et docs/c7e/depots.json, qui nomme ses dépôts de l'application,
 * créés à côté de lui, `<projet>-<nom>`. Renvoie { projet, application }, `application` : le dossier de chaque dépôt
 * de l'application, par son nom.
 */
export function depotDeTickets(projet, { application = ['back'] } = {}) {
  depotGit(projet);
  const depots = Object.fromEntries(application.map((nom) => [nom, depotGit(`${projet}-${nom}`)]));
  ecrireDepots(projet, depots);
  return { projet, application: depots };
}
