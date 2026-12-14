---
name: depot-tickets
description: Le dépôt de tickets (D23) : tout ce qu'écrit le skill, textes de départ, pages Jira, scénarios TOML, index du code, résultats, rapports, fichiers d'import et démo, va au dépôt de tickets de l'application, que tient l'orchestrateur C7E ; un dépôt de l'application ne reçoit que le livrable, les tests exportés ; chaque commande qui écrit vérifie d'abord le dépôt de tickets, par la garde de l'orchestrateur recopiée à l'identique, et s'arrête sans rien écrire sur un écart. Sources de scripts/depots.mjs et scripts/ecriture.mjs. À lire avant de ranger des scénarios ou de lancer une commande qui écrit.
dimensions: [D23]
status: active
---

# Module `depot-tickets` (D23)

Phases 7E couvertes : Espace et Environnement.

## 1. Principe

Le développeur a posé la règle : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet des tickets. L'orchestrateur C7E la tient depuis sa version 3.12.0 (`orchestrateur-c7e:D14.INV-1`, `orchestrateur-c7e:D14.INV-2`) : les dépôts de l'application, son back et son front, ne reçoivent que le livrable de chaque ticket ; tout ce qu'écrivent les systèmes va au dépôt de tickets de l'application, un dépôt Git du poste, à côté d'eux, sans dépôt distant, reconnu à `docs/c7e/depots.json`. Depuis 1.8.0, ce skill reprend la règle, comme les autres systèmes qui écrivent dans le projet.

## 2. Les dépôts

| Dépôt | Ce que le skill y écrit |
|---|---|
| **Le dépôt de tickets** de l'application | tout ce qu'il écrit hors de son dossier : textes de départ et pages Jira importés, scénarios TOML, index du code, résultats et rapports, fichiers d'import de Xray et de Zephyr Scale, rapport de conformité et copies d'écran, démo d'un arbre |
| **Un dépôt de l'application**, que nomme le dépôt de tickets | le livrable seul : les tests exportés, leurs aides et la souche de connexion, dans le dossier de tests désigné (D23.INV-2) |
| **Le dossier du skill** | ses profils de navigateur, `.profils/`, que son `.gitignore` écarte (D1.INV-2), ou le dossier de `SCENARIO_PLAYWRIGHT_PROFILS` (D1.INV-3) |
| Ailleurs | rien |

Les pages de tests de Xray enregistrées par Chrome restent hors de tout dépôt, là où le développeur les range : le skill ne fait que les lire (module `cas-de-test`). Le code du projet, que lit `indexer.mjs`, peut être dans un dépôt de l'application : seul compte le dossier où va l'index.

## 3. La garde de chaque commande (D23.INV-1)

Chaque commande qui écrit vérifie d'abord le dossier où elle écrira, avant toute écriture et avant d'ouvrir le navigateur :

| Commande | Dossier vérifié |
|---|---|
| `importer.mjs` | le dossier de `--dossier`, où vont les textes et les pages Jira ; ni `--comparer` ni `--diagnostic` n'écrivent |
| `indexer.mjs` | le dossier de `--dossier`, où va `index/` |
| `traduire.mjs` | le dossier du texte, où va le scénario TOML |
| `jouer.mjs` | le dossier de résultats : celui de `--resultats`, ou `resultats/` à côté du premier scénario |
| `resultats.mjs` | le dossier de sortie, celui de `--sortie` ou celui des résultats |
| `demo.mjs` | le dossier de la demande, `docs/demandes/<CLÉ>` |
| `exporter.mjs` | le dossier de ses scénarios, puis le dossier de tests, pour le livrable (§ 4) ; `--comparer` n'écrit pas |

La vérification est celle de l'orchestrateur, `verifierDepotDeTickets` : le dossier est dans un dépôt Git ; ce dépôt n'a aucun dépôt distant ; il porte `docs/c7e/depots.json`, au format fermé `orchestrateur-c7e.depots/1` ; chacun des dépôts de l'application qu'il nomme est un dépôt Git, à côté de lui, ni dans son arbre ni contenant le sien, qui ne suit ni ne porte aucun fichier des systèmes (`docs/c7e/`, `docs/demandes/`, `docs/sonar/`). Sur un écart, la commande écrit chaque raison, `ERREUR …`, et sort avec le code 2 d'une exécution refusée, sans rien écrire. `verifier.mjs` ne fait que lire : il n'est pas gardé.

