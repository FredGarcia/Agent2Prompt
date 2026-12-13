---
name: demo
description: Démo d'un arbre de skills de ticket de generateur-skill-ticket 1.9.1, jouée sur l'environnement de démonstration après l'application déclarée de son kit démo (demo.mjs preparer, jouer, decrire, comparer, juger ; parcours importé du fichier Gherkin de l'arbre sans IA, un texte de départ par scénario, traduit et ratifié, joué en campagne dans l'ordre du parcours, une capture nommée par scénario ; écarts entre chaque capture et son image de l'objectif décrits par l'IA, jugés par le développeur seul ; comparaison au schéma fermé skill-ticket.demo/1 et page autonome ; rien d'écrit hors de kits/demo/ ; points d'extension E1 et E3), source de scripts/demo.mjs. À lire pour jouer la démo d'un arbre et en rendre la comparaison.
dimensions: [D12]
status: active
---

# Module `demo` (D12)

Phases 7E couvertes : Expression et Environnement.

## 1. Principe

Un arbre de skills de ticket, produit par generateur-skill-ticket 1.9.1, remet à sa clôture un kit démo au contrat du socle de l'acceptable : les données de démonstration et leur nettoyage, que la fabrication de l'hôte applique à l'environnement de démonstration, et que le développeur déclare appliqué au champ d'observation de l'arbre. Son recensement démo, `docs/demandes/<CLÉ>/kits/demo.json`, cite chaque scénario du parcours avec son image de l'objectif, ou `null`, sans capture : la capture se prend sur la démo. Ce module la joue : chaque scénario du parcours, importé sans IA du fichier Gherkin de l'arbre, traduit et ratifié comme tout scénario, se joue en campagne, dans l'ordre du parcours, et se capture ; l'IA décrit les écarts entre chaque capture et son image de l'objectif ; le développeur juge, seul. La comparaison s'écrit au format fermé `skill-ticket.demo/1`, que le générateur définit et que la racine de l'arbre relève au champ.

```mermaid
flowchart LR
  KIT["kit démo appliqué<br/>au champ de l'arbre"] -->|"demo.mjs preparer --adresse"| TXT["un texte par scénario<br/>du parcours, importé<br/>du Gherkin, sans IA"]
  TXT -->|"traduction, étape capturer,<br/>ratification"| TOML["scénarios TOML<br/>kits/demo/scenarios/"]
  TOML -->|"demo.mjs jouer"| CAMP["campagne, dans l'ordre<br/>du parcours, captures"]
  CAMP --> CMP["comparaison.json<br/>skill-ticket.demo/1"]
  CMP -->|"demo.mjs decrire, l'IA"| CMP
  CMP -->|"demo.mjs comparer"| PAGE["comparaison.html<br/>capture, image, écarts"]
  PAGE -->|"lu par"| DEV["Développeur"]
  DEV -->|"demo.mjs juger"| CMP
  CMP -->|"champ.mjs relever-demo,<br/>par la racine"| CHAMP["champ de l'arbre"]
```

## 2. Les commandes

Depuis la racine du dépôt de tickets, le projet de l'arbre, `<dossier>` étant `docs/demandes/<CLÉ>` :

| Commande | Ce qu'elle fait |
|---|---|
| `node <skill>/scripts/demo.mjs preparer <dossier> --adresse <url> [--origines o1,o2] [--profil nom] [--remplacer]` | vérifie le kit démo appliqué ; importe du fichier Gherkin de l'arbre, `<dossier>/<CLÉ>.feature`, les scénarios du parcours, un texte de départ chacun, par `importer.mjs --etiquettes` (module `jira`, § 7 ; D17), dans `kits/demo/scenarios/`, sur l'adresse de l'environnement de démonstration que donne le développeur |
| `node <skill>/scripts/demo.mjs jouer <dossier> [--sans-tete] [--ralenti ms] [--autoriser-mutations]` | vérifie le kit démo appliqué et, pour chaque scénario du parcours, sa traduction et son étape `capturer` nommée par lui ; les joue en campagne, dans l'ordre du parcours, par `jouer.mjs` (D22) ; écrit la comparaison, `kits/demo/comparaison.json` |
| `node <skill>/scripts/demo.mjs decrire <dossier> --scenario <id> --description "<texte>"` | écrit la description des écarts entre la capture d'un scénario et son image de l'objectif, d'origine IA, avant tout jugement |
| `node <skill>/scripts/demo.mjs comparer <dossier>` | écrit la page autonome `kits/demo/comparaison.html` : chaque capture à côté de son image, la description, le jugement |
| `node <skill>/scripts/demo.mjs juger <dossier> --scenario <id> (--conforme \| --ecart "<motif>") --nom <nom>` | écrit le jugement du développeur sur une capture qui a son image, après la description de ses écarts |

