// Recette du lot 2 : la fabrique et le Monteur produisent un skill par nœud de l'arbre d'essai, chacun
// avec sa transmission tirée par tools/bundle.mjs (critère P2), reprenant tout ce dont il hérite (P3) ;
// un invariant omis ou altéré est rejeté (P1). Au lot 4, le skill racine porte en plus la boîte à outils
// de l'arbre : documents, kits, sous-agents de rôle, références et scripts, à leur version épinglée ; au
// lot 5, le champ d'observation et ses observateurs d'ordre 2 et 3. En 1.0.1, le script des invariants,
// l'extrait de dépôt du module champ, et des agents de couche qui portent leur part de la consigne. En
// 1.1.0, le plan des commits dans les consignes et le rattachement, et l'apprentissage à la clôture.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { relire } from '../../../tools/bundle.mjs';
import { lireToml } from '../outils/toml.mjs';
import { RACINE_DEPOT, chargerReferentiel, lireTexte } from '../outils/referentiel.mjs';
import { chargerArbre } from '../outils/arbre.mjs';
import { FabriqueJavaAngularPostgreSQL, FabriqueSkillTicket, SECTIONS_METHODE, nomSkill, phraseActivation, preuvesParametrees, sectionsMethode, sha256 } from '../outils/fabrique.mjs';
import { Monteur, exigeDans, generer, verifierHeritage, verifierTransmission } from '../outils/monteur.mjs';
import { BOITE, EXTRAITS_DEPUIS, HORS_RESOLUTION, SECTIONS_REFERENTIEL, SECTIONS_SOCLE, blocDeCode, chargerBoite, chargerSources, extraireSection, idInvariant, lignesInvariants, resoudre } from '../outils/sources.mjs';
import { SECTIONS_LUES, citations, texteLu } from '../outils/mesurer-contexte.mjs';
import { arbreAvecPlan, PLAN, SCENARIOS } from './plan-commits.mjs';
import { depotDeTickets } from './depot-de-tickets.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const EXEMPLE = join(ICI, '..', 'exemples', 'ABCDE-3620');
const ATTENDUES = join(ICI, '..', 'exemples', 'ABCDE-3620-skills', 'transmissions');
const OUTIL = join(ICI, '..', 'outils', 'generer.mjs');
const INSTALLATEUR = join(RACINE_DEPOT, 'tools', 'installer.mjs');
const NOMS = ['ticket-abcde-3620', 'ticket-abcde-3620-1', 'ticket-abcde-3620-1-1', 'ticket-abcde-3620-1-2', 'ticket-abcde-3620-2'];
const REGENERER = 'node specs/generateur-skill-ticket/outils/generer.mjs generer specs/generateur-skill-ticket/exemples/ABCDE-3620 --sortie specs/generateur-skill-ticket/exemples/ABCDE-3620-skills';

const temporaire = (prefixe) => mkdtempSync(join(tmpdir(), prefixe));
const attendue = (nom) => lireTexte(join(ATTENDUES, `${nom}-1.0.0.md`));
const fichiersDe = (texte) => new Map(relire(texte).fichiers.map((f) => [f.rel, f.contenu]));
const attendreEcart = (erreurs, motif) => assert.ok(erreurs.some((e) => motif.test(e)), `écart attendu ${motif} ; reçus :\n${erreurs.join('\n') || '(aucun)'}`);
const lancer = (...args) => spawnSync(process.execPath, [OUTIL, ...args], { encoding: 'utf8' });

/** Transmission modifiée puis rendue cohérente : table d'intégrité recalculée, comme le ferait un faussaire soigneux. */
function retoucher(texte, modifier) {
  const fichiers = relire(texte).fichiers.map((f) => ({ ...f }));
  modifier(fichiers);
  const { entete } = relire(texte);
  return [
    `${entete}\n`,
    ...fichiers.map((f) => `\n<<<FICHIER ${f.rel}>>>\n${f.contenu}<<<FIN ${f.rel}>>>\n`),
    "\n---\n\n# Table d'intégrité (sha256)\n\n",
    'Format compatible `sha256sum -c`, à exécuter depuis le dossier où les fichiers ont été matérialisés.\n\n',
    fichiers.map((f) => `    ${sha256(f.contenu)}  ${f.rel}\n`).join(''),
  ].join('');
}
const fichier = (fichiers, rel) => fichiers.find((f) => f.rel === rel);
const majManifeste = (fichiers, modifier) => {
  const m = fichier(fichiers, 'manifest.json');
  const json = JSON.parse(m.contenu);
  modifier(json);
  m.contenu = `${JSON.stringify(json, null, 2)}\n`;
};
// Invariants de la campagne de mesure et de l'export de l'orchestrateur, qu'un skill ne recopie plus depuis 1.6.0, de
// son acceptable, depuis 1.7.2, que l'arbre remplace par sa garde, et de son dépôt de tickets, depuis 1.8.2.
const EXCLUS = lignesInvariants(lireTexte(join(RACINE_DEPOT, 'specs', 'orchestrateur-c7e', 'SKILL.md'))).filter((l) => HORS_RESOLUTION.includes(idInvariant(l).split('.')[0]));
/** Un skill que le manifeste dit produit avant 1.6.0 recopie tous les invariants de l'orchestrateur, comme alors. */
function heritageAnterieur(fichiers) {
  if (exigeDans({ depuis: '1.6.0' }, JSON.parse(fichier(fichiers, 'manifest.json').contenu).ticket.genere_par)) return;
  const m = fichier(fichiers, 'modules/invariants/SKILL.md');
  m.contenu = `${m.contenu.replace(/\n*$/, '\n')}${EXCLUS.join('\n')}\n`;
  majManifeste(fichiers, (j) => { j.ticket.herites.find((h) => h.path === 'modules/invariants/SKILL.md').invariants += EXCLUS.length; });
}

// ---- P2 : un skill par nœud, transmissions fidèles et reproductibles ----

let generation;
const genererUneFois = () => {
  if (!generation) {
    const sortie = temporaire('skills-');
    generation = { sortie, ...generer({ arbre: EXEMPLE, sortie }) };
  }
  return generation;
};

test("un skill par nœud de l'arbre, dans l'ordre de l'arbre", () => {
  const { erreurs, skills } = genererUneFois();
  assert.deepStrictEqual(erreurs, []);
  assert.deepStrictEqual(skills.map((s) => s.nom), NOMS);
  assert.deepStrictEqual(skills.map((s) => s.reference), ['ABCDE-3620', 'ABCDE-3620-1', 'ABCDE-3620-1.1', 'ABCDE-3620-1.2', 'ABCDE-3620-2']);
});

test('P2 : chaque transmission est celle attendue, octet pour octet', () => {
  const { skills } = genererUneFois();
  for (const s of skills) {
    assert.ok(s.texte === attendue(s.nom), `${s.nom} : transmission différente de l'attendue ; si le changement est voulu, régénérer : ${REGENERER}`);
  }
  assert.deepStrictEqual(readdirSync(ATTENDUES).sort(), NOMS.map((n) => `${n}-1.0.0.md`).sort());
});

test('P2 : chaque transmission se relit en redonnant exactement les fichiers du skill écrit', () => {
  const { skills, sortie } = genererUneFois();
  for (const s of skills) {
    const relu = relire(s.texte).fichiers;
    assert.deepStrictEqual(relu.map((f) => f.rel), s.fichiers.map((f) => f.rel));
    for (const f of relu) assert.equal(f.contenu, readFileSync(join(sortie, s.nom, ...f.rel.split('/')), 'utf8'), `${s.nom}/${f.rel}`);
  }
});

test('P2 : la même entrée redonne les mêmes fichiers, sans rien tirer au hasard ni dater', () => {
  const a = generer({ arbre: EXEMPLE });
  const b = generer({ arbre: EXEMPLE });
  assert.deepStrictEqual(a.erreurs, []);
  assert.deepStrictEqual(a.skills.map((s) => s.fichiers), b.skills.map((s) => s.fichiers));
  const sortie = temporaire('skills-bis-');
  const c = generer({ arbre: EXEMPLE, sortie });
  assert.deepStrictEqual(c.skills.map((s) => s.texte), genererUneFois().skills.map((s) => s.texte));
});

test('P2 : des tickets en fins de ligne CRLF donnent les mêmes transmissions', () => {
  const dossier = temporaire('arbre-crlf-');
  for (const f of readdirSync(EXEMPLE)) writeFileSync(join(dossier, f), lireTexte(join(EXEMPLE, f)).replace(/\n/g, '\r\n'));
  const { erreurs, skills } = generer({ arbre: dossier, sortie: temporaire('skills-crlf-') });
  assert.deepStrictEqual(erreurs, []);
  for (const s of skills) assert.ok(s.texte === attendue(s.nom), s.nom);
});

// ---- P3 : héritage complet, contrôlé automatiquement ----

const S = chargerSources();

test('P3 : chaque transmission attendue passe le contrôle d\'intégrité et d\'héritage', () => {
  for (const nom of NOMS) assert.deepStrictEqual(verifierTransmission(attendue(nom)).erreurs, [], nom);
});

// Titre cité par le bilan, figé au lot 7 : depuis 1.6.0, « tous » s'entend des invariants de la résolution d'un ticket,
// ceux de la campagne de mesure et de l'export de l'orchestrateur restant dans l'orchestrateur (test 1.6.0 ci-dessous).
test('P3 : tous les invariants de l\'orchestrateur, mot pour mot, dans chaque skill', () => {
  const definis = [...lireTexte(join(RACINE_DEPOT, 'specs', 'orchestrateur-c7e', 'SKILL.md')).matchAll(/^- \*\*(D\d+)\.INV-\d+\*\* : /gm)].map((m) => m[1]);
  const recopies = definis.filter((d) => !HORS_RESOLUTION.includes(d)).length;
  assert.ok(recopies >= 33, `${recopies} invariants de la résolution d'un ticket dans le point d'entrée de l'orchestrateur`);
  assert.equal(S.orchestrateur.invariants.length, recopies, 'chacun, à la version épinglée');
  for (const nom of NOMS) {
    const invariants = fichiersDe(attendue(nom)).get('modules/invariants/SKILL.md').split('\n');
    for (const l of S.orchestrateur.invariants) assert.ok(invariants.includes(l), `${nom} : ${l.slice(0, 20)}`);
  }
});

test('1.6.0 : un skill de ticket ne recopie pas les invariants de la campagne de mesure ni de l\'export de l\'orchestrateur ; un skill produit avant 1.6.0, qui les recopie tous, reste vérifiable', () => {
  const orchestrateur = lireTexte(join(RACINE_DEPOT, 'specs', 'orchestrateur-c7e', 'SKILL.md'));
  const exclus = lignesInvariants(orchestrateur).filter((l) => HORS_RESOLUTION.includes(idInvariant(l).split('.')[0]));
  assert.deepStrictEqual([...new Set(exclus.map((l) => idInvariant(l).split('.')[0]))], ['D9', 'D12', 'D13', 'D14'], 'la campagne, l\'export, l\'acceptable et le dépôt de tickets ont leurs invariants');
  for (const nom of NOMS) {
    const module = fichiersDe(attendue(nom)).get('modules/invariants/SKILL.md');
    for (const l of exclus) assert.ok(!module.split('\n').includes(l), `${nom} recopie ${idInvariant(l)}`);
    assert.match(module, /ceux de sa campagne de mesure et de l'export de ses registres, ses dimensions D9 et D12, ne s'y appliquent pas et restent dans l'orchestrateur ;/, nom);
  }
  // Le même skill, tel qu'une version antérieure l'aurait produit : tous les invariants recopiés et comptés.
  const avant = (version) => (fs) => {
    const m = fs.find((f) => f.rel === 'modules/invariants/SKILL.md');
    m.contenu = `${m.contenu.replace(/\n*$/, '\n')}${exclus.join('\n')}\n`;
    majManifeste(fs, (j) => {
      j.ticket.genere_par = { ...j.ticket.genere_par, version };
      j.ticket.herites.find((h) => h.path === 'modules/invariants/SKILL.md').invariants = S.orchestrateur.invariants.length + exclus.length;
    });
  };
  assert.deepStrictEqual(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), avant('1.5.0'))).erreurs, [], 'produit en 1.5.0 : vérifiable');
  attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), avant('1.6.0'))).erreurs, new RegExp(`modules/invariants/SKILL\\.md : ${S.orchestrateur.invariants.length + exclus.length} invariants déclarés, ${S.orchestrateur.invariants.length} dans`));
  // Produit en 1.5.0 sans les invariants de la campagne et de l'export : un héritage incomplet.
  const incomplet = (fs) => majManifeste(fs, (j) => { j.ticket.genere_par = { ...j.ticket.genere_par, version: '1.5.0' }; });
  attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), incomplet)).erreurs, /invariant omis ou altéré : D9\.INV-1/);
});