## 4. Le livrable (D23.INV-2)

`exporter.mjs` écrit les tests exportés dans le dossier de tests que le développeur désigne (module `export`). Ce dossier est dans un dépôt de l'application que nomme le dépôt de tickets de ses scénarios, ou dans le dépôt de tickets lui-même, et jamais sous un chemin des systèmes ou de l'IA locale de ce dépôt de l'application : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, `.gemini/`, `.skills/`, `GEMINI.md`, `.geminiignore`. Ses scénarios sont eux-mêmes au dépôt de tickets : un scénario rangé dans un dépôt de l'application ne s'exporte pas. Sinon, code 2, rien d'écrit. Les tests exportés sont le livrable du ticket, que le développeur relit, commite et pousse lui-même.

## 5. La garde recopiée (D23.INV-3)

La règle n'a qu'une mise en œuvre, celle de l'orchestrateur : `scripts/depots.mjs` est la copie identique de `outils/depots.mjs` d'orchestrateur-c7e 3.13.0, d'empreinte sha256 `b39edaf3a4aec96396c30d1a194ee7d2bf4126ad4acf61827f30801207e77c42`, comme le générateur de skills de ticket la recopie dans le skill racine de ses arbres. Le manifeste la déclare, `copies` : le vérificateur du dépôt Agent2Prompt la compare à sa source, au même octet, et lit les citations d'invariants de ses commentaires comme celles de l'orchestrateur, sans les chercher dans ce skill. `scripts/ecriture.mjs` l'appelle, sans en réécrire aucune fonction : `garderEcriture(dossier)` pour une commande qui écrit, `garderLivrable(dossier de tests, dossier des scénarios)` pour l'export. Une version de l'orchestrateur qui change sa garde demande une version de ce skill qui la recopie.

## 6. Créer le dépôt de tickets

Une fois par application, depuis le dossier qui contient ses dépôts, avec le clone d'Agent2Prompt (module `depot-tickets` d'orchestrateur-c7e) :

```bash
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs creer --projet tickets --application back=application-back --application front=application-front
```

Les scénarios se rangent alors dans le dépôt de tickets, par exemple dans `tickets/scenarios/`, et les commandes du skill se lancent depuis lui ; le premier argument d'`indexer.mjs` désigne le code de l'application, dans son dépôt de l'application, et `--dossier` d'`exporter.mjs` le dossier de tests de ce dépôt. `resultats/` et `jira/` s'ajoutent au `.gitignore` du dépôt de tickets : un rapport porte des écrans et leurs données, une page de Jira ne se versionne pas.

## 7. Migration depuis 1.7.4

Des scénarios rangés dans un dépôt de l'application sont refusés à leur prochaine commande, qui dit pourquoi. Ils se déplacent, avec leurs résultats, au dépôt de tickets ; les lignes que 1.7.4 faisait ajouter au `.gitignore` du dépôt de l'application, `resultats/` et `jira/`, s'en retirent par un commit du développeur. Le skill ne déplace rien lui-même.

## 8. Limites

- La garde ne couvre que ce qu'écrit le skill : un fichier que le développeur copie lui-même reste le sien.
- Sans Git sur le poste, aucune commande qui écrit ne se lance : le dépôt de tickets est un dépôt Git.
- Le dépôt de tickets n'existe que sur le poste, sans dépôt distant : sa sauvegarde reste au développeur.
- Les profils du navigateur ne passent pas la garde : `SCENARIO_PLAYWRIGHT_PROFILS` se choisit hors des dépôts de l'application.

## 9. Contrôle de sortie