Codes de sortie : 0 ; 1 un scénario joué en échec, une description ou un jugement refusé ; 2 un refus avant toute action, ou un usage incorrect.

## 3. Le kit démo appliqué (D12.INV-1)

`preparer` et `jouer` lisent le dernier kit démo de l'arbre, `kits/demo-<nnn>.json`, et ses étapes au champ d'observation, `<dossier>/champ.jsonl`, au format `skill-ticket.observation/1` du générateur : sa dernière étape doit être `appliqué`. Sinon, refus avant toute action, code 2 : « kit démo non appliqué : la démo ne se joue qu'après son application déclarée ». Un kit démo défait, son retour arrière déclaré, ne se joue plus. Le module ne vérifie pas la chaîne du champ, que tient `champ.mjs verifier` du générateur ; il n'y écrit rien : la racine de l'arbre relève elle-même la comparaison.

## 4. Le parcours

Les scénarios du parcours sont ceux du recensement démo, `scenarios`, dans l'ordre où le parcours, `kits/demo/parcours.md`, les cite. `preparer` les importe du fichier Gherkin de l'arbre par l'import existant, sans IA, chaque texte avec sa provenance ; un réimport sans changement ne réécrit rien, et `--remplacer` remplace un texte changé dans le fichier Gherkin, avec l'accord du développeur (D16.INV-5). Chaque texte se vérifie, se traduit et se ratifie comme tout texte (D10.INV-1) ; sa traduction ajoute, à sa dernière ligne, une étape `capturer` nommée par le scénario, son identifiant en minuscules, `abcde-3620-s05` pour `ABCDE-3620-S05`, `pleine_page = true` : sans elle, `jouer` refuse, code 2. Une étape à la main, comme une connexion ou une coupure du réseau que le moteur ne simule pas, vient d'une ligne marquée « (à la main) » du texte, que le développeur ajoute.

## 5. La campagne et la comparaison (D12.INV-2)

`jouer` joue les traductions du parcours en campagne, dans son ordre, dans une seule fenêtre, sur leur profil commun (D22.INV-1) ; un parcours d'un seul scénario se joue comme une exécution ordinaire. Les résultats vont dans `kits/demo/scenarios/resultats/`. La comparaison :

| Champ | Contenu |
|---|---|
| `format`, `cle` | `skill-ticket.demo/1`, la clé de l'arbre |
| `kit` | `{ manifeste, empreinte }` du kit démo appliqué, l'empreinte de son patch |
| `campagne` | le chemin de `campagne.json`, ou du `rapport.json` d'un parcours d'un seul scénario |
| `scenarios[]` | dans l'ordre du parcours : `scenario` ; `jeu`, le verdict du test, `conforme`, `non-conforme` ou `bloque` ; `capture`, `{ chemin, sha256 }` de la capture nommée par le scénario, ou `null` ; `image`, l'image de l'objectif du recensement démo, ou `null` ; `description`, `{ texte, origine: "ia" }`, ou `null` ; `jugement`, `{ verdict: "conforme", par }` ou `{ verdict: "ecart", motif, par }`, ou `null` |

Les chemins partent de la racine du dépôt de tickets. La comparaison se contrôle au schéma fermé à chaque écriture : un champ inconnu ou absent, un jugement avant la description, la refusent.

## 6. Décrire, comparer, juger (D12.INV-2)

1. Pour chaque scénario qui a une capture et une image de l'objectif, l'agent regarde l'une et l'autre et décrit leurs écarts, en quelques phrases, sans juger : `decrire`. La description est marquée d'origine IA ; elle aide le jugement sans le remplacer, et ne sort pas de l'instance. Un scénario déjà jugé ne se décrit plus.
2. `comparer` écrit la page autonome, sans réseau ni ressource extérieure, chaque image incluse : capture, image de l'objectif, description, jugement ; en français, titrée, lisible au clavier.
3. Le développeur lit la page et juge chaque capture, conforme ou en écart, avec son motif : `juger`, avec son nom, qu'il lance lui-même ou que l'agent lance avec le verdict et le nom qu'il lui donne. Un jugement avant la description est refusé, code 1. Un scénario sans image de l'objectif ne se juge pas : il est conforme s'il est joué conforme.

