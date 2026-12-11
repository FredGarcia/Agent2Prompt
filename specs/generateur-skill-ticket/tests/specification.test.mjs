// Recette de la spécification generateur-skill-ticket : chaque invariant défini par le point d'entrée a,
// dans le module de sa dimension, sa ligne de recette et au moins un test qui le prouve, cité sous son
// titre et présent dans la recette ; les outils que cite la consigne existent ; les skills référencés par
// le manifeste sont ceux, à la version, dont les sources épinglées par le générateur héritent. La
// structure de la spécification (modules, registre, invariants cités, transmission) est vérifiée, avec
// toutes les autres, par tools/verifier.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembler } from '../../../tools/bundle.mjs';
import { lireTexte } from '../outils/referentiel.mjs';
import { BOITE, chargerSources, extraireSection, resoudre } from '../outils/sources.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const MANIFESTE = JSON.parse(readFileSync(join(SPEC, 'manifest.json'), 'utf8'));
const ENTREE = lireTexte(join(SPEC, 'SKILL.md'));
const DEFINITIONS = [...ENTREE.matchAll(/^- \*\*(D\d+)\.INV-(\d+)\*\* : /gm)].map((m) => ({ id: `${m[1]}.INV-${m[2]}`, dimension: m[1] }));
const texteDe = (module) => lireTexte(join(SPEC, ...module.path.split('/')));
const sourceDe = (fichier) => readFileSync(join(SPEC, ...fichier.split('/')), 'utf8').replace(/\\'/g, '\'');

/**
 * Lignes de recette d'un module : invariant → titres cités, chacun avec son fichier de test. Par défaut, les
 * invariants `Dn` de la spécification ; avec `motif`, ceux d'un socle, cités sous le nom du socle.
 */
function recette(texte, motif = /^\| (D\d+\.INV-\d+) \| (.+) \|$/gm) {
  const lignes = new Map();
  for (const [, id, preuves] of texte.matchAll(motif)) {
    let fichier = null;
    const titres = [];
    for (const m of preuves.matchAll(/`(tests\/[a-z-]+\.test\.mjs)`|« ([^»]+?) »/g)) {
      if (m[1]) fichier = m[1];
      else titres.push({ fichier, titre: m[2] });
    }
    lignes.set(id, titres);
  }
  return lignes;
}