- Chaque commande qui écrit vérifie d'abord le dépôt de tickets, et s'arrête sans rien écrire sur un écart, code 2, avant le navigateur (D23.INV-1).
- Les tests exportés ne vont qu'au dossier de tests d'un dépôt de l'application que nomme le dépôt de tickets, ou au dépôt de tickets (D23.INV-2).
- `scripts/depots.mjs` a l'empreinte de la garde de l'orchestrateur, et `scripts/ecriture.mjs` l'appelle sans la réécrire (D23.INV-3).
- Joués dans un dépôt de tickets d'épreuve, à côté d'un dépôt de l'application d'épreuve, la garde de chaque commande, le livrable et la copie se vérifient (module `recette`, R45 à R47).

## 10. Source `scripts/depots.mjs`

La garde du dépôt de tickets de l'orchestrateur C7E, copie identique de `outils/depots.mjs` d'orchestrateur-c7e 3.13.0.

<!-- fichier : scripts/depots.mjs -->
```javascript
// Dépôt de tickets de l'orchestrateur C7E : sa reconnaissance et sa garde (orchestrateur-c7e, D14, depuis 3.12.0).
//
// Les dépôts de l'application, son back et son front, objets des tickets, restent intègres : n'y entre que le
// livrable de chaque ticket, que le développeur commite (D14.INV-1). Le dépôt de tickets, un par application, est un
// dépôt Git du poste, sans dépôt distant, jamais poussé (D14.INV-2). Il se reconnaît à docs/c7e/depots.json, au
// format fermé orchestrateur-c7e.depots/1, qui nomme ses dépôts de l'application. Chaque outil de l'orchestrateur
// qui écrit le vérifie d'abord, et s'arrête sans rien écrire sur un écart (D14.INV-3). Module natif, sans
// dépendance ; il n'importe aucun autre outil de l'orchestrateur, qui l'importent tous.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

export const DEPOTS = 'docs/c7e/depots.json';
export const FORMAT_DEPOTS = 'orchestrateur-c7e.depots/1';
/** Les chemins des fichiers des systèmes, que le dépôt de tickets porte et qu'aucun dépôt de l'application ne suit. */
export const CHEMINS_DES_SYSTEMES = ['docs/c7e', 'docs/demandes', 'docs/sonar'];
/** Ce que l'IA n'écrit jamais dans un dépôt de l'application : les fichiers des systèmes et ceux de l'IA locale. */
export const HORS_LIVRABLE = [...CHEMINS_DES_SYSTEMES.map((c) => `${c}/`), '.gemini/', '.skills/', 'GEMINI.md', '.geminiignore'];
/** Le lieu de ces chemins, dans chaque dépôt de l'application, pour la garde de l'écriture (D14.INV-1). */
export const LIEU_HORS_LIVRABLE = 'application-hors-livrable';

/**
 * Entrées de la méthode propres à l'orchestrateur, depuis 3.12.0 (module depot-tickets, section 3) : l'écriture, dans
 * un dépôt de l'application, de ce qui n'est pas le livrable (D14.INV-1), et toute commande git remote (D14.INV-2). Le
 * noyau commun, outils/noyau.mjs, que le générateur de skills de ticket recopie à l'identique, ne les porte pas :
 * `avecLeDepotDeTickets` les ajoute au bloc du projet, une fois celui-ci vérifié, avec le lieu qu'elles protègent.
 */
export const METHODE_DU_DEPOT_DE_TICKETS = {
  argumentsInterdits: [{ argument: 'remote', programme: 'git', regle: 'orchestrateur-c7e:D14.INV-2' }],
  ecrituresInterdites: [{ lieu: LIEU_HORS_LIVRABLE, regle: 'orchestrateur-c7e:D14.INV-1' }],
};
const NOM = /^[a-z][a-z0-9-]*$/;
const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

function git(dossier, ...args) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: dossier, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

/** Racine du dépôt Git d'un dossier, chemin réel ; null hors d'un dépôt Git. */
export function racineGit(dossier) {
  try {
    if (!existsSync(dossier)) return null;
    const r = git(dossier, 'rev-parse', '--show-toplevel').trim();
    // Le chemin réel natif : sous Windows, un nom court (RUNNER~1) se développe, comme Git le rend.
    return r ? realpathSync.native(r) : null;
  } catch {
    return null;
  }
}

/** Les dépôts distants d'un dépôt Git, par leur nom ; un tableau vide s'il n'en a pas. */
export function depotsDistants(dossier) {
  try {
    return git(dossier, 'remote').split('\n').map((l) => l.trim()).filter(Boolean);
  } catch {
    return [];
  }
}

/** Le dossier est-il dans l'arbre d'un autre, ou le même ? Les deux chemins réels. */
export const dans = (enfant, parent) => enfant === parent || enfant.startsWith(`${parent}${sep}`);

/**
 * Écarts d'un docs/c7e/depots.json à son format fermé : { format, application: [{ nom, chemin }] }, au moins un
 * dépôt de l'application, des noms en minuscules et tirets, distincts, des chemins relatifs au dépôt de tickets ou
 * absolus.
 */
export function ecartsDesDepots(x) {
  if (!estObjet(x)) return [`${DEPOTS} : objet JSON attendu`];
  const e = [];
  for (const k of Object.keys(x)) if (!['format', 'application'].includes(k)) e.push(`${DEPOTS} : clé inconnue ${k}`);
  if (x.format !== FORMAT_DEPOTS) e.push(`${DEPOTS} : format « ${x.format} », attendu ${FORMAT_DEPOTS}`);
  if (!Array.isArray(x.application) || x.application.length === 0) return [...e, `${DEPOTS} : application, un tableau d'au moins un dépôt de l'application`];
  const vus = new Set();
  x.application.forEach((d, i) => {
    const ou = `${DEPOTS}, application[${i}]`;
    if (!estObjet(d)) return e.push(`${ou} : objet attendu, { nom, chemin }`);
    for (const k of Object.keys(d)) if (!['nom', 'chemin'].includes(k)) e.push(`${ou} : clé inconnue ${k}`);
    if (typeof d.nom !== 'string' || !NOM.test(d.nom)) e.push(`${ou} : nom en minuscules et tirets, comme back ou front`);
    else if (vus.has(d.nom)) e.push(`${ou} : nom « ${d.nom} » déjà pris`);
    else vus.add(d.nom);
    if (typeof d.chemin !== 'string' || d.chemin === '') e.push(`${ou} : chemin du dépôt de l'application, relatif au dépôt de tickets ou absolu`);
  });
  return e;
}