La racine de l'arbre relève ensuite la comparaison au champ, une observation d'ordre 1 par scénario : un scénario joué non conforme ou bloqué, ou jugé en écart, est un écart, qui menace les critères qu'il prouve (generateur-skill-ticket, module `acceptable`). Le développeur déclare enfin le retour arrière du kit démo, son nettoyage.

## 7. Ce qui s'écrit

Dans le projet, sous `docs/demandes/<CLÉ>/kits/demo/` seulement : les textes et leurs traductions, `scenarios/`, les résultats, `scenarios/resultats/`, la comparaison et sa page. Rien d'autre du projet ne change ; le parcours, le recensement et le nettoyage du kit, écrits par l'arbre, ne sont pas touchés (D12.INV-2, D1.INV-2). Les profils restent dans le dossier du skill.

## 8. Contrôle de sortie

- Sans kit démo appliqué au champ, `preparer` et `jouer` refusent, code 2, sans rien écrire (D12.INV-1).
- `preparer` n'importe que les scénarios du parcours ; `jouer` refuse un scénario sans traduction ou sans son étape `capturer`, puis joue le parcours en campagne, dans son ordre, et écrit la comparaison, chaque scénario avec son jeu, sa capture et son image (D12.INV-2).
- Une description ne vient que d'une capture qui a son image, avant le jugement ; un jugement, qu'après la description, avec le nom du développeur ; la comparaison reste au schéma fermé (D12.INV-2).
- La page de la comparaison est autonome, ses images incluses, son texte échappé.
- Rien ne s'écrit hors de `kits/demo/` (D12.INV-2) ; hors du dépôt de tickets, chaque commande est refusée, code 2, sans rien écrire (D23.INV-1).
- Jouée contre l'application de démonstration, sur un arbre d'épreuve et son kit démo appliqué, la démo se vérifie de bout en bout (module `recette`, R44).

## 9. Source `scripts/demo.mjs`

La démo d'un arbre de skills de ticket : le kit démo appliqué, le parcours, l'import par `importer.mjs`, la campagne par `jouer.mjs`, la comparaison, sa description, sa page et son jugement.

<!-- fichier : scripts/demo.mjs -->
```javascript
#!/usr/bin/env node
// scenario-playwright 1.8.1 : la démo d'un arbre de skills de ticket (generateur-skill-ticket 1.9.1), jouée sur
// l'environnement de démonstration après l'application déclarée de son kit démo (D12).
//
// Usage, depuis la racine du dépôt de tickets, le projet de l'arbre, <dossier> étant docs/demandes/<CLÉ> :
//   node <dossier du skill>/scripts/demo.mjs preparer <dossier> --adresse <url> [--origines o1,o2] [--profil nom] [--remplacer]
//   node <dossier du skill>/scripts/demo.mjs jouer <dossier> [--sans-tete] [--ralenti ms] [--autoriser-mutations]
//   node <dossier du skill>/scripts/demo.mjs decrire <dossier> --scenario <id> --description "<texte>"
//   node <dossier du skill>/scripts/demo.mjs comparer <dossier>
//   node <dossier du skill>/scripts/demo.mjs juger <dossier> --scenario <id> (--conforme | --ecart "<motif>") --nom <nom>
// preparer et jouer refusent tant que le dernier kit démo de l'arbre, kits/demo-<nnn>.json, n'est pas appliqué au
// champ d'observation de l'arbre (D12.INV-1). preparer importe, sans IA, chaque scénario du parcours du fichier
// Gherkin de l'arbre, en un texte de départ par scénario (importer.mjs --etiquettes, D17), dans kits/demo/scenarios/ ;
// chaque texte se traduit et se ratifie comme tout scénario, avec une étape capturer nommée par lui, l'identifiant du
// scénario en minuscules. jouer les joue en campagne, dans l'ordre du parcours (D22), et écrit la comparaison,
// kits/demo/comparaison.json, au schéma fermé skill-ticket.demo/1 que définit le générateur. decrire y écrit la
// description des écarts entre une capture et son image de l'objectif, d'origine IA ; comparer écrit la page
// autonome kits/demo/comparaison.html ; juger, le verdict du développeur, seul à trancher, après la description
// (D12.INV-2). Rien ne s'écrit dans le projet hors de kits/demo/. Codes de sortie : 0 ; 1 un scénario joué en
// échec, ou une description ou un jugement refusé ; 2 un refus avant toute action, ou un usage incorrect. Hors du
// dépôt de tickets, chaque commande est refusée, code 2, sans rien écrire (D23.INV-1).
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { garderEcriture } from './ecriture.mjs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { main as importer } from './importer.mjs';
import { lireToml } from './toml.mjs';

export const FORMAT = 'skill-ticket.demo/1';
export const JEUX = { conforme: 'conforme', non_conforme: 'non-conforme', bloque: 'bloque' };
const ICI = dirname(fileURLToPath(import.meta.url));
const USAGE = 'Usage : node scripts/demo.mjs <preparer | jouer | decrire | comparer | juger> docs/demandes/<CLÉ> [options]';
const sha256 = (octets) => createHash('sha256').update(octets).digest('hex');
const posix = (chemin) => chemin.split('\\').join('/');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');

class Refus extends Error {}

/** L'arbre d'un dossier de demande : sa clé, le projet, le dossier de la démo et ses fichiers. */
export function arbreDe(dossier) {
  const d = resolve(dossier);
  const cle = basename(d);
  if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(cle)) throw new Refus(`${dossier} : le dossier d'une demande, docs/demandes/<CLÉ>`);
  const projet = resolve(d, '..', '..', '..');
  const demo = join(d, 'kits', 'demo');
  return {
    cle, dossier: d, projet, demo, scenarios: join(demo, 'scenarios'),
    comparaison: join(demo, 'comparaison.json'), page: join(demo, 'comparaison.html'),
    rel: (chemin) => posix(relative(projet, chemin)),
  };
}