test('1.8.0 : un skill de ticket ne recopie toujours pas les invariants de l\'acceptable de l\'orchestrateur, sa dimension D13 : l\'arbre applique D10 par sa garde, et son module des invariants le dit', () => {
  const acceptable = lignesInvariants(lireTexte(join(RACINE_DEPOT, 'specs', 'orchestrateur-c7e', 'SKILL.md'))).filter((l) => idInvariant(l).startsWith('D13.'));
  assert.equal(acceptable.length, 4, 'D13.INV-1 à D13.INV-4');
  for (const nom of NOMS) {
    const module = fichiersDe(attendue(nom)).get('modules/invariants/SKILL.md');
    for (const l of acceptable) assert.ok(!module.split('\n').includes(l), `${nom} recopie ${idInvariant(l)}`);
    assert.match(module, /ceux de son acceptable, sa dimension D13, ne s'y recopient pas non plus : l'arbre applique l'acceptable du générateur, sa dimension D10, par sa garde, qui dépose au champ ; ceux de son dépôt de tickets, sa dimension D14, ne s'y recopient pas non plus : l'arbre applique le dépôt de tickets du générateur, sa dimension D12, par sa garde et ses outils, qui vérifient le dépôt de tickets avant d'écrire\./, nom);
    assert.match(module, /- du noyau du socle de l'acceptable 1\.2\.0, inclus en entier dans le skill racine, que seule la garde de l'arbre lit/, nom);
  }
});