/**
 * Les dépôts de l'application d'un dépôt de tickets : { ecarts, application: [{ nom, chemin, racine }] }, `chemin`
 * tel que le fichier le dit, `racine` le chemin réel de son dépôt Git, null s'il n'en est pas un.
 */
export function lireDepots(projet = '.') {
  const chemin = join(projet, DEPOTS);
  if (!existsSync(chemin)) return { ecarts: [`pas un dépôt de tickets : ${DEPOTS} absent ; créez-le par depot-tickets.mjs creer (D14.INV-2)`], application: [] };
  let x;
  try {
    x = JSON.parse(readFileSync(chemin, 'utf8').replace(/^﻿/, ''));
  } catch (err) {
    return { ecarts: [`${DEPOTS} illisible : ${err.message}`], application: [] };
  }
  const ecarts = ecartsDesDepots(x);
  if (ecarts.length > 0) return { ecarts, application: [] };
  return { ecarts: [], application: x.application.map((d) => ({ nom: d.nom, chemin: d.chemin, racine: racineGit(isAbsolute(d.chemin) ? d.chemin : resolve(projet, d.chemin)) })) };
}

/** Fichiers des systèmes qu'un dépôt de l'application suit, ou porte dans son arbre de travail. */
export function fichiersDesSystemes(racine) {
  const suivis = git(racine, 'ls-files', '--', ...CHEMINS_DES_SYSTEMES).split('\n').filter(Boolean);
  const presents = git(racine, 'status', '--porcelain', '--untracked-files=all', '--', ...CHEMINS_DES_SYSTEMES).split('\n').filter(Boolean).map((l) => l.slice(3));
  return [...new Set([...suivis, ...presents])];
}

/**
 * Garde du dépôt de tickets (D14.INV-3) : { ecarts, application, racine }. Un dépôt Git, sans dépôt distant, qui
 * porte docs/c7e/depots.json ; chacun de ses dépôts de l'application présent, dépôt Git hors du dépôt de tickets, qui
 * ne le contient pas et ne suit ni ne porte aucun fichier des systèmes. `application` : false pour ne pas examiner les
 * dépôts de l'application, comme pendant une reprise, avant que le développeur en retire les fichiers repris.
 */