/**
 * Le dernier kit démo de l'arbre et sa dernière étape au champ d'observation : appliqué, sinon refus (D12.INV-1).
 * Rend { manifeste, empreinte }.
 */
export function kitApplique(a) {
  const kits = join(a.dossier, 'kits');
  const manifestes = existsSync(kits) ? readdirSync(kits).filter((f) => /^demo-\d{3}\.json$/.test(f)).sort() : [];
  if (!manifestes.length) throw new Refus('aucun kit démo remis : kits/demo-<nnn>.json absent ; la démo ne se joue qu\'après l\'application déclarée du kit démo');
  const manifeste = a.rel(join(kits, manifestes.at(-1)));
  const champ = join(a.dossier, 'champ.jsonl');
  const lignes = existsSync(champ) ? lire(champ).split('\n').filter(Boolean) : [];
  let etapes;
  try {
    etapes = lignes.map((l) => JSON.parse(l)).filter((e) => e.type === 'kit' && e.environnement === 'demo' && e.manifeste === manifeste);
  } catch {
    throw new Refus(`${a.rel(champ)} illisible : « champ.mjs verifier » en dit plus`);
  }
  const derniere = etapes.at(-1);
  if (derniere?.etape !== 'appliqué') throw new Refus(`kit démo non appliqué : la démo ne se joue qu'après son application déclarée (${manifeste}, ${derniere ? `dernière étape : ${derniere.etape}` : 'aucune étape au champ'})`);
  return { manifeste, empreinte: derniere.empreinte };
}

/** Le recensement démo de l'arbre : les scénarios du parcours, dans l'ordre du parcours, et leur image de l'objectif. */
export function parcoursDe(a) {
  const chemin = join(a.dossier, 'kits', 'demo.json');
  if (!existsSync(chemin)) throw new Refus(`recensement démo absent : ${a.rel(chemin)}`);
  let r;
  try {
    r = JSON.parse(lire(chemin));
  } catch (e) {
    throw new Refus(`recensement démo illisible : ${e.message}`);
  }
  const ids = Array.isArray(r.scenarios) ? r.scenarios.filter((s) => typeof s === 'string') : [];
  if (!ids.length) throw new Refus('recensement démo : aucun scénario au parcours');
  const parcours = typeof r.parcours === 'string' && existsSync(join(a.projet, r.parcours)) ? lire(join(a.projet, r.parcours)) : '';
  const rang = (id) => (parcours.includes(id) ? parcours.indexOf(id) : Number.MAX_SAFE_INTEGER);
  const ordre = [...ids].sort((x, y) => rang(x) - rang(y) || ids.indexOf(x) - ids.indexOf(y));
  const images = new Map((Array.isArray(r.captures) ? r.captures : []).map((c) => [c?.scenario, c?.image_objectif ?? null]));
  return ordre.map((id) => ({ id, nom: id.toLowerCase(), image: images.get(id) ?? null }));
}