test('P3 : sections de la méthode, socle, référentiels de la pile et invariants du projet', () => {
  const references = {
    'ticket-abcde-3620': [], 'ticket-abcde-3620-1': [], 'ticket-abcde-3620-1-1': ['java'], 'ticket-abcde-3620-1-2': ['java'], 'ticket-abcde-3620-2': ['angular'],
  };
  const couches = { 'ticket-abcde-3620-1-1': ['persistance'], 'ticket-abcde-3620-1-2': ['backend'], 'ticket-abcde-3620-2': ['frontend'] };
  const boite = (nom) => (nom === 'ticket-abcde-3620' ? BOITE.map((b) => b.path) : []);
  // Depuis 1.7.0, une feuille porte aussi ses extraits, après chaque copie entière : le socle de chaque couche,
  // les versions cibles et les invariants de chaque référentiel, mot pour mot.
  const socle = (nom) => (couches[nom] ?? []).map((c) => `socle/couche-${c}.md`);
  const pile = (nom) => references[nom].flatMap((r) => [`references/${r}.md`, `references/${r}/cibles-invariants.md`]);
  const titres = (texte) => texte.split('\n').filter((l) => /^## \d+\./.test(l));
  for (const nom of NOMS) {
    const f = fichiersDe(attendue(nom));
    const feuille = references[nom].length > 0;
    const sections = nom === 'ticket-abcde-3620' ? SECTIONS_METHODE.racine : SECTIONS_METHODE[feuille ? 'feuille' : 'compose'];
    for (const s of sections) assert.ok(f.get('modules/methode/SKILL.md').includes(extraireSection(S.orchestrateur.texte, s)), `${nom} § ${s}`);
    assert.deepStrictEqual(JSON.parse(f.get('manifest.json')).ticket.herites.find((h) => h.path === 'modules/methode/SKILL.md').sections, sections, nom);
    assert.equal(f.get('socle/SKILL.md'), S.socle.contenu.replace(/\n*$/, '\n'), `${nom} socle`);
    assert.equal(f.get('projet/meso-contrats.md'), S.projet.contenu.replace(/\n*$/, '\n'), `${nom} projet`);
    assert.deepStrictEqual([...f.keys()].filter((r) => r.startsWith('references/')), [...pile(nom), ...boite(nom).filter((p) => p.startsWith('references/'))], nom);
    assert.deepStrictEqual([...f.keys()].filter((r) => r.startsWith('socle/')), ['socle/SKILL.md', ...socle(nom)], nom);
    for (const r of references[nom]) {
      assert.equal(f.get(`references/${r}.md`), S.experts[r].contenu.replace(/\n*$/, '\n'));
      const extrait = f.get(`references/${r}/cibles-invariants.md`);
      assert.deepStrictEqual(titres(extrait), SECTIONS_REFERENTIEL.map((s) => titres(extraireSection(S.experts[r].contenu, s))[0]), `${nom} : ${r}`);
      for (const s of SECTIONS_REFERENTIEL) assert.ok(extrait.includes(extraireSection(S.experts[r].contenu, s)), `${nom} : ${r} § ${s}`);
    }
    for (const c of couches[nom] ?? []) {
      const extrait = f.get(`socle/couche-${c}.md`);
      assert.deepStrictEqual(titres(extrait), SECTIONS_SOCLE[c].map((s) => titres(extraireSection(S.socle.contenu, s))[0]), `${nom} : socle ${c}`);
      for (const s of SECTIONS_SOCLE[c]) assert.ok(extrait.includes(extraireSection(S.socle.contenu, s)), `${nom} : socle ${c} § ${s}`);
    }
    const herites = JSON.parse(f.get('manifest.json')).ticket.herites;
    assert.deepStrictEqual(herites.map((h) => h.path), [
      'modules/invariants/SKILL.md', 'modules/methode/SKILL.md', 'socle/SKILL.md', ...socle(nom), ...pile(nom), 'projet/meso-contrats.md', ...boite(nom),
    ]);
    for (const c of couches[nom] ?? []) assert.deepStrictEqual(herites.find((h) => h.path === `socle/couche-${c}.md`).sections, SECTIONS_SOCLE[c], nom);
    for (const r of references[nom]) assert.deepStrictEqual(herites.find((h) => h.path === `references/${r}/cibles-invariants.md`).sections, SECTIONS_REFERENTIEL, nom);
  }
});

// ---- P1 : un invariant omis, ou tout autre héritage altéré, est rejeté ----

class FabriqueOublieuse extends FabriqueJavaAngularPostgreSQL {
  invariants(n) {
    const f = super.invariants(n);
    return { ...f, contenu: f.contenu.split('\n').filter((l) => !l.startsWith('- **D5.INV-2** :')).join('\n') };
  }
}

class FabriqueQuiAffaiblit extends FabriqueJavaAngularPostgreSQL {
  invariants(n) {
    const f = super.invariants(n);
    return { ...f, contenu: f.contenu.replace('aucune modification du code', 'peu de modifications du code') };
  }
}

test('P1 : une fabrique qui omet un invariant ne produit rien', () => {
  const sortie = join(temporaire('skills-p1-'), 'sortie');
  const { erreurs } = generer({ arbre: EXEMPLE, sortie, fabrique: FabriqueOublieuse });
  assert.equal(erreurs.filter((e) => /invariant omis ou altéré : D5\.INV-2 /.test(e)).length, NOMS.length);
  assert.equal(existsSync(sortie), false, 'aucun fichier ne doit être écrit');
});

test('P1 : une fabrique qui affaiblit un invariant ne produit rien', () => {
  const { erreurs } = generer({ arbre: EXEMPLE, fabrique: FabriqueQuiAffaiblit });
  attendreEcart(erreurs, /ticket-abcde-3620-1-2 : invariant omis ou altéré : D3\.INV-1 /);
});

const transmissionsAlterees = [
  ['invariant omis, table d\'intégrité recalculée', (fs) => {
    const m = fichier(fs, 'modules/invariants/SKILL.md');
    m.contenu = m.contenu.split('\n').filter((l) => !l.startsWith('- **D10.INV-3** :')).join('\n');
  }, /invariant omis ou altéré : D10\.INV-3 /],
  ['invariant altéré d\'un mot', (fs) => {
    const m = fichier(fs, 'modules/invariants/SKILL.md');
    m.contenu = m.contenu.replace("l'IA ne pousse pas, ne fusionne pas", "l'IA ne pousse pas, fusionne");
  }, /invariant omis ou altéré : D4\.INV-3 /],
  ['nombre d\'invariants déclaré faux', (fs) => majManifeste(fs, (j) => { j.ticket.herites[0].invariants = S.orchestrateur.invariants.length - 1; }), new RegExp(`${S.orchestrateur.invariants.length - 1} invariants déclarés, ${S.orchestrateur.invariants.length} dans`)],
  ['section de la méthode altérée', (fs) => {
    const m = fichier(fs, 'modules/methode/SKILL.md');
    m.contenu = m.contenu.replace('avant toute implémentation de niveau d=2 (D3.INV-2)', 'si possible avant l\'implémentation');
  }, /section § 5\.1 de la méthode omise ou altérée/],
  ['copie du socle altérée, empreinte du manifeste ajustée', (fs) => {
    const s = fichier(fs, 'socle/SKILL.md');
    s.contenu = s.contenu.replace(/\*\*SC4\.INV-2\*\* : [^\n]*/, '**SC4.INV-2** : sans objet.');
    majManifeste(fs, (j) => { j.ticket.herites.find((h) => h.path === 'socle/SKILL.md').sha256 = sha256(s.contenu); });
  }, /socle\/SKILL\.md : différent de specs\/socle-back-front\/SKILL\.md 1\.1\.0, copie altérée/],
  ['copie du référentiel Java altérée', (fs) => {
    const s = fichier(fs, 'references/java.md');
    s.contenu = s.contenu.replace('Java', 'Kotlin');
  }, /references\/java\.md : empreinte différente de celle du manifeste/],
  ['référentiel de la pile retiré du manifeste', (fs) => majManifeste(fs, (j) => { j.ticket.herites = j.ticket.herites.filter((h) => h.path !== 'references/java.md'); }), /héritage absent du manifeste : references\/java\.md/],
  ['invariants du projet retirés', (fs) => {
    fs.splice(fs.findIndex((f) => f.rel === 'projet/meso-contrats.md'), 1);
  }, /projet\/meso-contrats\.md : fichier hérité absent/],
  ['invariant cité mais défini nulle part', (fs) => {
    const s = fichier(fs, 'SKILL.md');
    s.contenu = s.contenu.replace('(D3.INV-1, la fiche étant ce skill)', '(D3.INV-9, la fiche étant ce skill)');
  }, /SKILL\.md : D3\.INV-9 cité, défini ni par l'orchestrateur ni par le socle/],
  ['ticket d\'un autre nœud', (fs) => {
    fichier(fs, 'ticket.toml').contenu = attendue('ticket-abcde-3620-1-1').match(/<<<FICHIER ticket\.toml>>>\n([\s\S]*?)<<<FIN ticket\.toml>>>/)[1];
  }, /ticket\.toml : référence ABCDE-3620-1\.1, manifeste ABCDE-3620-1\.2/],
];
for (const [nom, modifier, motif] of transmissionsAlterees) {
  test(`P1, P3 : transmission rejetée, ${nom}`, () => {
    attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620-1-2'), modifier)).erreurs, motif);
  });
}

test('transmission altérée sans recalculer sa table : empreinte fausse', () => {
  const texte = attendue('ticket-abcde-3620-2').replace('Liste des lignes et date-heure', 'Liste des lignes et heure');
  attendreEcart(verifierTransmission(texte).erreurs, /^ticket\.toml : empreinte fausse, transmission altérée$/);
});

test('un manifeste sans provenance n\'est pas un skill de ticket', () => {
  const erreurs = verifierHeritage(new Map([['manifest.json', '{"name":"x","version":"1.0.0"}']]));
  attendreEcart(erreurs, /provenance des héritages absente/);
});

// ---- Fabrique abstraite, Monteur, patron de méthode ----

test('fabrique abstraite : les crochets de la pile restent à définir par une fabrique concrète', () => {
  const R = chargerReferentiel();
  const arbre = chargerArbre(EXEMPLE);
  const abstraite = new FabriqueSkillTicket({ R, arbre, sources: S });
  assert.throws(() => abstraite.nom, /fabrique concrète attendue/);
  assert.throws(() => abstraite.agentDeCouche('backend'), /fabrique concrète attendue/);
  assert.throws(() => FabriqueSkillTicket.referencesRequises(['backend']), /fabrique concrète attendue/);
  assert.deepStrictEqual(FabriqueJavaAngularPostgreSQL.referencesRequises(['persistance']), ['java']);
  assert.deepStrictEqual(FabriqueJavaAngularPostgreSQL.referencesRequises(['frontend']), ['angular']);
  assert.deepStrictEqual(FabriqueJavaAngularPostgreSQL.referencesRequises(['persistance', 'backend', 'frontend']), ['java', 'angular']);
});

test('famille de fichiers : agents de couche pour les feuilles, sous-agents de rôle et observateurs sur la racine, coordination pour les nœuds composés, une commande par nœud', () => {
  const familles = Object.fromEntries(NOMS.map((nom) => [nom, [...fichiersDe(attendue(nom)).keys()].filter((r) => r.startsWith('agents/') || r.startsWith('commandes/') || r === 'modules/sous-tickets/SKILL.md')]));
  assert.deepStrictEqual(familles, {
    'ticket-abcde-3620': [
      'modules/sous-tickets/SKILL.md', 'agents/ticket-abcde-3620-redacteur.md', 'agents/ticket-abcde-3620-analyste.md',
      'agents/ticket-abcde-3620-relecteur.md', 'agents/ticket-abcde-3620-qualite.md', 'commandes/ticket/abcde-3620.toml',
      'agents/ticket-abcde-3620-observateur-2.md', 'agents/ticket-abcde-3620-observateur-3.md',
    ],
    'ticket-abcde-3620-1': ['modules/sous-tickets/SKILL.md', 'commandes/ticket/abcde-3620-1.toml'],
    'ticket-abcde-3620-1-1': ['agents/ticket-abcde-3620-1-1-persistance.md', 'commandes/ticket/abcde-3620-1-1.toml'],
    'ticket-abcde-3620-1-2': ['agents/ticket-abcde-3620-1-2-back.md', 'commandes/ticket/abcde-3620-1-2.toml'],
    'ticket-abcde-3620-2': ['agents/ticket-abcde-3620-2-front.md', 'commandes/ticket/abcde-3620-2.toml'],
  });
});

test('commandes : TOML de Gemini CLI, description et invite qui active le skill du nœud', () => {
  for (const nom of NOMS) {
    const court = nom.replace(/^ticket-/, '');
    const commande = lireToml(fichiersDe(attendue(nom)).get(`commandes/ticket/${court}.toml`), court);
    assert.deepStrictEqual(Object.keys(commande), ['description', 'prompt']);
    assert.match(commande.description, /^Skill de ticket ABCDE-3620/);
    assert.ok(commande.prompt.startsWith(`${phraseActivation(nom)}\n`), nom);
    assert.match(commande.prompt, /\{\{args\}\}/);
    assert.doesNotMatch(phraseActivation(nom), /["%!^&|<>`]/);
  }
});

test('cycle de vie : une session par nœud, ratification de l\'arbre vérifiée, états de la racine', () => {
  const consigne = (nom) => fichiersDe(attendue(nom)).get('SKILL.md');
  assert.match(consigne('ticket-abcde-3620'), /1\. \*\*Documents à rédiger\*\*[^\n]*\n2\. \*\*Arbre non ratifié\*\*[^\n]*\n3\. \*\*Sous-tickets en cours\*\*[^\n]*\n4\. \*\*Tous les sous-tickets clos\*\*[^\n]*\n5\. \*\*Démo jouée\*\*, après l'application déclarée du kit démo/);
  assert.doesNotMatch(consigne('ticket-abcde-3620-1'), /Démo jouée/);
  assert.match(consigne('ticket-abcde-3620'), /2\. \*\*Arbre non ratifié\*\*, documents écrits, sans « arbre ABCDE-3620 : ratifié » dans la vue/);
  assert.doesNotMatch(consigne('ticket-abcde-3620-1'), /Arbre non ratifié/);
  for (const nom of NOMS) {
    const reference = nom.replace(/^ticket-/, '').toUpperCase().replace(/^(ABCDE-3620)-(\d)-(\d)$/, '$1-$2.$3');
    assert.ok(consigne(nom).includes(`\n2. Vérifie l'acceptable de l'arbre, \`node .gemini/skills/ticket-abcde-3620/outils/acceptable.mjs verifier docs/demandes/ABCDE-3620\` : `), nom);
    assert.ok(consigne(nom).includes(`\n4. Lis ta vue augmentée, \`node .gemini/skills/ticket-abcde-3620/outils/vue.mjs generer docs/demandes/ABCDE-3620 --noeud ${reference}\` : `), nom);
    assert.match(consigne(nom), /Un champ altéré ne donne pas de vue : arrête-toi et montre au développeur ce que dit `node \.gemini\/skills\/ticket-abcde-3620\/outils\/champ\.mjs verifier docs\/demandes\/ABCDE-3620`\./, nom);
  }
  for (const nom of NOMS.slice(1)) {
    assert.match(consigne(nom), /\n5\. Vérifie dans cette vue que l'arbre a été ratifié : « arbre ABCDE-3620 : ratifié »\. Sinon, arrête-toi et renvoie le développeur au skill racine, `\/ticket:abcde-3620`\./, nom);
  }
  assert.match(consigne('ticket-abcde-3620-1-2'), /Puis renvoie le développeur au skill de ABCDE-3620-1, `\/ticket:abcde-3620-1`, dans une nouvelle session/);
  assert.match(consigne('ticket-abcde-3620-1-2'), /par l'outil `invoke_agent` : `ticket-abcde-3620-1-2-back` \(backend\)/);
  assert.match(fichiersDe(attendue('ticket-abcde-3620-1-2')).get('agents/ticket-abcde-3620-1-2-back.md'), /`\.gemini\/skills\/ticket-abcde-3620-1-2\/modules\/option-backend-representations\/SKILL\.md`/);
});

test('patron de méthode : même squelette de consigne pour tous les nœuds', () => {
  const titres = (nom) => fichiersDe(attendue(nom)).get('SKILL.md').split('\n').filter((l) => l.startsWith('## ')).map((l) => l.replace(/^## \d+\. /, ''));
  const commun = ['Place dans l\'arbre', 'Objectif et critères', 'Méso-contrats et options', 'Au démarrage', 'Ratification', 'Remise', 'Champ d\'observation', 'Invariants hérités', 'Fichiers'];
  for (const nom of NOMS) {
    const t = titres(nom);
    assert.equal(t.length, 11, nom);
    for (const c of commun) assert.ok(t.includes(c), `${nom} : ${c}`);
  }
  assert.deepStrictEqual(titres('ticket-abcde-3620-1-2').slice(4, 7), ['Analyse (d=0), avant toute modification', 'Ratification', 'Transformation, après la ratification']);
  assert.deepStrictEqual(titres('ticket-abcde-3620-1').slice(4, 7), ['Coordination', 'Ratification', 'Clôture']);
});

test('ratification : l\'arbre sur la racine, chaque feuille avant sa première action, rien sur un nœud intermédiaire', () => {
  const section = (nom) => /## 6\. Ratification\n\n([^\n]+)/.exec(fichiersDe(attendue(nom)).get('SKILL.md'))[1];
  assert.match(section('ticket-abcde-3620'), /l'arbre complet .* chaque feuille se ratifie encore avant sa première action/);
  assert.match(section('ticket-abcde-3620-1'), /Pas de ratification propre/);
  for (const nom of ['ticket-abcde-3620-1-1', 'ticket-abcde-3620-1-2', 'ticket-abcde-3620-2']) assert.match(section(nom), /\*\*Point de ratification\*\* : rien n'est modifié avant sa réponse \(D3\.INV-1/);
});

test('options copiées puis paramétrées : instances relues à l\'identique, preuves selon les valeurs retenues', () => {
  const arbre = chargerArbre(EXEMPLE);
  const R = chargerReferentiel();
  for (const n of arbre.racine.feuilles()) {
    const f = fichiersDe(attendue(nomSkill(n.reference)));
    for (const { couche, option, instance } of R.instancesOptions(n.ticket)) {
      const module = f.get(`modules/option-${couche}-${option}/SKILL.md`);
      const blocs = [...module.matchAll(/```toml\n([\s\S]*?)```/g)].map((m) => lireToml(m[1], option));
      assert.ok(blocs.some((b) => JSON.stringify(b) === JSON.stringify(instance)), `${n.reference} ${couche}.${option}`);
    }
  }
  const representations = R.options.backend.representations;
  const retenues = preuvesParametrees(representations, [{ selection: 'parametre_vue', exposition_sans_champ: 'base' }]);
  assert.deepStrictEqual(retenues.filter((p) => !p.retenue).map((p) => p.condition), ['negociation_contenu', 'remplacement']);
  const crud = preuvesParametrees(R.options.persistance.crud, [{ operations: ['read', 'delete'] }]);
  assert.deepStrictEqual(crud.filter((p) => !p.retenue).map((p) => p.condition), ['create', 'update']);
});

test('frontmatters : valeurs YAML simples, nom et description du skill pour Gemini CLI', () => {
  for (const nom of NOMS) {
    for (const [rel, contenu] of fichiersDe(attendue(nom))) {
      if (!rel.endsWith('.md') || rel.startsWith('socle/') || rel.startsWith('socle-acceptable/') || rel.startsWith('references/') || rel.startsWith('projet/')) continue;
      const fm = /^---\n([\s\S]*?)\n---\n/.exec(contenu)?.[1];
      assert.ok(fm, `${nom}/${rel} : frontmatter absent`);
      for (const ligne of fm.split('\n')) {
        const m = /^(?:(\w+):(?: (.*))?|  - (\S+))$/.exec(ligne);
        assert.ok(m, `${nom}/${rel} : ligne d'en-tête inattendue, ${ligne}`);
        assert.ok(!/:\s|\s#/.test(m[2] ?? m[3] ?? ''), `${nom}/${rel} : ${ligne} contient « : » ou « # »`);
      }
    }
    const fm = /^---\n([\s\S]*?)\n---\n/.exec(fichiersDe(attendue(nom)).get('SKILL.md'))[1];
    assert.match(fm, new RegExp(`^name: ${nom}$`, 'm'));
    assert.match(fm, /^description: Skill de ticket ABCDE-3620/m);
  }
});

test('le Monteur n\'écrase pas un dossier qui n\'est pas un skill de ticket généré', () => {
  const sortie = temporaire('skills-etranger-');
  mkdirSync(join(sortie, 'ticket-abcde-3620-1'));
  writeFileSync(join(sortie, 'ticket-abcde-3620-1', 'notes.md'), 'à garder\n');
  const { erreurs } = generer({ arbre: EXEMPLE, sortie });
  attendreEcart(erreurs, /ticket-abcde-3620-1 existe et n'est pas un skill de ticket généré : rien n'est remplacé/);
  assert.equal(readFileSync(join(sortie, 'ticket-abcde-3620-1', 'notes.md'), 'utf8'), 'à garder\n');
  assert.equal(existsSync(join(sortie, 'ticket-abcde-3620')), false);
});

test('un arbre non conforme ne donne aucun skill', () => {
  const dossier = temporaire('arbre-faux-');
  for (const f of readdirSync(EXEMPLE)) writeFileSync(join(dossier, f), lireTexte(join(EXEMPLE, f)));
  writeFileSync(join(dossier, 'ABCDE-3620-2.toml'), lireTexte(join(EXEMPLE, 'ABCDE-3620-2.toml')).replace('depend_de = ["ABCDE-3620-1.2"]', 'depend_de = ["ABCDE-3620"]'));
  const sortie = join(temporaire('skills-faux-'), 'sortie');
  const { erreurs } = generer({ arbre: dossier, sortie });
  attendreEcart(erreurs, /dépend de son ancêtre ABCDE-3620/);
  assert.equal(existsSync(sortie), false);
});

test('sous-arbre : une dépendance vers une autre branche devient un préalable de sa coordination', () => {
  const dossier = temporaire('arbre-externe-');
  for (const f of readdirSync(EXEMPLE)) writeFileSync(join(dossier, f), lireTexte(join(EXEMPLE, f)));
  const modifier = (f, de, vers) => {
    const texte = lireTexte(join(dossier, f));
    assert.ok(texte.includes(de), `${f} : ${de}`);
    writeFileSync(join(dossier, f), texte.replace(de, vers));
  };
  modifier('ABCDE-3620-2.toml', 'depend_de = ["ABCDE-3620-1.2"]', 'depend_de = []');
  modifier('ABCDE-3620-1.1.toml', 'parent = "ABCDE-3620-1"', 'parent = "ABCDE-3620-1"\ndepend_de = ["ABCDE-3620-2"]');
  const { erreurs, skills } = generer({ arbre: dossier });
  assert.deepStrictEqual(erreurs, []);
  const module = skills.find((s) => s.nom === 'ticket-abcde-3620-1').fichiers.find((f) => f.rel === 'modules/sous-tickets/SKILL.md').contenu;
  assert.match(module, /1\. ABCDE-3620-1\.1 : résoudre[^\n]*\n2\. ABCDE-3620-1\.2 : résoudre[^\n]*\n3\. ABCDE-3620-1 : clore/);
  assert.match(module, /Préalables extérieurs à ce sous-arbre :\n\n- ABCDE-3620-1\.1 attend la clôture de ABCDE-3620-2\n/);
  const racine = skills.find((s) => s.nom === 'ticket-abcde-3620').fichiers.find((f) => f.rel === 'modules/sous-tickets/SKILL.md').contenu;
  assert.match(racine, /1\. ABCDE-3620-2 : résoudre/);
  assert.doesNotMatch(racine, /Préalables extérieurs/);
});

test('le Monteur construit un nœud isolé comme un ticket sans sous-ticket', () => {
  const R = chargerReferentiel();
  const arbre = chargerArbre(EXEMPLE);
  const monteur = new Monteur(new FabriqueJavaAngularPostgreSQL({ R, arbre, sources: S }));
  const feuille = arbre.parReference.get('ABCDE-3620-1.1');
  const { nom, fichiers } = monteur.construire(feuille);
  assert.equal(nom, 'ticket-abcde-3620-1-1');
  assert.deepStrictEqual(verifierHeritage(new Map(fichiers.map((f) => [f.rel, f.contenu]))), []);
  assert.equal(lignesInvariants(fichiers.find((f) => f.rel === 'modules/invariants/SKILL.md').contenu).length, S.orchestrateur.invariants.length);
});

// ---- Lot 4 : boîte à outils de la racine, documents, kits, sous-agents de rôle ----

test('lot 4 : la racine porte la boîte à outils, chaque fichier identique à sa source à sa version épinglée', () => {
  const orchestrateur = JSON.parse(lireTexte(join(RACINE_DEPOT, 'specs', 'orchestrateur-c7e', 'manifest.json')));
  const tdd = JSON.parse(lireTexte(join(RACINE_DEPOT, 'specs', 'agent-tdd-jira', 'manifest.json')));
  const v = S.boite.versions;
  assert.equal(v['agent-tdd-jira'], orchestrateur.references.find((r) => r.name === 'agent-tdd-jira').version);
  assert.equal(v.agent2test, tdd.references.find((r) => r.name === 'agent2test').version);
  const f = fichiersDe(attendue('ticket-abcde-3620'));
  const herites = new Map(JSON.parse(f.get('manifest.json')).ticket.herites.map((h) => [h.path, h]));
  for (const b of S.boite.fichiers) {
    assert.equal(f.get(b.path), b.contenu.replace(/\n*$/, '\n'), b.path);
    assert.equal(herites.get(b.path).from, b.from, b.path);
    assert.equal(herites.get(b.path).sha256, sha256(f.get(b.path)), b.path);
  }
  assert.deepStrictEqual(herites.get('references/agent-tdd-jira/binome-agent2test.md').sections, ['3', '4']);
  assert.deepStrictEqual(herites.get('references/agent2test/remise.md').sections, ['3']);
  assert.deepStrictEqual(herites.get('outils/controler-criteres.mjs').bloc, { section: '7', langage: 'js' });
  const usCriteres = resoudre({ from: 'specs/agent-tdd-jira/modules/us-criteres/SKILL.md', version: v['agent-tdd-jira'] });
  assert.equal(f.get('outils/controler-criteres.mjs'), blocDeCode(usCriteres, '7', 'js'));
  assert.equal(f.get('outils/verifier-kits.mjs'), lireTexte(join(ICI, '..', 'outils', 'verifier-kits.mjs')));
  for (const nom of NOMS.slice(1)) assert.ok(![...fichiersDe(attendue(nom)).keys()].some((r) => r.startsWith('outils/') || r.includes('agent-tdd-jira')), nom);
});

test('lot 4 : rattachement des critères de l\'arbre aux critères d\'acceptation de la clé', () => {
  const r = JSON.parse(fichiersDe(attendue('ticket-abcde-3620')).get('outils/rattachement.json'));
  assert.equal(r.format, 'skill-ticket.rattachement/1');
  assert.deepStrictEqual(r.criteres.map((c) => `${c.ca}=${c.critere}`), [1, 2, 3, 4, 5].map((k) => `ABCDE-3620-CA0${k}=ABCDE-3620:C${k}`));
  assert.deepStrictEqual(r.criteres.map((c) => c.enonce), chargerArbre(EXEMPLE).racine.criteres.map((c) => c.enonce));
  assert.deepStrictEqual(Object.fromEntries(r.noeuds.map((n) => [n.reference, `${n.nature} ${n.etiquettes.join(',') || '-'} ${n.criteres.map((c) => `${c.id}=${c.ca.join('+')}`).join(' ')}`])), {
    'ABCDE-3620-1': 'composé - C1=ABCDE-3620-CA01 C2=ABCDE-3620-CA02 C3=ABCDE-3620-CA03 C4=ABCDE-3620-CA04 C5=ABCDE-3620-CA05',
    'ABCDE-3620-1.1': 'feuille @back C1=ABCDE-3620-CA04 C2=ABCDE-3620-CA03',
    'ABCDE-3620-1.2': 'feuille @back C1=ABCDE-3620-CA01 C2=ABCDE-3620-CA02 C3=ABCDE-3620-CA03 C4=ABCDE-3620-CA05',
    'ABCDE-3620-2': 'feuille @front C1=ABCDE-3620-CA05 C2=ABCDE-3620-CA05',
  });
  assert.match(fichiersDe(attendue('ticket-abcde-3620-2')).get('SKILL.md'), /\| C1 \| [^|]+ \| ABCDE-3620:C5 \| ABCDE-3620-CA05 \|/);
});

test('lot 4 : sous-agents de rôle en lecture seule, sauf le rédacteur ; références lues dans le skill racine installé', () => {
  const f = fichiersDe(attendue('ticket-abcde-3620'));
  const agent = (role) => f.get(`agents/ticket-abcde-3620-${role}.md`);
  const outils = (role) => /^tools:\n((?: {2}- \S+\n)+)/m.exec(agent(role))[1].trim().split('\n').map((l) => l.trim().replace(/^- /, ''));
  assert.ok(outils('redacteur').includes('write_file'));
  for (const role of ['analyste', 'relecteur', 'qualite']) assert.ok(!outils(role).includes('write_file') && !outils(role).includes('replace'), role);
  // Depuis 1.7.0, chacun lit l'extrait de ce qu'il applique, jamais le point d'entrée ou le module entier.
  const references = {
    redacteur: ['references/agent-tdd-jira/parcours-regles-invariants.md', 'references/agent-tdd-jira/ingestion-jira-etapes.md', 'references/agent-tdd-jira/us-criteres-etapes.md', 'references/agent-tdd-jira/analyse-demande-etapes.md', 'outils/extraire-jira.mjs', 'modules/documents/SKILL.md'],
    analyste: ['references/analyse-projet/regles-invariants.md', 'references/analyse-projet/cartographie.md'],
    relecteur: [],
    qualite: ['references/sonarqube/instance-regles-invariants.md', 'references/sonarqube/examen-local.md'],
  };
  const entiers = ['references/agent-tdd-jira.md', 'references/agent-tdd-jira/ingestion-jira.md', 'references/agent-tdd-jira/us-criteres.md', 'references/agent-tdd-jira/analyse-demande.md', 'references/analyse-projet.md', 'references/sonarqube.md', 'references/java/revue.md', 'references/angular/revue.md'];
  for (const [role, liste] of Object.entries(references)) {
    for (const rel of liste) {
      assert.ok(agent(role).includes(`\`.gemini/skills/ticket-abcde-3620/${rel}\``), `${role} : ${rel}`);
      assert.ok(f.has(rel), rel);
    }
    for (const rel of entiers) assert.ok(!agent(role).includes(`\`.gemini/skills/ticket-abcde-3620/${rel}\``), `${role} : ${rel} lu en entier`);
  }
  // Le relecteur lit le mode revue du référentiel de la couche qu'il relit, et seulement lui.
  assert.ok(agent('relecteur').includes('`.gemini/skills/ticket-abcde-3620/references/<référentiel de la couche>/revue.md`, `java` pour la persistance et le back, `angular` pour le front'));
  for (const r of ['java', 'angular']) assert.ok(f.has(`references/${r}/revue.md`), r);
  assert.match(agent('qualite'), /Tu ne demandes jamais au développeur de coller un jeton/);
  assert.match(agent('qualite'), /variable d'environnement `SONAR_TOKEN`/);
  const feuille = fichiersDe(attendue('ticket-abcde-3620-1-1'));
  for (const role of ['analyste', 'relecteur', 'qualite']) assert.match(feuille.get('SKILL.md'), new RegExp(`sous-agent \`ticket-abcde-3620-${role}\``), role);
  const couche = feuille.get('agents/ticket-abcde-3620-1-1-persistance.md');
  assert.ok(couche.includes('`.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md`'));
  assert.ok(couche.includes('(`@ABCDE-3620-CA03`, `@ABCDE-3620-CA04`) et l\'étiquette `@back`'));
  assert.ok(couche.includes('`@Tag("ABCDE-3620-Snn")`'));
});

test('lot 4 : documents de la clé avant la ratification de l\'arbre, kits à sa clôture', () => {
  const f = fichiersDe(attendue('ticket-abcde-3620'));
  assert.ok(f.get('modules/documents/SKILL.md').includes('node .gemini/skills/ticket-abcde-3620/outils/controler-criteres.mjs docs/demandes/ABCDE-3620\n'));
  assert.ok(f.get('modules/documents/SKILL.md').includes('verifier-documents.mjs docs/demandes/ABCDE-3620 --rattachement .gemini/skills/ticket-abcde-3620/outils/rattachement.json\n'));
  assert.ok(f.get('modules/kits/SKILL.md').includes('verifier-kits.mjs docs/demandes/ABCDE-3620 --rattachement .gemini/skills/ticket-abcde-3620/outils/rattachement.json --depot\n'));
  assert.match(f.get('SKILL.md'), /## 6\. Ratification\n\n[^\n]*les documents de la clé, qui se ratifient avec lui/);
  assert.match(f.get('SKILL.md'), /## 7\. Clôture\n\n[^\n]*\n\n[^\n]*Puis assemble les recensements des kits dev, test et démo et la remise à Agent2Test, et contrôle-les sans écart ; remets les kits dev et démo au contrat du socle de l'acceptable/);
  // Depuis 1.8.0, la feuille front ne capture plus l'écran livré : sa capture se prend sur la démo.
  assert.match(fichiersDe(attendue('ticket-abcde-3620-2')).get('SKILL.md'), /sous le titre « Contributions aux kits »[^\n]*l'image de l'objectif à laquelle sa capture, prise sur la démo, se comparera/);
  assert.doesNotMatch(fichiersDe(attendue('ticket-abcde-3620-2')).get('SKILL.md'), /captures de l'écran livré/);
});

const boiteAlteree = (v) => [
  ['script d\'agent-tdd-jira altéré, empreinte du manifeste ajustée', (fs) => {
    const s = fichier(fs, 'outils/controler-criteres.mjs');
    s.contenu = s.contenu.replace('process.exit(ecarts.length ? 1 : 0);', 'process.exit(0);');
    majManifeste(fs, (j) => { j.ticket.herites.find((h) => h.path === 'outils/controler-criteres.mjs').sha256 = sha256(s.contenu); });
  }, new RegExp(`outils/controler-criteres\\.mjs : différent du bloc js du § 7 de specs/agent-tdd-jira/modules/us-criteres/SKILL\\.md ${v['agent-tdd-jira'].replace(/\./g, '\\.')}, copie altérée`)],
  ['extrait d\'agent-tdd-jira altéré', (fs) => {
    const s = fichier(fs, 'references/agent-tdd-jira/binome-agent2test.md');
    s.contenu = s.contenu.replace('Agent2Test en décide', 'l\'agent en décide');
  }, /section § 4 de references\/agent-tdd-jira\/binome-agent2test\.md omise ou altérée/],
  ['script de contrôle des kits retiré du manifeste', (fs) => majManifeste(fs, (j) => {
    j.ticket.herites = j.ticket.herites.filter((h) => h.path !== 'outils/verifier-kits.mjs');
  }), /héritage absent du manifeste : outils\/verifier-kits\.mjs/],
  ['module d\'un skill déclaré à une version que le dépôt n\'a pas', (fs) => majManifeste(fs, (j) => {
    j.ticket.herites.find((h) => h.path === 'references/agent-tdd-jira/cycle-tdd.md').version = '0.0.1';
  }), /references\/agent-tdd-jira\/cycle-tdd\.md : source introuvable \(specs\/agent-tdd-jira\/modules\/cycle-tdd\/SKILL\.md en version 0\.0\.1 : le dépôt porte agent-tdd-jira [\d.]+, et n'archive pas ses modules\)/],
  ['invariant d\'un autre skill cité sans le nom de son skill', (fs) => {
    const s = fichier(fs, 'modules/documents/SKILL.md');
    s.contenu = s.contenu.replace('(agent-tdd-jira:D10.INV-4)', '(D10.INV-9)');
  }, /modules\/documents\/SKILL\.md : D10\.INV-9 cité, défini ni par l'orchestrateur ni par le socle/],
];
for (const [nom, modifier, motif] of boiteAlteree(S.boite.versions)) {
  test(`lot 4 : transmission de la racine rejetée, ${nom}`, () => {
    attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), modifier)).erreurs, motif);
  });
}

// ---- Lot 5 : champ d'observation, observateurs d'ordre 2 et 3 ----

test('lot 5 : la racine porte le champ d\'observation, son script identique à sa source, et ses observateurs', () => {
  const f = fichiersDe(attendue('ticket-abcde-3620'));
  assert.equal(f.get('outils/champ.mjs'), lireTexte(join(ICI, '..', 'outils', 'champ.mjs')));
  assert.deepStrictEqual(JSON.parse(f.get('manifest.json')).ticket.herites.find((h) => h.path === 'outils/champ.mjs'), { path: 'outils/champ.mjs', from: 'specs/generateur-skill-ticket/outils/champ.mjs', sha256: sha256(f.get('outils/champ.mjs')) });
  const module = f.get('modules/champ/SKILL.md');
  assert.deepStrictEqual(module.split('\n').filter((l) => l.startsWith('## ')), [
    '## 1. Enregistrements', '## 2. Commandes', '## 3. Ratifications', '## 4. Ordres d\'observation', '## 5. Déclencheurs', '## 6. Propagation et escalade', '## 7. Désaccords entre nœuds', '## 8. Ce qui ne se fait pas',
  ]);
  assert.ok(module.includes('node .gemini/skills/ticket-abcde-3620/outils/champ.mjs etat docs/demandes/ABCDE-3620\n'));
  assert.match(module, /Un rouge du cycle TDD n'est pas un écart/);
  const agent = (ordre) => f.get(`agents/ticket-abcde-3620-observateur-${ordre}.md`);
  const outils = (ordre) => /^tools:\n((?: {2}- \S+\n)+)/m.exec(agent(ordre))[1].trim().split('\n').map((l) => l.trim().replace(/^- /, ''));
  for (const ordre of [2, 3]) {
    assert.deepStrictEqual(outils(ordre), ['read_file', 'list_directory', 'glob', 'grep_search', 'run_shell_command'], `ordre ${ordre}`);
    assert.match(agent(ordre), /ta seule écriture est le dépôt de tes observations par `\.gemini\/skills\/ticket-abcde-3620\/outils\/champ\.mjs`/);
    assert.match(agent(ordre), new RegExp(`--auteur ticket-abcde-3620-observateur-${ordre} --ordre ${ordre} `));
    // Chaque dépôt décrit porte sa preuve : le schéma la requiert pour toute observation.
    for (const ligne of agent(ordre).split('\n').filter((l) => l.includes('--verdict'))) assert.match(ligne, /--preuve enregistrements:/, ligne);
  }
  assert.match(agent(2), /jamais une action sur le code/);
  assert.match(agent(3), /Récursion bornée/);
  // Les nœuds lisent le champ dans le skill racine ; aucun ne garde le fichier de retours du lot 3.
  for (const nom of NOMS) {
    const fs = fichiersDe(attendue(nom));
    assert.match(fs.get('SKILL.md'), /## 9\. Champ d'observation\n\nLe champ de l'arbre, `docs\/demandes\/ABCDE-3620\/champ\.jsonl`, reçoit en ajout seul/, nom);
    assert.ok(![...fs.values()].some((c) => c.includes('retours.md')), `${nom} : retours.md cité`);
  }
  for (const nom of NOMS.slice(1)) assert.ok(!fichiersDe(attendue(nom)).has('modules/champ/SKILL.md'), nom);
});

test('lot 5 : le rattachement dit quel critère du parent chaque critère soutient ; les ratifications se déposent dans le champ', () => {
  const r = JSON.parse(fichiersDe(attendue('ticket-abcde-3620')).get('outils/rattachement.json'));
  assert.deepStrictEqual(Object.fromEntries(r.noeuds.map((n) => [n.reference, n.criteres.map((c) => `${c.id}>${c.soutient.join('+')}`).join(' ')])), {
    'ABCDE-3620-1': 'C1>ABCDE-3620:C1 C2>ABCDE-3620:C2 C3>ABCDE-3620:C3 C4>ABCDE-3620:C4 C5>ABCDE-3620:C5',
    'ABCDE-3620-1.1': 'C1>ABCDE-3620-1:C4 C2>ABCDE-3620-1:C3',
    'ABCDE-3620-1.2': 'C1>ABCDE-3620-1:C1 C2>ABCDE-3620-1:C2 C3>ABCDE-3620-1:C3 C4>ABCDE-3620-1:C5',
    'ABCDE-3620-2': 'C1>ABCDE-3620:C5 C2>ABCDE-3620:C5',
  });
  const depot = (nom, noeud, objet) => `node .gemini/skills/ticket-abcde-3620/outils/champ.mjs deposer docs/demandes/ABCDE-3620 retour --noeud ${noeud} --auteur ${nom} --nature ratification --objet "${objet}" --decision ratifié --par "<nom>" --contenu "<sa réponse>"`;
  assert.ok(fichiersDe(attendue('ticket-abcde-3620')).get('SKILL.md').includes(depot('ticket-abcde-3620', 'ABCDE-3620', 'arbre ABCDE-3620')));
  for (const [nom, ref] of [['ticket-abcde-3620-1-1', 'ABCDE-3620-1.1'], ['ticket-abcde-3620-1-2', 'ABCDE-3620-1.2'], ['ticket-abcde-3620-2', 'ABCDE-3620-2']]) {
    assert.ok(fichiersDe(attendue(nom)).get('SKILL.md').includes(depot(nom, ref, ref)), nom);
  }
  assert.doesNotMatch(fichiersDe(attendue('ticket-abcde-3620-1')).get('SKILL.md'), /--nature ratification/);
});

test('lot 5 : un skill racine produit au lot 4 reste vérifiable sans le script du champ ; au lot 5, le script est requis', () => {
  const sansChamp = (lot) => (fs) => {
    fs.splice(fs.findIndex((x) => x.rel === 'outils/champ.mjs'), 1);
    majManifeste(fs, (j) => {
      j.ticket.genere_par = { prototype: 'skill-ticket', lot, fabrique: j.ticket.genere_par.fabrique, orchestrateur: j.ticket.genere_par.orchestrateur };
      j.ticket.herites = j.ticket.herites.filter((h) => h.path !== 'outils/champ.mjs');
    });
    heritageAnterieur(fs);
  };
  assert.deepStrictEqual(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sansChamp(4))).erreurs, []);
  attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sansChamp(5))).erreurs, /héritage absent du manifeste : outils\/champ\.mjs/);
});

test('lot 5 : un ticket sans sous-ticket porte le champ et ses observateurs ; il se ratifie sous sa référence', () => {
  const dossier = temporaire('arbre-seul-');
  const texte = lireTexte(join(EXEMPLE, 'ABCDE-3620-1.1.toml')).replace(/^parent = .*\n/m, '').replace(/^soutient = .*\n/gm, '').replaceAll('ABCDE-3620-1.1', 'ABCDE-3621');
  writeFileSync(join(dossier, 'ABCDE-3621.toml'), texte);
  const { erreurs, skills } = generer({ arbre: dossier, sortie: temporaire('skills-seul-') });
  assert.deepStrictEqual(erreurs, []);
  assert.deepStrictEqual(skills.map((s) => s.nom), ['ticket-abcde-3621']);
  const f = new Map(skills[0].fichiers.map((x) => [x.rel, x.contenu]));
  const herites = JSON.parse(f.get('manifest.json')).ticket.herites;
  const arbre = chargerArbre(dossier);
  assert.deepStrictEqual(herites.find((h) => h.path === 'modules/methode/SKILL.md').sections, sectionsMethode(arbre.racine));
  assert.deepStrictEqual(sectionsMethode(arbre.racine), ['2', '5.1', '5.2', '6', '7.1', '7.2', '8', '11.5']);
  for (const rel of ['modules/champ/SKILL.md', 'outils/champ.mjs', 'agents/ticket-abcde-3621-observateur-2.md', 'agents/ticket-abcde-3621-observateur-3.md', 'agents/ticket-abcde-3621-persistance.md']) assert.ok(f.has(rel), rel);
  assert.ok(f.get('SKILL.md').includes('--noeud ABCDE-3621 --auteur ticket-abcde-3621 --nature ratification --objet "ABCDE-3621" --decision ratifié'));
});

// ---- Lot 6 : vue augmentée ----

test('lot 6 : la racine porte la vue augmentée, son script identique à sa source, et son module', () => {
  const f = fichiersDe(attendue('ticket-abcde-3620'));
  assert.equal(f.get('outils/vue.mjs'), lireTexte(join(ICI, '..', 'outils', 'vue.mjs')));
  assert.deepStrictEqual(JSON.parse(f.get('manifest.json')).ticket.herites.find((h) => h.path === 'outils/vue.mjs'), { path: 'outils/vue.mjs', from: 'specs/generateur-skill-ticket/outils/vue.mjs', sha256: sha256(f.get('outils/vue.mjs')) });
  const module = f.get('modules/vue/SKILL.md');
  assert.deepStrictEqual(module.split('\n').filter((l) => l.startsWith('## ')), ['## 1. Ancres', '## 2. Piles', '## 3. Calques', '## 4. États et marques', '## 5. Commandes', '## 6. Lecteurs', '## 7. Ce qui ne se fait pas']);
  for (const commande of [
    'node .gemini/skills/ticket-abcde-3620/outils/vue.mjs generer docs/demandes/ABCDE-3620\n',
    'node .gemini/skills/ticket-abcde-3620/outils/vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-1.1\n',
    'node .gemini/skills/ticket-abcde-3620/outils/vue.mjs verifier docs/demandes/ABCDE-3620\n',
  ]) assert.ok(module.includes(commande), commande);
  assert.match(module, /Le ticket n'est jamais réécrit par ceux qui l'observent/);
  for (const nom of NOMS.slice(1)) assert.ok(!fichiersDe(attendue(nom)).has('modules/vue/SKILL.md'), nom);
  assert.match(f.get('SKILL.md'), /la vue augmentée de l'arbre \(module `vue`\)/);
});

test('lot 6 : le rattachement porte l\'énoncé de chaque critère des nœuds, celui de leur ticket', () => {
  const r = JSON.parse(fichiersDe(attendue('ticket-abcde-3620')).get('outils/rattachement.json'));
  const arbre = chargerArbre(EXEMPLE);
  for (const n of r.noeuds) {
    const ticket = arbre.parReference.get(n.reference).criteres;
    assert.deepStrictEqual(n.criteres.map((c) => [c.id, c.enonce]), ticket.map((c) => [c.id, c.enonce]), n.reference);
  }
});

test('lot 6 : la racine présente la vue à la ratification de l\'arbre et à la clôture, et la cite dans sa remise ; les observateurs lisent la vue entière', () => {
  const f = fichiersDe(attendue('ticket-abcde-3620'));
  const skill = f.get('SKILL.md');
  const presentation = 'Génère la vue augmentée de l\'arbre, `node .gemini/skills/ticket-abcde-3620/outils/vue.mjs generer docs/demandes/ABCDE-3620`, et invite le développeur à ouvrir `docs/demandes/ABCDE-3620/vue.html` dans son navigateur : ';
  assert.ok(skill.includes(`${presentation}les critères d'acceptation, ceux qui les soutiennent et les scénarios qui les prouvent, encore sans calque. **Point de ratification**`));
  assert.ok(skill.includes(`${presentation}chaque critère d'acceptation avec ses preuves, les désaccords et les décisions. Puis assemble les recensements des kits`));
  assert.match(skill, /la vue finale, `docs\/demandes\/ABCDE-3620\/vue\.html`, s'y cite par son chemin, à jour \(`node \.gemini\/skills\/ticket-abcde-3620\/outils\/vue\.mjs verifier docs\/demandes\/ABCDE-3620`\)/);
  for (const ordre of [2, 3]) {
    const agent = f.get(`agents/ticket-abcde-3620-observateur-${ordre}.md`);
    assert.ok(agent.includes('`node .gemini/skills/ticket-abcde-3620/outils/vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620`'), `ordre ${ordre}`);
    assert.match(agent, /la vue se lit avec `--noeud`, qui n'écrit rien/);
    assert.match(agent, /`\.gemini\/skills\/ticket-abcde-3620\/modules\/vue\/SKILL\.md`/);
    assert.doesNotMatch(agent, /champ\.mjs etat/, 'l\'observateur lit la vue, plus l\'état brut du champ');
  }
  for (const nom of NOMS) {
    const consigne = fichiersDe(attendue(nom)).get('SKILL.md');
    assert.match(consigne, /Le développeur lit la vue entière de l'arbre dans `docs\/demandes\/ABCDE-3620\/vue\.html`, que `node \.gemini\/skills\/ticket-abcde-3620\/outils\/vue\.mjs generer docs\/demandes\/ABCDE-3620` régénère/, nom);
  }
  assert.match(fichiersDe(attendue('ticket-abcde-3620-1')).get('SKILL.md'), /d'après sa vue augmentée, `node \.gemini\/skills\/ticket-abcde-3620\/outils\/vue\.mjs generer docs\/demandes\/ABCDE-3620 --noeud ABCDE-3620-1`/);
});

test('1.0.0 : chaque skill cite generateur-skill-ticket et la version de son manifeste ; un skill racine du générateur exige toute la boîte à outils', () => {
  const { name, version } = JSON.parse(readFileSync(join(ICI, '..', 'manifest.json'), 'utf8'));
  assert.equal(name, 'generateur-skill-ticket');
  for (const nom of NOMS) {
    const f = fichiersDe(attendue(nom));
    assert.deepStrictEqual(JSON.parse(f.get('manifest.json')).ticket.genere_par, { generateur: name, version, fabrique: 'java-angular-postgresql', orchestrateur: S.orchestrateur.version }, nom);
    assert.ok(f.get('SKILL.md').includes(`> Produit par ${name} ${version}, fabrique \`java-angular-postgresql\`, `), nom);
    assert.doesNotMatch(f.get('SKILL.md'), /prototype/, nom);
  }
  for (const rel of BOITE.filter((b) => b.outil).map((b) => b.path)) {
    const sansOutil = (fs) => {
      fs.splice(fs.findIndex((x) => x.rel === rel), 1);
      majManifeste(fs, (j) => {
        j.ticket.herites = j.ticket.herites.filter((h) => h.path !== rel);
      });
    };
    attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sansOutil)).erreurs, new RegExp(`héritage absent du manifeste : ${rel.replace(/\./g, '\\.')}`));
  }
});

test('lot 6 : un skill racine produit au lot 5 reste vérifiable sans le script de la vue ; au lot 6, le script est requis', () => {
  const sansVue = (lot) => (fs) => {
    fs.splice(fs.findIndex((x) => x.rel === 'outils/vue.mjs'), 1);
    majManifeste(fs, (j) => {
      j.ticket.genere_par = { prototype: 'skill-ticket', lot, fabrique: j.ticket.genere_par.fabrique, orchestrateur: j.ticket.genere_par.orchestrateur };
      j.ticket.herites = j.ticket.herites.filter((h) => h.path !== 'outils/vue.mjs');
    });
    heritageAnterieur(fs);
  };
  assert.deepStrictEqual(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sansVue(5))).erreurs, []);
  attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sansVue(6))).erreurs, /héritage absent du manifeste : outils\/vue\.mjs/);
});

// ---- 1.0.1 : les corrections relevées par le bilan ----

const ABCDE_3512 = () => lireTexte(join(ICI, '..', 'exemples', 'ABCDE-3512-skills', 'transmissions', 'ticket-abcde-3512-1.0.0.md'));
const modulesDuSkillRacine = (texte) => citations(texte).filter((c) => c.type === 'module' && c.racine).map((c) => c.nom);

test('1.0.1 : chaque nœud compare le fichier d\'invariants du projet par empreinte, avec le script du skill racine, et ne lit que la copie du projet', () => {
  const racine = fichiersDe(attendue('ticket-abcde-3620'));
  assert.equal(racine.get('outils/invariants.mjs'), lireTexte(join(ICI, '..', 'outils', 'invariants.mjs')));
  assert.deepStrictEqual(JSON.parse(racine.get('manifest.json')).ticket.herites.find((h) => h.path === 'outils/invariants.mjs'), { path: 'outils/invariants.mjs', from: 'specs/generateur-skill-ticket/outils/invariants.mjs', sha256: sha256(racine.get('outils/invariants.mjs')) });
  for (const nom of NOMS) {
    const f = fichiersDe(attendue(nom));
    const consigne = f.get('SKILL.md');
    // Depuis 1.7.0, il n'en lit que ce qu'il applique, par la commande sections.
    assert.ok(extraireSection(consigne, '4').includes(`à l'état sur lequel ce skill a été produit, par empreinte, sans lire la copie que porte le skill : \`node .gemini/skills/ticket-abcde-3620/outils/invariants.mjs comparer ${nom}\`. La copie du projet fait foi : lis-en ce que tu appliques, `), nom);
    assert.match(extraireSection(consigne, '4'), /`node \.gemini\/skills\/ticket-abcde-3620\/outils\/invariants\.mjs sections(?: --couche [a-z]+)* --registre`/, nom);
    assert.doesNotMatch(texteLu(consigne, SECTIONS_LUES), /docs\/c7e\/meso-contrats\.md|copie du projet du fichier d'invariants/, nom);
    // La copie du skill reste dans le skill, sous le contrôle de l'héritage ; aucune consigne ne la fait lire.
    assert.ok(JSON.parse(f.get('manifest.json')).ticket.herites.some((h) => h.path === 'projet/meso-contrats.md'), nom);
    assert.doesNotMatch(texteLu(consigne, SECTIONS_LUES), /projet\/meso-contrats\.md/, nom);
    for (const [rel, texte] of f) if (rel.startsWith('agents/')) assert.doesNotMatch(texte, /projet\/meso-contrats\.md|copie du projet du fichier d'invariants/, `${nom} : ${rel}`);
  }
});

test('1.0.1 : chaque agent de couche porte sa part de la consigne, objectif, critères et composition, sans relire celle de son nœud', () => {
  const feuilles = [...NOMS.slice(2).map((nom) => [nom, fichiersDe(attendue(nom))]), ['ticket-abcde-3512', fichiersDe(ABCDE_3512())]];
  for (const [nom, f] of feuilles) {
    const objectif = extraireSection(f.get('SKILL.md'), '2').split('\n').slice(1).join('\n').trim();
    const agents = [...f].filter(([rel]) => /^agents\/.+-(persistance|back|front)\.md$/.test(rel));
    assert.ok(agents.length > 0, nom);
    for (const [rel, agent] of agents) {
      assert.ok(agent.includes(`Ce qui te concerne de sa consigne est ci-dessous ; le ticket entier est dans \`.gemini/skills/${nom}/ticket.toml\`.\n\n## Objectif et critères\n\n${objectif}\n\nComposition confirmée : `), `${nom} : ${rel}`);
      assert.ok(agent.includes(`dont les contrats sont dans \`.gemini/skills/${nom}/modules/meso-contrats/SKILL.md\``), `${nom} : ${rel}`);
      assert.doesNotMatch(agent, /Commence par lire|`[^`]*\/SKILL\.md` et `|skills\/[^/`]+\/SKILL\.md`/, `${nom} : ${rel} relit la consigne de son nœud`);
    }
  }
});

test('1.0.1 : le module champ-depot pour les nœuds et les agents de couche, le module champ entier pour la racine et les observateurs', () => {
  for (const [texte, prefixe] of [[attendue('ticket-abcde-3620'), 'ticket-abcde-3620'], [ABCDE_3512(), 'ticket-abcde-3512']]) {
    const f = fichiersDe(texte);
    const depot = f.get('modules/champ-depot/SKILL.md');
    assert.deepStrictEqual(depot.split('\n').filter((l) => l.startsWith('## ')), ['## 1. Ce que tu déposes', '## 2. Commandes', '## 3. Règles', '## 4. Attentes du champ'], prefixe);
    assert.match(depot, /^name: champ-depot$/m);
    assert.match(depot, /Les ordres 2 et 3 appartiennent aux observateurs de l'arbre : ni un nœud ni un agent de couche n'y observe\./);
    assert.match(depot, new RegExp(`invoque \`${prefixe}-observateur-2\` par l'outil \`invoke_agent\``));
    for (const ligne of depot.split('\n').filter((l) => l.includes('champ.mjs deposer'))) assert.doesNotMatch(ligne, /--ordre [23]/, ligne);
    for (const ordre of [2, 3]) assert.ok(f.get(`agents/${prefixe}-observateur-${ordre}.md`).includes(`\`.gemini/skills/${prefixe}/modules/champ/SKILL.md\``), `observateur ${ordre}`);
  }
  // La racine lit le module champ ; les autres nœuds et les agents de couche, le module champ-depot.
  assert.deepStrictEqual([...new Set(modulesDuSkillRacine(texteLu(fichiersDe(attendue('ticket-abcde-3620')).get('SKILL.md'), SECTIONS_LUES)))].sort(), ['champ', 'vue']);
  assert.deepStrictEqual([...new Set(modulesDuSkillRacine(texteLu(fichiersDe(ABCDE_3512()).get('SKILL.md'), SECTIONS_LUES)))].sort(), ['champ', 'vue']);
  for (const nom of NOMS.slice(1)) {
    const f = fichiersDe(attendue(nom));
    // Depuis 1.8.0, la garde aussi (module garde).
    assert.deepStrictEqual([...new Set(modulesDuSkillRacine(texteLu(f.get('SKILL.md'), SECTIONS_LUES)))].sort(), ['champ-depot', 'garde', 'vue-noeud'], nom);
    for (const [rel, agent] of [...f].filter(([r]) => r.startsWith('agents/'))) assert.deepStrictEqual([...new Set(modulesDuSkillRacine(texteLu(agent)))].sort(), ['champ-depot', 'garde'], `${nom} : ${rel}`);
  }
  for (const [rel, agent] of [...fichiersDe(ABCDE_3512())].filter(([r]) => /^agents\/.+-(persistance|back|front)\.md$/.test(r))) assert.deepStrictEqual([...new Set(modulesDuSkillRacine(texteLu(agent)))].sort(), ['champ-depot', 'garde'], rel);
});

test('1.8.0 : le module garde pour les nœuds et les agents qui agissent, recopié du module acceptable ; le module acceptable entier pour la racine ; la boîte à outils porte la garde, le noyau commun identique à celui de l\'orchestrateur et le socle de l\'acceptable', () => {
  for (const [texte, prefixe, cle] of [[attendue('ticket-abcde-3620'), 'ticket-abcde-3620', 'ABCDE-3620'], [ABCDE_3512(), 'ticket-abcde-3512', 'ABCDE-3512']]) {
    const f = fichiersDe(texte);
    const acceptable = f.get('modules/acceptable/SKILL.md');
    const garde = f.get('modules/garde/SKILL.md');
    assert.deepStrictEqual(acceptable.split('\n').filter((l) => l.startsWith('## ')), ['## 1. Vérification, au lancement de chaque nœud', '## 2. Confrontation, avant l\'action', '## 3. Réponses du développeur', '## 4. Kits dev et démo, à la clôture', '## 5. Démo', '## 6. Ce qui ne se fait pas'], prefixe);
    for (const s of ['1', '2', '3']) assert.ok(garde.includes(extraireSection(acceptable, s)), `${prefixe} : section ${s} du module acceptable recopiée mot pour mot`);
    assert.deepStrictEqual(garde.split('\n').filter((l) => l.startsWith('## ')), ['## 1. Vérification, au lancement de chaque nœud', '## 2. Confrontation, avant l\'action', '## 3. Réponses du développeur'], prefixe);
    for (const c of [`node .gemini/skills/${prefixe}/outils/acceptable.mjs verifier docs/demandes/${cle}\n`, `node .gemini/skills/${prefixe}/outils/acceptable.mjs kit docs/demandes/${cle} --dev --depot <nom>\n`, `node .gemini/skills/${prefixe}/outils/acceptable.mjs kit docs/demandes/${cle} --demo\n`, `node .gemini/skills/${prefixe}/outils/champ.mjs relever-demo docs/demandes/${cle} --noeud ${cle} --auteur ${prefixe}\n`]) assert.ok(acceptable.includes(c), `${prefixe} : ${c}`);
    assert.match(acceptable, /Seul le développeur répond à un refus, une fois : il lance lui-même la commande, que l'IA ne lance jamais/);
    assert.match(acceptable, /Aucune IA n'applique un kit \(generateur-skill-ticket:D10\.INV-4\)/);
    // La garde et le noyau commun : la copie identique de l'outil du générateur et du noyau de l'orchestrateur.
    assert.equal(f.get('outils/acceptable.mjs'), lireTexte(join(ICI, '..', 'outils', 'acceptable.mjs')));
    assert.equal(f.get('outils/noyau.mjs'), lireTexte(join(RACINE_DEPOT, 'specs', 'orchestrateur-c7e', 'outils', 'noyau.mjs')));
    assert.equal(f.get('socle-acceptable/SKILL.md'), lireTexte(join(RACINE_DEPOT, 'specs', 'socle-acceptable', 'SKILL.md')));
    const herites = JSON.parse(f.get('manifest.json')).ticket.herites;
    assert.deepStrictEqual(herites.find((h) => h.path === 'outils/noyau.mjs'), { path: 'outils/noyau.mjs', from: 'specs/orchestrateur-c7e/outils/noyau.mjs', sha256: sha256(f.get('outils/noyau.mjs')) });
    assert.deepStrictEqual(herites.find((h) => h.path === 'socle-acceptable/SKILL.md'), { path: 'socle-acceptable/SKILL.md', from: 'specs/socle-acceptable/SKILL.md', version: '1.2.0', sha256: sha256(f.get('socle-acceptable/SKILL.md')) });
    // Aucun contexte ne charge le socle de l'acceptable : ni la consigne, ni un module qu'elle cite, ni un agent.
    for (const [rel, contenu] of [...f].filter(([r]) => r === 'SKILL.md' || r.startsWith('agents/'))) assert.ok(!citations(texteLu(contenu, rel === 'SKILL.md' ? SECTIONS_LUES : null)).some((c) => c.type === 'chemin' && c.chemin.includes('socle-acceptable/')), `${prefixe}/${rel}`);
    // Le rédacteur écrit le nettoyage des données de démonstration, sans lequel le kit démo n'est pas complet.
    assert.ok(f.get(`agents/${prefixe}-redacteur.md`).includes(`Invoqué à la clôture, tu écris \`docs/demandes/${cle}/kits/demo/nettoyage.sql\` :`), `${prefixe} : le rédacteur écrit le nettoyage`);
  }
  // Un autre nœud lit le module garde du skill racine, jamais le module acceptable entier.
  const feuille = fichiersDe(attendue('ticket-abcde-3620-2')).get('SKILL.md');
  assert.match(feuille, /\(module `garde` du skill racine, section 1\)/);
  assert.doesNotMatch(feuille, /module `acceptable` du skill racine/);
});

test('1.8.0 : la boîte à outils suit le socle de l\'acceptable qu\'inclut l\'orchestrateur : un autre épinglage, ou aucun, arrête le chargement des sources', () => {
  const orchestrateur = JSON.parse(lireTexte(join(RACINE_DEPOT, 'specs', 'orchestrateur-c7e', 'manifest.json')));
  const autre = { ...orchestrateur, shared: orchestrateur.shared.map((s) => (s.path === 'socle-acceptable/SKILL.md' ? { ...s, version: '1.1.0' } : s)) };
  assert.throws(() => chargerBoite(autre), /l'orchestrateur inclut socle-acceptable 1\.1\.0, le générateur 1\.2\.0 : la garde de l'arbre suit le noyau de l'orchestrateur/);
  const sans = { ...orchestrateur, shared: orchestrateur.shared.filter((s) => s.path !== 'socle-acceptable/SKILL.md') };
  assert.throws(() => chargerBoite(sans), /orchestrateur-c7e n'inclut pas socle-acceptable/);
  assert.equal(chargerBoite(orchestrateur).versions['socle-acceptable'], '1.2.0');
});

test('1.0.1 : la racine fait rédiger les documents de la clé par le sous-agent rédacteur, nommé comme son agent', () => {
  for (const [texte, prefixe] of [[attendue('ticket-abcde-3620'), 'ticket-abcde-3620'], [ABCDE_3512(), 'ticket-abcde-3512']]) {
    const f = fichiersDe(texte);
    const redacteur = `${prefixe}-redacteur`;
    assert.match(f.get(`agents/${redacteur}.md`), new RegExp(`^name: ${redacteur}$`, 'm'));
    assert.ok(f.get('SKILL.md').includes(`par le sous-agent \`${redacteur}\`, puis passe leurs contrôles sans écart`), prefixe);
    assert.match(f.get('modules/documents/SKILL.md'), new RegExp(`^## 4\\. Rédaction, par le sous-agent \`${redacteur}\`$`, 'm'), prefixe);
    // Seule la table des fichiers, que la consigne ne fait pas lire, le décrit encore par son rôle.
    assert.doesNotMatch(texteLu(f.get('SKILL.md'), SECTIONS_LUES), /sous-agent rédacteur/, prefixe);
  }
});

test('1.0.1 : un skill racine produit en 1.0.0 reste vérifiable sans le script des invariants ; en 1.0.1, le script est requis', () => {
  const sansInvariants = (genere) => (fs) => {
    fs.splice(fs.findIndex((x) => x.rel === 'outils/invariants.mjs'), 1);
    majManifeste(fs, (j) => {
      j.ticket.genere_par = genere(j.ticket.genere_par);
      j.ticket.herites = j.ticket.herites.filter((h) => h.path !== 'outils/invariants.mjs');
    });
    heritageAnterieur(fs);
  };
  const version = (v) => (g) => ({ ...g, version: v });
  assert.deepStrictEqual(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sansInvariants(version('1.0.0')))).erreurs, []);
  // Produit par le prototype, au lot 7, il ne l'exigeait pas non plus.
  assert.deepStrictEqual(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sansInvariants((g) => ({ prototype: 'skill-ticket', lot: 7, fabrique: g.fabrique, orchestrateur: g.orchestrateur })))).erreurs, []);
  for (const v of ['1.0.1', '1.1.0', '2.0.0']) attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sansInvariants(version(v)))).erreurs, /héritage absent du manifeste : outils\/invariants\.mjs/);
});

// ---- 1.7.0 : les lectures utiles ----

test('1.7.0 : une feuille et un skill racine produits en 1.6.0 restent vérifiables sans leurs extraits ; en 1.7.0, ils sont requis, mot pour mot', () => {
  assert.equal(EXTRAITS_DEPUIS, '1.7.0');
  const EXTRAITS = /^(socle\/couche-[a-z]+|references\/[a-z]+\/cibles-invariants|references\/agent-tdd-jira\/(parcours-regles-invariants|[a-z-]+-etapes)|references\/analyse-projet\/regles-invariants|references\/sonarqube\/instance-regles-invariants)\.md$/;
  const sansExtraits = (v) => (fs) => {
    for (let k = fs.length - 1; k >= 0; k--) if (EXTRAITS.test(fs[k].rel)) fs.splice(k, 1);
    majManifeste(fs, (j) => {
      j.ticket.genere_par = { ...j.ticket.genere_par, version: v };
      j.ticket.herites = j.ticket.herites.filter((h) => !EXTRAITS.test(h.path));
    });
    heritageAnterieur(fs);
  };
  for (const nom of NOMS) {
    const f = fichiersDe(attendue(nom));
    assert.ok([...f.keys()].some((rel) => EXTRAITS.test(rel)) === (nom !== 'ticket-abcde-3620-1'), `${nom} : ses extraits`);
    assert.deepStrictEqual(verifierTransmission(retoucher(attendue(nom), sansExtraits('1.6.0'))).erreurs, [], nom);
  }
  for (const [nom, absents] of [
    ['ticket-abcde-3620', ['references/agent-tdd-jira/parcours-regles-invariants.md', 'references/agent-tdd-jira/us-criteres-etapes.md', 'references/analyse-projet/regles-invariants.md', 'references/sonarqube/instance-regles-invariants.md']],
    ['ticket-abcde-3620-1-1', ['socle/couche-persistance.md', 'references/java/cibles-invariants.md']],
    ['ticket-abcde-3620-2', ['socle/couche-frontend.md', 'references/angular/cibles-invariants.md']],
  ]) {
    const { erreurs } = verifierTransmission(retoucher(attendue(nom), sansExtraits('1.7.0')));
    for (const rel of absents) attendreEcart(erreurs, new RegExp(`héritage absent du manifeste : ${rel.replace(/[./]/g, '\\$&')}$`));
  }
  // Un extrait altéré se rejette comme une section de la méthode altérée (H3).
  const altere = (fs) => {
    const f = fichier(fs, 'socle/couche-persistance.md');
    f.contenu = f.contenu.replace('ni en JSON, ni en Java, ni en base', 'ni en JSON, ni en Java');
  };
  attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620-1-1'), altere)).erreurs, /section § 5 de socle\/couche-persistance\.md omise ou altérée/);
});

test('1.7.0 : chaque extrait, d\'une feuille ou de la boîte à outils, porte les sections qu\'applique son lecteur, et rien d\'autre', () => {
  const titres = (texte) => texte.split('\n').filter((l) => /^## \d+\./.test(l));
  const attendus = {
    'ticket-abcde-3620-1-1': {
      'socle/couche-persistance.md': ['## 1. Vue d\'ensemble', '## 5. SC3 : formats de données et pagination'],
      'references/java/cibles-invariants.md': ['## 3. Versions cibles', '## 10. Invariants'],
    },
    'ticket-abcde-3620-1-2': {
      'socle/couche-backend.md': ['## 1. Vue d\'ensemble', '## 3. SC1 : contrat d\'API', '## 4. SC2 : erreurs', '## 5. SC3 : formats de données et pagination', '## 6. SC4 : sécurité de la frontière', '## 7. SC5 : traçabilité', '## 8. SC6 : accessibilité et messages', '## 9. SC7 : événements temps réel'],
    },
    'ticket-abcde-3620-2': {
      'socle/couche-frontend.md': ['## 1. Vue d\'ensemble', '## 3. SC1 : contrat d\'API', '## 4. SC2 : erreurs', '## 5. SC3 : formats de données et pagination', '## 6. SC4 : sécurité de la frontière', '## 7. SC5 : traçabilité', '## 8. SC6 : accessibilité et messages', '## 9. SC7 : événements temps réel'],
      'references/angular/cibles-invariants.md': ['## 3. Versions cibles', '## 10. Invariants'],
    },
    'ticket-abcde-3620': {
      'references/agent-tdd-jira/parcours-regles-invariants.md': ['## 2. Parcours et points de validation', '## 7. Règles globales', '## 9. Invariants'],
      'references/agent-tdd-jira/ingestion-jira-etapes.md': ['## 2. Enregistrer la page (consigne pour le développeur)', '## 3. Script d\'extraction', '## 4. Schéma de `demande.json` (version 1, point E1)', '## 5. Images et pièces jointes', '## 6. Résumé à confirmer (V1, D1.INV-2)'],
      'references/agent-tdd-jira/us-criteres-etapes.md': ['## 1. Trouver les US et les CA dans la demande', '## 2. Identifiants (D10.INV-1)', '## 3. Fichier `docs/demandes/<CLÉ>/us.md`', '## 4. Contrôles avant V2 (D10.INV-2 à D10.INV-4)', '## 5. Déclinaison en scénarios (D10.INV-5)', '## 6. Prêt pour la réalisation (D10.INV-6)'],
      'references/agent-tdd-jira/analyse-demande-etapes.md': ['## 2. Exigences (D2.INV-1)', '## 3. Lire les commentaires', '## 4. Questions', '## 5. Scénarios Gherkin (D2.INV-3)', '## 6. Scénarios proposés (D2.INV-4)'],
      'references/analyse-projet/regles-invariants.md': ['## 7. Règles globales', '## 9. Invariants'],
      'references/sonarqube/instance-regles-invariants.md': ['## 3. Instance ciblée', '## 8. Règles globales', '## 10. Invariants'],
    },
  };
  for (const [nom, extraits] of Object.entries(attendus)) {
    const f = fichiersDe(attendue(nom));
    for (const [rel, liste] of Object.entries(extraits)) {
      assert.deepStrictEqual(titres(f.get(rel)), liste, `${nom} : ${rel}`);
      assert.match(f.get(rel), /^# Extrait de [a-z0-9-]+ \d+\.\d+\.\d+, (point d'entrée|module `[a-z-]+`) : § /, `${nom} : ${rel}`);
    }
  }
  // Le script de contrôle des US reste hors des étapes du rédacteur, qui le lance sans le lire.
  assert.ok(!fichiersDe(attendue('ticket-abcde-3620')).get('references/agent-tdd-jira/us-criteres-etapes.md').includes('## 7. Contrôler par script'));
});

test('1.7.0 : chaque agent de couche lit les sections et les scénarios de sa couche, sans le registre ; sa session, ceux de toutes ses couches, avec le registre', () => {
  const f = fichiersDe(ABCDE_3512());
  const outil = (nom) => `node .gemini/skills/ticket-abcde-3512/outils/${nom}`;
  const cas = '--cas @ABCDE-3512-CA01,@ABCDE-3512-CA02,@ABCDE-3512-CA03,@ABCDE-3512-CA04,@ABCDE-3512-CA05,@ABCDE-3512-CA06';
  const lectures = (texte) => [...texte.matchAll(/`(node [^`]*(?:invariants\.mjs sections|verifier-documents\.mjs scenarios)[^`]*)`/g)].map((m) => m[1]);
  const attendues = {
    'SKILL.md': [`${outil('invariants.mjs')} sections --couche persistance --couche backend --couche frontend --registre`, `${outil('verifier-documents.mjs')} scenarios docs/demandes/ABCDE-3512/ABCDE-3512.feature ${cas} --couches @back,@front`],
    'agents/ticket-abcde-3512-persistance.md': [`${outil('verifier-documents.mjs')} scenarios docs/demandes/ABCDE-3512/ABCDE-3512.feature ${cas} --couches @back`, `${outil('invariants.mjs')} sections --couche persistance`],
    'agents/ticket-abcde-3512-back.md': [`${outil('verifier-documents.mjs')} scenarios docs/demandes/ABCDE-3512/ABCDE-3512.feature ${cas} --couches @back`, `${outil('invariants.mjs')} sections --couche backend`],
    'agents/ticket-abcde-3512-front.md': [`${outil('verifier-documents.mjs')} scenarios docs/demandes/ABCDE-3512/ABCDE-3512.feature ${cas} --couches @front`, `${outil('invariants.mjs')} sections --couche frontend`],
  };
  for (const [rel, liste] of Object.entries(attendues)) assert.deepStrictEqual([...new Set(lectures(rel === 'SKILL.md' ? texteLu(f.get(rel), SECTIONS_LUES) : f.get(rel)))], liste, rel);
  // Chaque agent cite l'extrait du socle de sa couche et celui de son référentiel, jamais la copie entière.
  for (const [agent, couche, pile] of [['persistance', 'persistance', 'java'], ['back', 'backend', 'java'], ['front', 'frontend', 'angular']]) {
    const texte = f.get(`agents/ticket-abcde-3512-${agent}.md`);
    assert.ok(texte.includes(`\`.gemini/skills/ticket-abcde-3512/socle/couche-${couche}.md\``) && texte.includes(`\`.gemini/skills/ticket-abcde-3512/references/${pile}/cibles-invariants.md\``), agent);
    assert.doesNotMatch(texte, /`[^`]*(socle\/SKILL\.md|references\/(java|angular)\.md|\.feature)`/, agent);
  }
});

// ---- 1.1.0 : arbre des commits et apprentissage permanent ----

let generationAvecPlan;
const avecPlan = () => {
  if (!generationAvecPlan) {
    const sortie = temporaire('skills-plan-');
    const r = generer({ arbre: arbreAvecPlan(), sortie });
    assert.deepStrictEqual(r.erreurs, []);
    generationAvecPlan = (nom) => fichiersDe(lireTexte(join(sortie, 'transmissions', `${nom}-1.0.0.md`)));
  }
  return generationAvecPlan;
};

test('1.1.0 : la consigne et les agents d\'une tâche portent son plan de commits et les lignes Tâche, Scénario et Thème', () => {
  const f = avecPlan()('ticket-abcde-3620-1-2');
  const consigne = f.get('SKILL.md');
  const transformation = extraireSection(consigne, '7');
  assert.match(transformation, /\*\*Plan des commits de la tâche\*\*, sur la branche de ABCDE-3620, dans le dépôt de l'application de chaque couche :\n\n\| Commit \| Thème \| Scénario \| Résumé \|\n/);
  for (const [id, theme, scenario, resume] of PLAN['ABCDE-3620-1.2']) {
    const titre = SCENARIOS.find((x) => x[0] === scenario)[1];
    assert.ok(transformation.includes(`| ${id} | ${theme} | ABCDE-3620-${scenario} : ${titre} | ${resume} |`), id);
  }
  const lignes = 'son corps porte les lignes `Tâche : ABCDE-3620-1.2`, `Scénario : ABCDE-3620-Snn` pour un commit de scénario, et `Thème : <thème>`, celles de son commit planifié';
  assert.ok(transformation.includes(lignes));
  const agent = f.get('agents/ticket-abcde-3620-1-2-back.md');
  assert.match(agent, /\n## Commits planifiés de la tâche\n\n\| Commit \| Thème \| Scénario \| Résumé \|\n/);
  assert.equal(agent.split(lignes).length - 1, 2, 'au commit de chaque scénario et dans les règles');
  assert.doesNotMatch(consigne + agent, /Sous-ticket : /);
  // 1.1.1 : la consigne d'une tâche ne renvoie à aucun module que l'arbre n'a pas.
  assert.ok(transformation.includes('se disent au développeur, et la clôture de la racine les relève dans l\'apprentissage du ticket.'));
  assert.doesNotMatch(consigne + agent, /module `apprentissage`/);
  // Sans plan, un arbre d'avant la 1.1.0 : la seule ligne « Tâche », et aucun plan.
  const sansPlan = fichiersDe(attendue('ticket-abcde-3620-1-2'));
  assert.ok(sansPlan.get('SKILL.md').includes('son corps porte la ligne `Tâche : ABCDE-3620-1.2`'));
  assert.doesNotMatch(sansPlan.get('SKILL.md') + sansPlan.get('agents/ticket-abcde-3620-1-2-back.md'), /Plan des commits|Commits planifiés|Sous-ticket : /);
});

test('1.1.0 : le rattachement porte les scénarios déclarés et le plan ; le module documents les impose au rédacteur', () => {
  const racine = avecPlan()('ticket-abcde-3620');
  const r = JSON.parse(racine.get('outils/rattachement.json'));
  assert.deepStrictEqual(r.scenarios, [
    { id: 'ABCDE-3620-S01', titre: SCENARIOS[0][1], ca: ['ABCDE-3620-CA01'] },
    { id: 'ABCDE-3620-S02', titre: SCENARIOS[1][1], ca: ['ABCDE-3620-CA02', 'ABCDE-3620-CA04'] },
    { id: 'ABCDE-3620-S03', titre: SCENARIOS[2][1], ca: ['ABCDE-3620-CA03'] },
    { id: 'ABCDE-3620-S04', titre: SCENARIOS[3][1], ca: ['ABCDE-3620-CA05'] },
  ]);
  assert.equal(r.plan.length, 7);
  assert.deepStrictEqual(r.plan[0], { tache: 'ABCDE-3620-1.1', commit: 'K1', theme: 'persistance', scenario: 'ABCDE-3620-S02' });
  const documents = racine.get('modules/documents/SKILL.md');
  assert.match(documents, /Les scénarios de l'US sont ceux que l'arbre déclare, et que son plan de commits réalise/);
  assert.ok(documents.includes('| `@ABCDE-3620-S02` | Vue résumée : sans les lignes, avec la date-heure de la dernière | `@ABCDE-3620-CA02`, `@ABCDE-3620-CA04` |'));
  const sansPlan = JSON.parse(fichiersDe(attendue('ticket-abcde-3620')).get('outils/rattachement.json'));
  assert.equal(sansPlan.scenarios, undefined);
  assert.equal(sansPlan.plan, undefined);
});

test('1.1.0 : un skill racine produit en 1.0.1 reste vérifiable sans le script d\'apprentissage ; en 1.1.0, le script est requis', () => {
  const sans = (version) => (fs) => {
    fs.splice(fs.findIndex((x) => x.rel === 'outils/apprentissage.mjs'), 1);
    majManifeste(fs, (j) => {
      j.ticket.genere_par = { ...j.ticket.genere_par, version };
      j.ticket.herites = j.ticket.herites.filter((h) => h.path !== 'outils/apprentissage.mjs');
    });
    heritageAnterieur(fs);
  };
  assert.ok(fichiersDe(attendue('ticket-abcde-3620')).has('outils/apprentissage.mjs'));
  assert.deepStrictEqual(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sans('1.0.1'))).erreurs, []);
  for (const v of ['1.1.0', '1.2.0']) attendreEcart(verifierTransmission(retoucher(attendue('ticket-abcde-3620'), sans(v))).erreurs, /héritage absent du manifeste : outils\/apprentissage\.mjs/);
});

test('1.1.0 : la clôture de la racine verse l\'apprentissage au registre et présente les propositions au développeur', () => {
  const cloture = (f) => extraireSection(f.get('SKILL.md'), '7');
  const outil = 'node .gemini/skills/ticket-abcde-3620/outils/apprentissage.mjs';
  for (const [f, origine] of [[avecPlan()('ticket-abcde-3620'), 'des écarts entre le plan des commits et la branche'], [fichiersDe(attendue('ticket-abcde-3620')), 'de ce que le relevé porte déjà']]) {
    const texte = cloture(f);
    assert.ok(texte.includes(`\`${outil} clore ABCDE-3620\` verse au registre du projet la remontée des preuves, tirée du champ et ${origine}, chaque entrée à sa profondeur CRI`), origine);
    assert.ok(texte.includes(`\`${outil} registre proposer\``));
    assert.ok(texte.includes(`\`${outil} registre decider <n> --decision retenue|refusee --par <nom> --raison <texte>\``));
    assert.match(texte, /Rien n'entre dans le référentiel ni dans les consignes sans sa décision, et c'est lui qui le fait \(D6\.INV-2\)\./);
  }
  for (const nom of NOMS.slice(1)) assert.doesNotMatch(fichiersDe(attendue(nom)).get('SKILL.md'), /apprentissage\.mjs/, nom);
});

// ---- 1.1.1 : correctif ----

test('1.1.1 : un scénario qui dit ses couches les porte au rattachement, avec leurs étiquettes, et dans la table du module documents', () => {
  const sortie = temporaire('skills-couches-');
  const scenarios = SCENARIOS.map(([id, titre, prouve]) => [id, titre, prouve, { S02: ['persistance', 'backend'], S04: ['backend', 'frontend'] }[id]]);
  assert.deepStrictEqual(generer({ arbre: arbreAvecPlan({ scenarios }), sortie }).erreurs, []);
  const racine = fichiersDe(lireTexte(join(sortie, 'transmissions', 'ticket-abcde-3620-1.0.0.md')));
  const r = JSON.parse(racine.get('outils/rattachement.json'));
  assert.deepStrictEqual(r.scenarios.map((x) => [x.id, x.couches, x.etiquettes]), [
    ['ABCDE-3620-S01', undefined, undefined],
    ['ABCDE-3620-S02', ['persistance', 'backend'], ['@back']],
    ['ABCDE-3620-S03', undefined, undefined],
    ['ABCDE-3620-S04', ['backend', 'frontend'], ['@back', '@front']],
  ]);
  const documents = racine.get('modules/documents/SKILL.md');
  assert.match(documents, /chacun avec les critères d'acceptation qu'il éprouve et les étiquettes des couches qu'il touche, quand l'arbre les dit\./);
  assert.ok(documents.includes('| `@ABCDE-3620-S04` | Lignes et résumé tenus à jour en temps réel | `@ABCDE-3620-CA05` | `@back`, `@front` |'));
  assert.ok(documents.includes('| `@ABCDE-3620-S01` | Sans paramètre, la commande est servie inchangée | `@ABCDE-3620-CA01` | — |'));
  // Sans couches, ni colonne ni étiquettes : le rattachement de la 1.1.0.
  assert.doesNotMatch(avecPlan()('ticket-abcde-3620').get('modules/documents/SKILL.md'), /\| Couches \|/);
});

test('1.1.1 : un ticket sans sous-ticket verse aussi son apprentissage à sa clôture, après la campagne d\'Agent2Test, et ne le commite pas', () => {
  const unSeul = fichiersDe(lireTexte(join(ICI, '..', 'exemples', 'ABCDE-3512-skills', 'transmissions', 'ticket-abcde-3512-1.0.0.md'))).get('SKILL.md');
  const remise = extraireSection(unSeul, '8');
  const outil = 'node .gemini/skills/ticket-abcde-3512/outils/apprentissage.mjs';
  for (const commande of ['clore ABCDE-3512', 'registre proposer', 'registre decider <n> --decision retenue|refusee --par <nom> --raison <texte>']) assert.ok(remise.includes(`\`${outil} ${commande}\``), commande);
  assert.equal(unSeul.split('apprentissage.mjs clore').length - 1, 1, 'une seule clôture d\'apprentissage');
  // Dans l'ordre : la remise à Agent2Test, l'apprentissage, puis le ticket clos.
  const ou = (motif) => remise.search(motif);
  assert.ok(ou(/Donne au développeur la remise à Agent2Test/) < ou(/Enfin, l'apprentissage du ticket/));
  assert.ok(ou(/Enfin, l'apprentissage du ticket/) < ou(/Le ticket est alors clos/));
  // Dans un ticket seul comme à la racine d'un arbre : après le contrôle des kits et l'ouverture de la campagne,
  // qu'un registre suivi et modifié rendrait périmée ; relevé et registre se commitent ensuite, par le développeur.
  for (const texte of [remise, extraireSection(fichiersDe(attendue('ticket-abcde-3620')).get('SKILL.md'), '7')]) {
    assert.match(texte, /une fois les kits contrôlés sans écart et la campagne d'Agent2Test ouverte, ou le développeur ayant dit qu'il n'en ouvre pas/);
    assert.match(texte, /modifié avant l'ouverture de la campagne, il rendrait la remise périmée \(agent2test, module echange, § 4\)/);
    assert.match(texte, /se commitent après la campagne, par le développeur, avec le dossier du ticket ; ce skill ne les commite pas\./);
  }
});

// ---- Ligne de commande et installateur ----

test('ligne de commande : generer, puis verifier, codes de sortie', () => {
  const sortie = temporaire('skills-cli-');
  const g = lancer('generer', EXEMPLE, '--sortie', sortie);
  assert.equal(g.status, 0, g.stderr);
  assert.match(g.stdout, new RegExp(`5 skills de ticket dans .* orchestrateur-c7e \\d+\\.\\d+\\.\\d+ \\(${S.orchestrateur.invariants.length} invariants\\)`));
  const v = lancer('verifier', join(sortie, 'transmissions'));
  assert.equal(v.status, 0, v.stderr);
  assert.equal(v.stdout.trim().split('\n').length, 5);
  const fausse = join(sortie, 'fausse.md');
  writeFileSync(fausse, retoucher(attendue('ticket-abcde-3620'), (fs) => {
    const m = fichier(fs, 'modules/invariants/SKILL.md');
    m.contenu = m.contenu.split('\n').filter((l) => !l.startsWith('- **D6.INV-3** :')).join('\n');
  }));
  const r = lancer('verifier', fausse);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /invariant omis ou altéré : D6\.INV-3/);
  assert.equal(lancer('generer', EXEMPLE).status, 2);
  assert.equal(lancer('generer', EXEMPLE, '--sortie', sortie, '--fabrique', 'cobol').status, 2);
  assert.equal(lancer('inconnue').status, 2);
});

// Dans un dépôt de tickets : l'installateur du dépôt n'installe qu'en un tel dépôt au niveau d'un projet
// (orchestrateur-c7e:D14.INV-1).
test("l'installateur du dépôt accepte chaque transmission produite", () => {
  const { projet: workspace } = depotDeTickets(join(temporaire('workspace-'), 'tickets'));
  for (const nom of NOMS) {
    const r = spawnSync(process.execPath, [INSTALLATEUR, join(ATTENDUES, `${nom}-1.0.0.md`), '--workspace', workspace], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${nom} : ${r.stderr}`);
    assert.ok(existsSync(join(workspace, '.gemini', 'skills', nom, 'integrite.sha256')), nom);
  }
  rmSync(dirname(workspace), { recursive: true, force: true });
});

// ---- D11 : observateur extérieur ----

test('D11 : deux modèles nommés : l\'observateur d\'ordre 3 de la racine porte le sien dans son en-tête, les manifestes de l\'arbre les deux, tout autre agent garde la session ; un modèle d\'observateur sans session, égal à elle ou mal formé est refusé, sans rien écrire', () => {
  const modeles = { session: 'gemini-3-pro-preview', observateur: 'gemini-3-flash-preview' };
  const r = generer({ arbre: EXEMPLE, sortie: temporaire('modeles-'), modeles });
  assert.deepStrictEqual(r.erreurs, []);
  const racine = fichiersDe(readFileSync(r.skills[0].transmission, 'utf8'));
  const o3 = racine.get('agents/ticket-abcde-3620-observateur-3.md');
  assert.match(o3, /^---\n[\s\S]*\nmodel: gemini-3-flash-preview\n---\n/);
  assert.match(o3, /Tu tournes sur gemini-3-flash-preview, un autre modèle que celui de la session, gemini-3-pro-preview/);
  for (const [rel, contenu] of racine) if (rel.startsWith('agents/') && !rel.endsWith('-observateur-3.md')) assert.doesNotMatch(contenu, /^model:/m, rel);
  for (const s of r.skills) {
    const f = fichiersDe(readFileSync(s.transmission, 'utf8'));
    assert.deepStrictEqual(JSON.parse(f.get('manifest.json')).ticket.modeles, modeles, s.nom);
    assert.deepStrictEqual(verifierTransmission(readFileSync(s.transmission, 'utf8')).erreurs, [], s.nom);
  }
  // La session seule : les sessions sur son modèle, l'ordre 3 aussi, intérieur.
  const seule = generer({ arbre: EXEMPLE, sortie: temporaire('session-'), modeles: { session: 'gemini-3-pro-preview' } });
  assert.deepStrictEqual(seule.erreurs, []);
  const racine2 = fichiersDe(readFileSync(seule.skills[0].transmission, 'utf8'));
  assert.doesNotMatch(racine2.get('agents/ticket-abcde-3620-observateur-3.md'), /^model:|Tu tournes sur/m);
  assert.deepStrictEqual(JSON.parse(racine2.get('manifest.json')).ticket.modeles, { session: 'gemini-3-pro-preview' });
  for (const [m, motif] of [
    [{ observateur: 'gemini-3-flash-preview' }, /--modele-observateur demande --modele-session/],
    [{ session: 'gemini-3-pro-preview', observateur: 'gemini-3-pro-preview' }, /--modele-observateur gemini-3-pro-preview : celui de la session/],
    [{ session: 'gemini 3', observateur: 'gemini-3-flash-preview' }, /--modele-session « gemini 3 » : un nom de modèle/],
    [{ session: 'gemini-3-pro-preview', observateur: '-x' }, /--modele-observateur « -x » : un nom de modèle/],
  ]) {
    const sortie = join(temporaire('refus-'), 'sortie');
    attendreEcart(generer({ arbre: EXEMPLE, sortie, modeles: m }).erreurs, motif);
    assert.equal(existsSync(sortie), false, 'rien n\'est écrit');
  }
  const cli = lancer('generer', EXEMPLE, '--sortie', temporaire('cli-'), '--modele-session', 'gemini-3-pro-preview', '--modele-observateur', 'gemini-3-flash-preview');
  assert.equal(cli.status, 0, cli.stderr);
  assert.match(cli.stdout, /^modèles : sessions sur gemini-3-pro-preview, observateur d'ordre 3 sur gemini-3-flash-preview$/m);
  const ko = lancer('generer', EXEMPLE, '--sortie', temporaire('cli-'), '--modele-observateur', 'gemini-3-flash-preview');
  assert.equal(ko.status, 1);
  assert.match(ko.stderr, /--modele-observateur demande --modele-session/);
});