export function verifierDepotDeTickets(projet = '.', { application = true } = {}) {
  const racine = racineGit(projet);
  if (racine === null) return { ecarts: [`${projet} n'est pas un dépôt Git : le dépôt de tickets est un dépôt Git du poste (D14.INV-2)`], application: [], racine: null };
  const ecarts = [];
  const distants = depotsDistants(racine);
  if (distants.length > 0) ecarts.push(`le dépôt de tickets a un dépôt distant, ${distants.join(', ')} : il reste sur le poste et ne se pousse jamais (D14.INV-2) ; retirez-le par git remote remove`);
  const lus = lireDepots(racine);
  ecarts.push(...lus.ecarts);
  if (application) {
    for (const d of lus.application) {
      if (d.racine === null) {
        ecarts.push(`dépôt de l'application « ${d.nom} » introuvable ou hors de Git : ${d.chemin}`);
        continue;
      }
      if (dans(racine, d.racine)) {
        ecarts.push(`le dépôt de tickets est dans l'arbre du dépôt de l'application « ${d.nom} » : il y serait un ajout ; placez-le à côté (D14.INV-1)`);
        continue;
      }
      if (dans(d.racine, racine)) {
        ecarts.push(`le dépôt de l'application « ${d.nom} » est dans l'arbre du dépôt de tickets : placez-les côte à côte`);
        continue;
      }
      const fichiers = fichiersDesSystemes(d.racine);
      if (fichiers.length > 0) {
        const n = fichiers.length;
        ecarts.push(`le dépôt de l'application « ${d.nom} » suit ou porte ${n} fichier${n > 1 ? 's' : ''} des systèmes, dont ${fichiers[0]} : ils vont au dépôt de tickets, par depot-tickets.mjs reprendre, puis le développeur les en retire par un commit (D14.INV-1)`);
      }
    }
  }
  return { ecarts, application: lus.application, racine };
}

/** Le dépôt de l'application d'un nom, ou le seul s'il n'y en a qu'un : { depot } ou { erreur }. */
export function depotDeLApplication(application, nom = null) {
  if (nom === null) {
    if (application.length === 1) return { depot: application[0] };
    return { erreur: `plusieurs dépôts de l'application, ${application.map((d) => d.nom).join(', ')} : --depot <nom> requis` };
  }
  const d = application.find((x) => x.nom === nom);
  return d ? { depot: d } : { erreur: `dépôt de l'application « ${nom} » inconnu ; ${application.map((x) => x.nom).join(', ')}` };
}

/** Les chemins hors livrable des dépôts de l'application, absolus, pour la garde de l'écriture (D14.INV-1). */
export function lieuxHorsLivrable(projet = '.') {
  const lus = lireDepots(projet);
  return lus.application.filter((d) => d.racine !== null).flatMap((d) => HORS_LIVRABLE.map((c) => (c.endsWith('/') ? `${join(d.racine, c)}${sep}` : join(d.racine, c))));
}

/**
 * Le bloc vérifié du projet, pour la garde d'une session ou d'un kit : le lieu hors livrable de chaque dépôt de
 * l'application, et les entrées de la méthode du dépôt de tickets, en tête des listes du projet. Leurs règles, celles
 * du dépôt, ne se dérogent pas (D13.INV-3) ; le bloc du fichier d'invariants ne change pas.
 */
export function avecLeDepotDeTickets(bloc, projet = '.') {
  const entrees = { ...bloc.entrees };
  for (const [liste, ajout] of Object.entries(METHODE_DU_DEPOT_DE_TICKETS)) entrees[liste] = [...ajout, ...(bloc.entrees?.[liste] ?? [])];
  return { ...bloc, lieux: { ...bloc.lieux, [LIEU_HORS_LIVRABLE]: lieuxHorsLivrable(projet) }, entrees };
}