/** Écarts d'une comparaison au schéma fermé skill-ticket.demo/1. */
export function ecartsDeLaComparaison(c, a) {
  const e = [];
  const ferme = (o, champs, nom) => {
    if (o === null || typeof o !== 'object' || Array.isArray(o)) return e.push(`${nom} : objet attendu`) && false;
    for (const k of Object.keys(o)) if (!champs.includes(k)) e.push(`${nom} : champ inconnu ${k}`);
    for (const k of champs) if (!(k in o)) e.push(`${nom} : champ absent ${k}`);
    return true;
  };
  const texte = (v) => typeof v === 'string' && v.trim() !== '';
  if (!ferme(c, ['format', 'cle', 'kit', 'campagne', 'scenarios'], 'comparaison')) return e;
  if (c.format !== FORMAT || c.cle !== a.cle) e.push(`comparaison : ${FORMAT}, clé ${a.cle} attendus`);
  if (ferme(c.kit, ['manifeste', 'empreinte'], 'kit') && (!texte(c.kit.manifeste) || !/^[0-9a-f]{64}$/.test(c.kit.empreinte ?? ''))) e.push('kit : manifeste et empreinte de son patch');
  if (!texte(c.campagne)) e.push('campagne : le rapport de la campagne jouée');
  for (const s of Array.isArray(c.scenarios) ? c.scenarios : []) {
    if (!ferme(s, ['scenario', 'jeu', 'capture', 'image', 'description', 'jugement'], `scénario ${s?.scenario}`)) continue;
    if (!Object.values(JEUX).includes(s.jeu)) e.push(`${s.scenario} : jeu ${s.jeu}`);
    if (s.capture !== null) ferme(s.capture, ['chemin', 'sha256'], `${s.scenario}, capture`);
    if (s.description !== null && ferme(s.description, ['texte', 'origine'], `${s.scenario}, description`) && (!texte(s.description.texte) || s.description.origine !== 'ia')) e.push(`${s.scenario} : description { texte, origine: ia }`);
    if (s.jugement !== null) {
      ferme(s.jugement, s.jugement?.verdict === 'ecart' ? ['verdict', 'motif', 'par'] : ['verdict', 'par'], `${s.scenario}, jugement`);
      if (s.description === null) e.push(`${s.scenario} : jugé avant la description des écarts`);
    }
  }
  return e;
}

function lireComparaison(a) {
  if (!existsSync(a.comparaison)) throw new Refus(`comparaison absente : ${a.rel(a.comparaison)} ; « demo.mjs jouer » l'écrit`);
  return JSON.parse(lire(a.comparaison));
}

function ecrireComparaison(a, c) {
  const ecarts = ecartsDeLaComparaison(c, a);
  if (ecarts.length) throw new Error(`comparaison hors schéma, non écrite : ${ecarts.join(' ; ')}`);
  mkdirSync(a.demo, { recursive: true });
  writeFileSync(a.comparaison, `${JSON.stringify(c, null, 2)}\n`);
}

// ---- preparer ----

/** Importe le parcours du fichier Gherkin de l'arbre, un texte de départ par scénario (D17), dans kits/demo/scenarios/. */
export async function preparer(dossier, o) {
  const a = arbreDe(dossier);
  kitApplique(a);
  const parcours = parcoursDe(a);
  const feature = join(a.dossier, `${a.cle}.feature`);
  if (!existsSync(feature)) throw new Refus(`fichier Gherkin de l'arbre absent : ${a.rel(feature)}`);
  if (!o.adresse) throw new Refus('--adresse : l\'adresse de l\'environnement de démonstration, que donne le développeur');
  console.log(`Démo de ${a.cle} : ${parcours.length} scénario${parcours.length > 1 ? 's' : ''} au parcours, ${parcours.map((s) => s.id).join(', ')}`);
  const args = [feature, '--adresse', o.adresse, '--dossier', a.scenarios, '--etiquettes', parcours.map((s) => s.id).join(',')];
  if (o.origines) args.push('--origines', o.origines);
  if (o.profil) args.push('--profil', o.profil);
  if (o.remplacer) args.push('--remplacer');
  const code = await importer(args);
  if (code === 0) console.log(`Ensuite : traduire chaque texte, avec à sa dernière ligne une étape capturer nommée par le scénario (${parcours.map((s) => s.nom).join(', ')}), puis la faire ratifier ; puis « demo.mjs jouer ».`);
  return code;
}