test('spécification : version du point d\'entrée, de son titre et du manifeste ; douze dimensions actives, un module chacune', () => {
  assert.equal(MANIFESTE.name, 'generateur-skill-ticket');
  assert.match(ENTREE, new RegExp(`^version: ${MANIFESTE.version.replace(/\./g, '\\.')}$`, 'm'));
  assert.match(ENTREE, new RegExp(`^# Générateur de skills de ticket C7E, version ${MANIFESTE.version.replace(/\./g, '\\.')}$`, 'm'));
  assert.deepStrictEqual(MANIFESTE.modules.map((m) => m.dimensions.join()), ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12']);
  assert.deepStrictEqual(MANIFESTE.modules.filter((m) => m.status !== 'active').map((m) => `${m.id}:${m.status}`), []);
  assert.equal(DEFINITIONS.length, 44);
});

test('1.3.0 : l\'export ne passe pas par les skills de ticket : ni l\'outil, ni le module, ni le socle n\'y entrent', () => {
  const observation = MANIFESTE.modules.find((m) => m.id === 'observation');
  assert.match(texteDe(observation), /^status: active$/m);
  assert.deepStrictEqual(DEFINITIONS.filter((d) => d.dimension === 'D9').map((d) => d.id), ['D9.INV-1', 'D9.INV-2', 'D9.INV-3']);
  for (const nom of readdirSync(join(SPEC, 'outils')).filter((n) => n !== 'observation.mjs')) {
    assert.doesNotMatch(sourceDe(`outils/${nom}`), /socle-observation|enveloppe\/1|observation\.mjs/, `outils/${nom} : seul observation.mjs exporte`);
  }
  assert.ok(!BOITE.some((f) => /observation/.test(`${f.path} ${f.outil ?? ''}`)), 'la boîte à outils du skill racine ne porte pas l\'export');
  for (const cle of ['ABCDE-3620', 'ABCDE-3512']) {
    const dossier = join(SPEC, 'exemples', `${cle}-skills`, 'transmissions');
    const transmissions = readdirSync(dossier).filter((nom) => nom.endsWith('.md'));
    assert.ok(transmissions.length > 0, `${cle} : transmissions d'exemple`);
    // Depuis 1.8.0, les copies du noyau commun et du socle de l'acceptable, que porte le skill racine, nomment
    // l'export de l'orchestrateur et le socle d'observation : elles seules.
    for (const nom of transmissions) {
      const blocs = [...readFileSync(join(dossier, nom), 'utf8').replace(/\r\n/g, '\n').matchAll(/<<<FICHIER ([^>]+)>>>\n([\s\S]*?)\n<<<FIN \1>>>/g)];
      assert.ok(blocs.length > 0, `${cle}, ${nom} : des fichiers`);
      for (const [, chemin, contenu] of blocs) {
        assert.doesNotMatch(chemin, /modules\/observation\/|socle-observation\/|outils\/observation\.mjs/, `${cle}, ${nom} : ni le module, ni le socle, ni l'outil`);
        if (!['socle-acceptable/SKILL.md', 'outils/noyau.mjs'].includes(chemin)) assert.doesNotMatch(contenu, /modules\/observation\/|socle-observation|observation\.mjs/, `${cle}, ${nom}, ${chemin} : ni le module, ni le socle, ni l'outil`);
      }
    }
  }
  // La transmission du générateur, elle, porte le module et le socle, à la version épinglée.
  const { fichiers } = assembler(SPEC);
  const partage = MANIFESTE.shared.find((s) => s.from === 'specs/socle-observation/SKILL.md');
  assert.deepStrictEqual(fichiers.filter((f) => /observation/.test(f.rel)).map((f) => f.rel), [partage.path, observation.path]);
  assert.equal(fichiers.find((f) => f.rel === partage.path).contenu.replace(/\n$/, ''), resoudre(partage).replace(/\r\n/g, '\n').replace(/\n$/, ''));
});

test('1.8.0 : D10 active : le socle de l\'acceptable inclus, à la version qu\'inclut l\'orchestrateur ; la garde, le noyau commun et le socle dans la boîte du skill racine seul ; les outils de l\'arbre importent le noyau voisin, ou celui de l\'orchestrateur dans le dépôt', () => {
  const acceptable = MANIFESTE.modules.find((m) => m.id === 'acceptable');
  assert.match(texteDe(acceptable), /^status: active$/m);
  assert.deepStrictEqual(DEFINITIONS.filter((d) => d.dimension === 'D10').map((d) => d.id), ['D10.INV-1', 'D10.INV-2', 'D10.INV-3', 'D10.INV-4']);
  const orchestrateur = JSON.parse(readFileSync(join(SPEC, '..', 'orchestrateur-c7e', 'manifest.json'), 'utf8'));
  const inclus = (m) => m.shared.find((s) => s.from === 'specs/socle-acceptable/SKILL.md');
  assert.deepStrictEqual(inclus(MANIFESTE), inclus(orchestrateur), 'le socle de l\'acceptable inclus, à la version qu\'inclut l\'orchestrateur');
  assert.deepStrictEqual(BOITE.filter((f) => /acceptable|noyau/.test(f.path)).map((f) => [f.path, f.depuis]), [['outils/acceptable.mjs', '1.8.0'], ['outils/noyau.mjs', '1.8.0'], ['socle-acceptable/SKILL.md', '1.8.0']]);
  const NOYAU = /await import\(existsSync\(join\(ICI, 'noyau\.mjs'\)\) \? '\.\/noyau\.mjs' : '\.\.\/\.\.\/orchestrateur-c7e\/outils\/noyau\.mjs'\)/;
  for (const nom of ['acceptable.mjs', 'champ.mjs', 'verifier-kits.mjs']) assert.match(sourceDe(`outils/${nom}`), NOYAU, `outils/${nom} : le noyau voisin, sinon celui de l'orchestrateur`);
  const racine = ['modules/acceptable/SKILL.md', 'modules/garde/SKILL.md', 'outils/acceptable.mjs', 'outils/noyau.mjs', 'socle-acceptable/SKILL.md'];
  for (const cle of ['ABCDE-3620', 'ABCDE-3512']) {
    const dossier = join(SPEC, 'exemples', `${cle}-skills`, 'transmissions');
    for (const nom of readdirSync(dossier).filter((x) => x.endsWith('.md'))) {
      const chemins = [...readFileSync(join(dossier, nom), 'utf8').replace(/\r\n/g, '\n').matchAll(/<<<FICHIER ([^>]+)>>>/g)].map((m) => m[1]);
      const estRacine = nom === `ticket-${cle.toLowerCase()}-1.0.0.md`;
      for (const c of racine) assert.equal(chemins.includes(c), estRacine, `${cle}, ${nom} : ${c} ${estRacine ? 'sur le skill racine' : 'sur le seul skill racine'}`);
    }
  }
});

test('1.9.0 : D12 active : la garde du dépôt de tickets de l\'orchestrateur, outils/depots.mjs, dans la boîte du skill racine seul, copie identique ; les outils de l\'arbre qui écrivent l\'importent, voisine, ou celle de l\'orchestrateur dans le dépôt', () => {
  const depot = MANIFESTE.modules.find((m) => m.id === 'depot-tickets');
  assert.match(texteDe(depot), /^status: active$/m);
  assert.deepStrictEqual(DEFINITIONS.filter((d) => d.dimension === 'D12').map((d) => d.id), ['D12.INV-1', 'D12.INV-2', 'D12.INV-3', 'D12.INV-4']);
  assert.deepStrictEqual(BOITE.filter((f) => /depots/.test(f.path)), [{ path: 'outils/depots.mjs', fichier: 'specs/orchestrateur-c7e/outils/depots.mjs', depuis: '1.9.0' }]);
  const DEPOTS = /await import\(existsSync\(join\(ICI, 'depots\.mjs'\)\) \? '\.\/depots\.mjs' : '\.\.\/\.\.\/orchestrateur-c7e\/outils\/depots\.mjs'\)/;
  for (const nom of ['champ.mjs', 'verifier-kits.mjs']) assert.match(sourceDe(`outils/${nom}`), DEPOTS, `outils/${nom} : la garde voisine, sinon celle de l'orchestrateur`);
  // Les autres outils de l'arbre qui écrivent la prennent de champ.mjs, sans l'écrire une seconde fois.
  for (const nom of ['acceptable.mjs', 'apprentissage.mjs', 'vue.mjs']) {
    assert.match(sourceDe(`outils/${nom}`), /from '\.\/champ\.mjs'/, `outils/${nom} : la garde par champ.mjs`);
    assert.doesNotMatch(sourceDe(`outils/${nom}`), /function verifierDepotDeTickets|execFileSync\('git', \['remote'/, `outils/${nom} : aucune seconde garde`);
  }
  const source = readFileSync(join(SPEC, '..', 'orchestrateur-c7e', 'outils', 'depots.mjs'), 'utf8').replace(/\r\n/g, '\n');
  for (const cle of ['ABCDE-3620', 'ABCDE-3512']) {
    const dossier = join(SPEC, 'exemples', `${cle}-skills`, 'transmissions');
    for (const nom of readdirSync(dossier).filter((x) => x.endsWith('.md'))) {
      const blocs = new Map([...readFileSync(join(dossier, nom), 'utf8').replace(/\r\n/g, '\n').matchAll(/<<<FICHIER ([^>]+)>>>\n([\s\S]*?)\n<<<FIN \1>>>/g)].map((m) => [m[1], m[2]]));
      const estRacine = nom === `ticket-${cle.toLowerCase()}-1.0.0.md`;
      assert.equal(blocs.has('outils/depots.mjs'), estRacine, `${cle}, ${nom} : outils/depots.mjs ${estRacine ? 'sur le skill racine' : 'sur le seul skill racine'}`);
      if (estRacine) assert.equal(blocs.get('outils/depots.mjs'), source.replace(/\n$/, ''), `${cle} : copie identique`);
    }
  }
});

test('spécification : chaque invariant du socle d\'observation épinglé a sa ligne de recette dans le module observation, et chaque test cité existe sous ce titre', () => {
  const partage = MANIFESTE.shared.find((s) => s.from === 'specs/socle-observation/SKILL.md');
  const socle = resoudre(partage);
  const attendus = [...socle.matchAll(/^- \*\*(SO\d+\.INV-\d+)\*\* : /gm)].map((m) => m[1]);
  assert.equal(attendus.length, 7, 'les sept invariants du socle');
  const lignes = recette(texteDe(MANIFESTE.modules.find((m) => m.id === 'observation')), /^\| socle-observation:(SO\d+\.INV-\d+) \| (.+) \|$/gm);
  assert.deepStrictEqual([...lignes.keys()], attendus, 'une ligne de recette par invariant du socle, dans l\'ordre');
  for (const [id, titres] of lignes) {
    assert.ok(titres.length > 0, `${id} : aucun test cité`);
    for (const { fichier, titre } of titres) {
      assert.ok(fichier, `${id} : titre cité sans son fichier, « ${titre} »`);
      assert.ok(sourceDe(fichier).includes(titre), `${id} : ${fichier} n'a aucun test intitulé « ${titre} »`);
    }
  }
});

test('spécification : chaque invariant a sa ligne de recette dans le module de sa dimension, et chaque test cité existe sous ce titre', () => {
  let cites = 0;
  for (const module of MANIFESTE.modules) {
    const lignes = recette(texteDe(module));
    const attendus = DEFINITIONS.filter((d) => module.dimensions.includes(d.dimension)).map((d) => d.id);
    assert.deepStrictEqual([...lignes.keys()], attendus, `module ${module.id} : une ligne de recette par invariant de sa dimension, dans l'ordre`);
    for (const [id, titres] of lignes) {
      assert.ok(titres.length > 0, `${id} : aucun test cité`);
      for (const { fichier, titre } of titres) {
        assert.ok(fichier, `${id} : titre cité sans son fichier, « ${titre} »`);
        assert.ok(sourceDe(fichier).includes(titre), `${id} : ${fichier} n'a aucun test intitulé « ${titre} »`);
        cites++;
      }
    }
  }
  assert.ok(cites >= 3 * DEFINITIONS.length, `${cites} titres cités pour ${DEFINITIONS.length} invariants`);
});

test('spécification : les outils que citent la consigne et les modules existent dans le dépôt', () => {
  const textes = [ENTREE, ...MANIFESTE.modules.map(texteDe), lireTexte(join(SPEC, 'ENTETE-TRANSMISSION.md'))].join('\n');
  const outils = new Set([...textes.matchAll(/<dépôt>\/specs\/generateur-skill-ticket\/outils\/([a-z-]+\.mjs)/g)].map((m) => m[1]));
  for (const [, nom] of ENTREE.matchAll(/^\| `([a-z-]+\.mjs)`/gm)) outils.add(nom);
  assert.ok(outils.size >= 5, [...outils].join(', '));
  for (const nom of outils) assert.ok(existsSync(join(SPEC, 'outils', nom)), `outils/${nom}`);
  for (const [, chemin] of textes.matchAll(/`((?:exemples|tests)\/[^`\s]+)`/g)) assert.ok(existsSync(join(SPEC, ...chemin.split('/'))), chemin);
});

test('1.1.1 : les protocoles sur le poste portent sur le ticket en cours, sans arbre d\'exemple ni taille recopiée', () => {
  const module = (id) => texteDe(MANIFESTE.modules.find((m) => m.id === id));
  const protocoles = { installation: extraireSection(module('installation'), '4'), mesure: extraireSection(module('mesure'), '3') };
  for (const [id, texte] of Object.entries(protocoles)) {
    assert.match(texte, /ticket (réel|en cours)/, `${id} : sur le ticket réel`);
    assert.doesNotMatch(texte, /exemples\/|ABCDE-|abcde-/, `${id} : aucun arbre d'exemple`);
    assert.doesNotMatch(texte, /--caracteres \d/, `${id} : la taille se lit dans le rapport de l'arbre`);
    assert.match(texte, /relevé du ticket/, `${id} : un écart se note dans le relevé`);
  }
});

test('spécification : les skills référencés sont ceux dont héritent les skills de ticket, aux versions qu\'épinglent leurs sources', () => {
  const S = chargerSources();
  // Le socle d'observation, qu'applique la dimension D9, à la version qu'épingle l'orchestrateur (1.2.0), et que le
  // générateur inclut dans sa transmission à la même version (1.3.0).
  const orchestrateur = JSON.parse(readFileSync(join(SPEC, '..', 'orchestrateur-c7e', 'manifest.json'), 'utf8'));
  const socleObservation = orchestrateur.references.find((r) => r.name === 'socle-observation');
  assert.ok(socleObservation, 'l\'orchestrateur référence le socle d\'observation');
  // Le socle de l'acceptable, qu'applique la dimension D10, à la version que référence et qu'inclut l'orchestrateur (1.8.0).
  const socleAcceptable = orchestrateur.references.find((r) => r.name === 'socle-acceptable');
  assert.ok(socleAcceptable, 'l\'orchestrateur référence le socle de l\'acceptable');
  assert.deepStrictEqual(MANIFESTE.shared, [
    { path: 'socle-observation/SKILL.md', from: 'specs/socle-observation/SKILL.md', version: socleObservation.version },
    { path: 'socle-acceptable/SKILL.md', from: 'specs/socle-acceptable/SKILL.md', version: socleAcceptable.version },
  ]);
  const attendu = {
    'orchestrateur-c7e': S.orchestrateur.version,
    'socle-back-front': S.socle.version,
    'socle-observation': socleObservation.version,
    'socle-acceptable': socleAcceptable.version,
    ...S.boite.versions,
  };
  assert.deepStrictEqual(Object.fromEntries(MANIFESTE.references.map((r) => [r.name, r.version])), Object.fromEntries(Object.keys(attendu).sort().map((k) => [k, attendu[k]])));
  assert.deepStrictEqual(S.generateur, { nom: MANIFESTE.name, version: MANIFESTE.version });
});