/** Chemin d'un fichier, relatif à une racine, en barres obliques. */
export const relatifA = (racine, chemin) => relative(racine, chemin).split(sep).join('/');
```

## 11. Source `scripts/ecriture.mjs`

La garde des écritures du skill : `garderEcriture` et `garderLivrable`, qui appellent la garde de l'orchestrateur.

<!-- fichier : scripts/ecriture.mjs -->
```javascript
// scenario-playwright 1.8.2 : le dépôt de tickets, garde des écritures du skill (D23).
//
// Les dépôts de l'application, objets des tickets, restent intègres : le skill n'y écrit que le livrable, les tests
// exportés, dans le dossier de tests désigné (D23.INV-2). Tout le reste, textes de départ, scénarios, index du code,
// résultats, rapports et démo, va au dépôt de tickets de l'application, que tient l'orchestrateur C7E (orchestrateur-c7e,
// D14). Chaque commande qui écrit le vérifie d'abord, par la garde de l'orchestrateur, depots.mjs, recopiée à
// l'identique (D23.INV-3), et s'arrête sans rien écrire sur un écart (D23.INV-1).

import { existsSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { dans, HORS_LIVRABLE, racineGit, verifierDepotDeTickets } from './depots.mjs';

/** Le plus proche dossier existant d'un chemin. */
function existant(chemin) {
  let c = resolve(chemin);
  while (!existsSync(c)) {
    const p = dirname(c);
    if (p === c) break;
    c = p;
  }
  return c;
}

/** Le chemin réel d'un chemin peut-être encore absent : celui de son plus proche parent existant, suivi du reste. */
function reel(chemin) {
  const c = resolve(chemin);
  const base = existant(c);
  const reste = c.slice(base.length).split(/[\\/]/).filter(Boolean);
  return join(realpathSync.native(base), ...reste);
}

/**
 * Garde d'une écriture du skill (D23.INV-1) : { ecarts, racine, application }. Le dossier où écrire est dans un dépôt
 * de tickets conforme, au sens de la garde de l'orchestrateur ; sinon, les écarts disent pourquoi, et rien ne s'écrit.
 */
export function garderEcriture(dossier) {
  const racine = racineGit(existant(dossier));
  if (racine === null) {
    return {
      ecarts: [`${dossier} n'est dans aucun dépôt Git : le skill n'écrit qu'au dépôt de tickets de l'application ; créez-le par depot-tickets.mjs creer de l'orchestrateur C7E, à côté des dépôts de l'application (D23.INV-1)`],
      racine: null,
      application: [],
    };
  }
  const v = verifierDepotDeTickets(racine);
  if (v.ecarts.length === 0) return { ecarts: [], racine, application: v.application };
  return {
    ecarts: [`${dossier} : ${racine} n'est pas un dépôt de tickets conforme ; le skill n'écrit qu'au dépôt de tickets de l'application, jamais dans un dépôt de l'application (D23.INV-1)`, ...v.ecarts],
    racine,
    application: v.application,
  };
}

/**
 * Garde du livrable (D23.INV-2) : les tests exportés vont dans le dépôt de tickets des scénarios, ou dans un dépôt de
 * l'application qu'il nomme, hors des chemins des systèmes et de l'IA locale.
 */
export function garderLivrable(cible, depuis) {
  const g = garderEcriture(depuis);
  if (g.ecarts.length > 0) return g;
  const c = reel(cible);
  if (dans(c, g.racine)) return g;
  const d = g.application.find((a) => a.racine !== null && dans(c, a.racine));
  if (!d) return { ...g, ecarts: [`${cible} : ni dans le dépôt de tickets, ni dans un dépôt de l'application qu'il nomme ; les tests exportés vont au dossier de tests d'un dépôt de l'application (D23.INV-2)`] };
  const hors = HORS_LIVRABLE.find((h) => (h.endsWith('/') ? dans(c, join(d.racine, h.slice(0, -1))) : dans(c, join(d.racine, h))));
  if (hors) return { ...g, ecarts: [`${cible} : ${hors} du dépôt de l'application « ${d.nom} » n'est pas le livrable ; les tests exportés vont à son dossier de tests (D23.INV-2)`] };
  return g;
}
```