// ---- jouer ----

/** Joue jouer.mjs, sa sortie transmise au fil de l'eau ; rend { code, sortie }. */
function lancerJouer(args) {
  return new Promise((ok) => {
    const enfant = spawn(process.execPath, [join(ICI, 'jouer.mjs'), ...args], { stdio: ['inherit', 'pipe', 'inherit'] });
    let sortie = '';
    enfant.stdout.setEncoding('utf8').on('data', (d) => {
      sortie += d;
      process.stdout.write(d);
    });
    enfant.on('close', (code) => ok({ code, sortie }));
  });
}

/** Joue le parcours en campagne, dans son ordre, puis écrit la comparaison. */
export async function jouer(dossier, o) {
  const a = arbreDe(dossier);
  const kit = kitApplique(a);
  const parcours = parcoursDe(a);
  const fichiers = [];
  for (const s of parcours) {
    const toml = join(a.scenarios, `${s.id}.toml`);
    if (!existsSync(toml)) throw new Refus(`${s.id} : traduction absente, ${a.rel(toml)} ; « demo.mjs preparer », puis la traduction et sa ratification`);
    let objet;
    try {
      objet = lireToml(lire(toml), basename(toml));
    } catch (e) {
      throw new Refus(`${s.id} : ${e.message}`);
    }
    const etapes = Array.isArray(objet.etapes) ? objet.etapes : [];
    if (!etapes.some((e) => e.action === 'capturer' && e.nom === s.nom)) throw new Refus(`${s.id} : aucune étape capturer nommée ${s.nom} ; la démo capture chaque scénario du parcours (D12.INV-2)`);
    fichiers.push(toml);
  }
  const args = [...fichiers];
  if (o.sansTete) args.push('--sans-tete');
  if (o.ralenti) args.push('--ralenti', o.ralenti);
  if (o.autoriserMutations) args.push('--autoriser-mutations');
  const r = await lancerJouer(args);
  if (r.code === 2) return 2;
  // Une campagne, ou un seul scénario joué comme une exécution ordinaire.
  const campagne = /^Rapport de campagne : (.+)campagne\.md$/m.exec(r.sortie)?.[1]?.trim();
  const seul = /^Rapport : (.+)rapport\.md$/m.exec(r.sortie)?.[1]?.trim();
  const tests = [];
  let rapportCampagne;
  if (campagne) {
    const c = JSON.parse(lire(join(campagne, 'campagne.json')));
    rapportCampagne = join(campagne, 'campagne.json');
    for (const t of c.tests) tests.push({ fichier: t.fichier, dossier: join(campagne, t.dossier), verdict: t.verdict });
  } else if (seul) {
    const rapport = JSON.parse(lire(join(seul, 'rapport.json')));
    rapportCampagne = join(seul, 'rapport.json');
    tests.push({ fichier: rapport.fichier, dossier: seul, verdict: rapport.verdict });
  } else throw new Error('rapport de la campagne introuvable dans la sortie de jouer.mjs');
  const scenarios = parcours.map((s) => {
    const t = tests.find((x) => x.fichier === `${s.id}.toml`);
    let capture = null;
    if (t && existsSync(join(t.dossier, 'rapport.json'))) {
      const rapport = JSON.parse(lire(join(t.dossier, 'rapport.json')));
      const etape = rapport.jeux.flatMap((j) => j.etapes).find((e) => e.action === 'capturer' && typeof e.capture === 'string' && e.capture.endsWith(`-${s.nom}.png`));
      if (etape && existsSync(join(t.dossier, etape.capture))) capture = { chemin: a.rel(join(t.dossier, etape.capture)), sha256: sha256(readFileSync(join(t.dossier, etape.capture))) };
    }
    return { scenario: s.id, jeu: JEUX[t?.verdict] ?? 'bloque', capture, image: s.image, description: null, jugement: null };
  });
  ecrireComparaison(a, { format: FORMAT, cle: a.cle, kit, campagne: a.rel(rapportCampagne), scenarios });
  const aJuger = scenarios.filter((s) => s.image !== null && s.capture !== null).map((s) => s.scenario);
  console.log(`Comparaison : ${a.rel(a.comparaison)}, ${scenarios.length} scénario${scenarios.length > 1 ? 's' : ''}${aJuger.length ? ` ; à décrire puis à juger, chacun contre son image de l'objectif : ${aJuger.join(', ')}` : ' ; aucune image de l\'objectif à comparer'}`);
  return r.code;
}

// ---- decrire, comparer, juger ----

function scenarioDe(c, id) {
  const s = c.scenarios.find((x) => x.scenario === id);
  if (!s) throw new Refus(`${id} : pas au parcours de la démo (${c.scenarios.map((x) => x.scenario).join(', ')})`);
  return s;
}

/** La description des écarts entre une capture et son image de l'objectif, par l'IA, avant le jugement. */
export function decrire(dossier, { scenario, description }) {
  const a = arbreDe(dossier);
  if (!scenario || typeof description !== 'string' || !description.trim()) throw new Refus('--scenario <id> et --description "<texte>" attendus');
  const c = lireComparaison(a);
  const s = scenarioDe(c, scenario);
  if (s.image === null || s.capture === null) return refusDe(`${scenario} : ${s.image === null ? 'aucune image de l\'objectif' : 'aucune capture'}, rien à comparer ; il se juge par son jeu`);
  if (s.jugement !== null) return refusDe(`${scenario} : déjà jugé par ${s.jugement.par} ; la description précède le jugement`);
  s.description = { texte: description.trim(), origine: 'ia' };
  ecrireComparaison(a, c);
  console.log(`${scenario} : description écrite, d'origine IA ; au développeur de juger, « demo.mjs juger »`);
  return 0;
}

const echapper = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LIBELLES = { conforme: 'joué conforme', 'non-conforme': 'joué non conforme', bloque: 'bloqué' };

/** La page autonome de la comparaison : chaque capture à côté de son image, la description, le jugement. */
export function comparer(dossier) {
  const a = arbreDe(dossier);
  const c = lireComparaison(a);
  const image = (rel, alt) => {
    const chemin = rel ? join(a.projet, rel) : null;
    if (!chemin || !existsSync(chemin)) return `<p>${rel ? `${echapper(alt)} : fichier absent` : `${echapper(alt)} : aucune`}</p>`;
    return `<img src="data:image/png;base64,${readFileSync(chemin).toString('base64')}" alt="${echapper(alt)}">`;
  };
  const sections = c.scenarios.map((s) => [
    `<section aria-labelledby="${echapper(s.scenario)}">`,
    `<h2 id="${echapper(s.scenario)}">${echapper(s.scenario)} : ${LIBELLES[s.jeu]}</h2>`,
    '<div class="paire">',
    `<figure>${image(s.capture?.chemin, `Capture de ${s.scenario} sur la démo`)}<figcaption>Capture sur la démo</figcaption></figure>`,
    `<figure>${image(s.image, `Image de l'objectif de ${s.scenario}`)}<figcaption>Image de l'objectif</figcaption></figure>`,
    '</div>',
    `<p><strong>Écarts décrits par l'IA :</strong> ${s.description ? echapper(s.description.texte) : s.image === null ? 'sans objet, aucune image à comparer' : 'à décrire'}</p>`,
    `<p><strong>Jugement du développeur :</strong> ${s.jugement ? `${s.jugement.verdict === 'conforme' ? 'conforme' : `écart, ${echapper(s.jugement.motif)}`}, par ${echapper(s.jugement.par)}` : s.image === null ? 'sans objet, jugé par son jeu' : 'à rendre'}</p>`,
    '</section>',
  ].join('\n'));
  const page = [
    '<!doctype html>',
    `<html lang="fr"><head><meta charset="utf-8"><title>Démo de ${echapper(a.cle)} : comparaison</title>`,
    '<style>body{font-family:system-ui,sans-serif;margin:2rem;color:#1a1a1a;background:#fff}.paire{display:flex;gap:1rem;flex-wrap:wrap}figure{margin:0;max-width:48%}img{max-width:100%;border:1px solid #767676}@media (prefers-color-scheme:dark){body{color:#f0f0f0;background:#121212}}</style>',
    '</head><body><main>',
    `<h1>Démo de ${echapper(a.cle)} : chaque capture et son image de l'objectif</h1>`,
    `<p>Kit démo appliqué : ${echapper(c.kit.manifeste)}. Campagne : ${echapper(c.campagne)}. La description des écarts vient de l'IA ; le développeur seul juge.</p>`,
    ...sections,
    '</main></body></html>',
    '',
  ].join('\n');
  writeFileSync(a.page, page);
  console.log(`Page de la comparaison : ${a.rel(a.page)}`);
  return 0;
}

/** Le verdict du développeur sur une capture qui a son image, après la description de ses écarts (D12.INV-2). */
export function juger(dossier, { scenario, verdict, motif, nom }) {
  const a = arbreDe(dossier);
  if (!scenario || !['conforme', 'ecart'].includes(verdict) || typeof nom !== 'string' || !nom.trim() || (verdict === 'ecart' && (typeof motif !== 'string' || !motif.trim()))) {
    throw new Refus('--scenario <id>, --conforme ou --ecart "<motif>", et --nom <nom> attendus');
  }
  const c = lireComparaison(a);
  const s = scenarioDe(c, scenario);
  if (s.image === null || s.capture === null) return refusDe(`${scenario} : ${s.image === null ? 'aucune image de l\'objectif' : 'aucune capture'}, rien à comparer ; il se juge par son jeu`);
  if (s.description === null) return refusDe(`${scenario} : jugé avant la description des écarts ; « demo.mjs decrire » d'abord`);
  s.jugement = verdict === 'ecart' ? { verdict, motif: motif.trim(), par: nom.trim() } : { verdict, par: nom.trim() };
  ecrireComparaison(a, c);
  console.log(`${scenario} : ${verdict === 'ecart' ? `écart, ${motif.trim()}` : 'conforme'}, jugé par ${nom.trim()} ; la racine relèvera la comparaison au champ`);
  return 0;
}

function refusDe(message) {
  console.error(`REFUS ${message}`);
  return 1;
}

// ---- ligne de commande ----

/** Lit la ligne de commande ; rend { commande, dossier, options } ou { erreur }. */
export function lireArguments(args) {
  const [commande, dossier, ...reste] = args;
  if (!['preparer', 'jouer', 'decrire', 'comparer', 'juger'].includes(commande) || !dossier || dossier.startsWith('-')) return { erreur: USAGE };
  const o = {};
  const valeurs = { '--adresse': 'adresse', '--origines': 'origines', '--profil': 'profil', '--ralenti': 'ralenti', '--scenario': 'scenario', '--description': 'description', '--ecart': 'motif', '--nom': 'nom' };
  const drapeaux = { '--sans-tete': 'sansTete', '--autoriser-mutations': 'autoriserMutations', '--remplacer': 'remplacer' };
  for (let i = 0; i < reste.length; i++) {
    const x = reste[i];
    if (x === '--conforme') o.verdict = 'conforme';
    else if (Object.hasOwn(drapeaux, x)) o[drapeaux[x]] = true;
    else if (Object.hasOwn(valeurs, x)) {
      if (i + 1 >= reste.length) return { erreur: `${x} attend une valeur` };
      o[valeurs[x]] = reste[++i];
      if (x === '--ecart') o.verdict = 'ecart';
    } else return { erreur: `option inconnue : ${x}` };
  }
  return { commande, dossier, options: o };
}

export async function main(args) {
  const lu = lireArguments(args);
  if (lu.erreur) {
    console.error(`ERREUR ${lu.erreur}`);
    return 2;
  }
  const { commande, dossier, options: o } = lu;
  // Le dépôt de tickets d'abord : hors de lui, rien ne s'écrit (D23.INV-1).
  const garde = garderEcriture(dossier);
  if (garde.ecarts.length) { for (const e of garde.ecarts) console.error(`ERREUR ${e}`); return 2; }
  try {
    if (commande === 'preparer') return await preparer(dossier, o);
    if (commande === 'jouer') return await jouer(dossier, o);
    if (commande === 'decrire') return decrire(dossier, o);
    if (commande === 'comparer') return comparer(dossier);
    return juger(dossier, o);
  } catch (e) {
    if (!(e instanceof Refus)) throw e;
    console.error(`ERREUR ${e.message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(`ERREUR interne : ${e.stack ?? e}`); process.exitCode = 2; });
}
```
