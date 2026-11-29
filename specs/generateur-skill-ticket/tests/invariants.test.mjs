// Recette du script des invariants (generateur-skill-ticket 1.0.1) : livré dans le skill racine, il compare
// le fichier d'invariants du projet à l'état sur lequel le skill d'un nœud a été produit, par empreinte,
// sans que le nœud lise la copie du skill. Copies identiques, fins de ligne CRLF comprises : code 0.
// Copie du projet différente, avec ses sections et leurs lignes ; absente, avec la copie qui en tient
// lieu ; copie du skill altérée : code 1. Usage incorrect : code 2. Depuis 1.7.0, il donne aussi de la
// copie du projet ce qu'un contexte applique : les sections de ses couches, les transverses et, pour une
// session, le modèle du registre des écarts ; la copie entière, avec un avertissement, si une section manque.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { relire } from '../../../tools/bundle.mjs';
import { lireTexte } from '../outils/referentiel.mjs';
import { SECTIONS_PAR_COUCHE, SECTIONS_TRANSVERSES, comparer, differences, extraireSections, principal, sectionsVoulues } from '../outils/invariants.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const OUTIL = join(ICI, '..', 'outils', 'invariants.mjs');
const TRANSMISSION = join(ICI, '..', 'exemples', 'ABCDE-3512-skills', 'transmissions', 'ticket-abcde-3512-1.0.0.md');
const SKILL = 'ticket-abcde-3512';

/** Workspace temporaire où le skill du ticket ABCDE-3512 est écrit tel que sa transmission le donne. */
function workspace() {
  const ws = mkdtempSync(join(tmpdir(), 'invariants-'));
  for (const f of relire(lireTexte(TRANSMISSION)).fichiers) {
    const chemin = join(ws, '.gemini', 'skills', SKILL, ...f.rel.split('/'));
    mkdirSync(dirname(chemin), { recursive: true });
    writeFileSync(chemin, f.contenu);
  }
  mkdirSync(join(ws, 'docs', 'c7e'), { recursive: true });
  return ws;
}
const copieDuSkill = (ws) => lireTexte(join(ws, '.gemini', 'skills', SKILL, 'projet', 'meso-contrats.md'));
const dans = (ws) => ({ skill: SKILL, projet: join(ws, 'docs', 'c7e', 'meso-contrats.md'), skills: join(ws, '.gemini', 'skills') });

test('invariants : copies identiques, code 0 ; seule la copie du projet est à lire, et les valeurs ADAPTER restées sont signalées', () => {
  const ws = workspace();
  writeFileSync(join(ws, 'docs', 'c7e', 'meso-contrats.md'), copieDuSkill(ws));
  const r = comparer(dans(ws));
  assert.equal(r.code, 0, r.lignes.join('\n'));
  assert.match(r.lignes[0], /^invariants du projet identiques à ceux sur lesquels ticket-abcde-3512 a été produit \(sha256 [0-9a-f]{12}\) : .*meso-contrats\.md fait foi ; lis-en ce que tu appliques, par la commande sections$/);
  assert.match(r.lignes.at(-1), /^valeurs ADAPTER restées dans .*, à signaler, jamais devinées : .*§ 6\. Exclusions et périmètre/);
});

test('invariants : une copie du projet en fins de ligne CRLF reste identique', () => {
  const ws = workspace();
  writeFileSync(join(ws, 'docs', 'c7e', 'meso-contrats.md'), copieDuSkill(ws).replace(/\n/g, '\r\n'));
  assert.equal(comparer(dans(ws)).code, 0);
});

test('invariants : copie du projet différente, code 1, avec les sections qui diffèrent et leurs lignes', () => {
  const ws = workspace();
  const skill = copieDuSkill(ws);
  const ligne = skill.split('\n').find((l) => l.startsWith('- ') && l.includes('rollback'));
  assert.ok(ligne, 'une règle de rollback dans le modèle');
  const projet = `${skill.replace(ligne, `${ligne} Revue obligatoire.`).replace(/\n## 7\. [\s\S]*?(?=\n## 8\. )/, '').replace(/\n*$/, '')}\n\n## 9. Contrats propres au projet\n\n- Toute table porte une clé technique.\n`;
  writeFileSync(join(ws, 'docs', 'c7e', 'meso-contrats.md'), projet);
  const r = comparer(dans(ws));
  assert.equal(r.code, 1);
  assert.match(r.lignes[0], /^invariants du projet différents de ceux sur lesquels ticket-abcde-3512 a été produit : .* fait foi ; 3 sections diffèrent, à dire au développeur avant tout le reste$/);
  const texte = r.lignes.join('\n');
  assert.match(texte, /\n {2}§ 1\. Contrats de persistance[^\n]* : modifiée\n {4}\+ [^\n]*Revue obligatoire\.\n {4}- /);
  assert.match(texte, /\n {2}§ 9\. Contrats propres au projet : ajoutée\n {4}\+ - Toute table porte une clé technique\./);
  assert.match(texte, /\n {2}§ 7\. Registre des écarts : modèle : retirée\n/);
  assert.deepStrictEqual(differences(skill, skill), []);
});

test('invariants : copie du projet absente, code 1, avec la copie du skill qui en tient lieu', () => {
  const ws = workspace();
  const r = comparer(dans(ws));
  assert.equal(r.code, 1);
  assert.match(r.lignes[0], /^copie du projet absente : .*meso-contrats\.md ; signale-le au développeur, et lis à sa place .*ticket-abcde-3512.projet.meso-contrats\.md, l'état sur lequel ticket-abcde-3512 a été produit$/);
});

test('invariants : copie du skill altérée, code 1, avant toute comparaison', () => {
  const ws = workspace();
  writeFileSync(join(ws, '.gemini', 'skills', SKILL, 'projet', 'meso-contrats.md'), `${copieDuSkill(ws)}\n- ajout clandestin\n`);
  writeFileSync(join(ws, 'docs', 'c7e', 'meso-contrats.md'), copieDuSkill(ws));
  const r = comparer(dans(ws));
  assert.equal(r.code, 1);
  assert.match(r.lignes[0], /^copie du skill altérée : .* n'a plus l'empreinte que déclare le manifeste de ticket-abcde-3512/);
});

test('invariants : ligne de commande, depuis la racine du projet ; codes de sortie', () => {
  const ws = workspace();
  writeFileSync(join(ws, 'docs', 'c7e', 'meso-contrats.md'), copieDuSkill(ws));
  const r = spawnSync(process.execPath, [OUTIL, 'comparer', SKILL], { cwd: ws, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^invariants du projet identiques/);
  const absent = spawnSync(process.execPath, [OUTIL, 'comparer', SKILL, '--projet', 'docs/c7e/absent.md'], { cwd: ws, encoding: 'utf8' });
  assert.equal(absent.status, 1);
  assert.match(absent.stderr, /^copie du projet absente : docs\/c7e\/absent\.md/);
  const muet = () => {};
  for (const args of [[], ['comparer'], ['comparer', SKILL, 'autre'], ['verifier', SKILL], ['comparer', SKILL, '--inconnue', 'x'], ['comparer', SKILL, '--projet']]) {
    assert.equal(principal(args, muet, muet), 2, args.join(' '));
  }
  assert.equal(principal(['comparer', 'ticket-inconnu', '--skills', join(ws, '.gemini', 'skills')], muet, muet), 1);
});

// ---- 1.7.0 : ce qu'un contexte applique de la copie du projet ----

const numeros = (texte) => [...texte.matchAll(/^## (\d+)\./gm)].map((m) => m[1]);

test('1.7.0 : sections d\'une couche, transverses toujours, modèle du registre pour une session ; mot pour mot, dans l\'ordre du fichier', () => {
  const ws = workspace();
  const copie = copieDuSkill(ws);
  const entete = copie.split(/^(?=## )/m)[0];
  const section = (n) => copie.split(/^(?=## )/m).find((p) => p.startsWith(`## ${n}.`)).replace(/\n*$/, '');
  assert.deepStrictEqual(SECTIONS_PAR_COUCHE, { persistance: ['1'], backend: ['2', '3'], frontend: ['2', '4'] });
  assert.deepStrictEqual(SECTIONS_TRANSVERSES, ['5', '6']);
  for (const [options, attendu] of [
    [{ couches: ['persistance'] }, ['1', '5', '6']],
    [{ couches: ['backend'] }, ['2', '3', '5', '6']],
    [{ couches: ['frontend'] }, ['2', '4', '5', '6']],
    [{}, ['5', '6']],
    [{ registre: true }, ['5', '6', '7']],
    [{ couches: ['frontend', 'persistance'], registre: true }, ['1', '2', '4', '5', '6', '7']],
  ]) {
    assert.deepStrictEqual(sectionsVoulues(options), attendu, JSON.stringify(options));
    const { texte, manquantes } = extraireSections(copie, options);
    assert.deepStrictEqual(manquantes, []);
    assert.deepStrictEqual(numeros(texte), attendu, JSON.stringify(options));
    assert.ok(texte.startsWith(entete), 'l\'en-tête de la copie vient en tête');
    for (const n of attendu) assert.ok(texte.includes(section(n)), `§ ${n} mot pour mot`);
  }
  // Toutes les couches et le registre : la copie entière, sans sa section 8, l'acceptable de l'orchestrateur, que les
  // skills de ticket n'appliquent pas avant l'acceptable du générateur (D10, depuis 1.7.2).
  assert.deepStrictEqual(numeros(copie), ['1', '2', '3', '4', '5', '6', '7', '8']);
  assert.equal(extraireSections(copie, { couches: ['persistance', 'backend', 'frontend'], registre: true }).texte, copie.replace(/\n## 8\. [\s\S]*$/, '').replace(/\n*$/, '\n'));
  // Fins de ligne CRLF admises ; une couche inconnue ne retient rien de plus.
  assert.equal(extraireSections(copie.replace(/\n/g, '\r\n'), { couches: ['backend'] }).texte, extraireSections(copie, { couches: ['backend'] }).texte);
  assert.deepStrictEqual(numeros(extraireSections(copie, { couches: ['batch'] }).texte), ['5', '6']);
});

test('1.7.0 : une copie du projet qui n\'a plus une section du modèle se lit en entier, avec un avertissement', () => {
  const ws = workspace();
  const copie = copieDuSkill(ws).replace(/^## 3\. /m, '## Contrats back sans numéro\n\n## 30. ');
  const r = extraireSections(copie, { couches: ['backend'] });
  assert.deepStrictEqual(r.manquantes, ['3']);
  assert.equal(r.texte, copie.replace(/\n*$/, '\n'));
  writeFileSync(join(ws, 'docs', 'c7e', 'meso-contrats.md'), copie);
  const c = spawnSync(process.execPath, [OUTIL, 'sections', '--couche', 'backend'], { cwd: ws, encoding: 'utf8' });
  assert.equal(c.status, 0, c.stderr);
  assert.match(c.stderr, /^ATTENTION {2}docs\/c7e\/meso-contrats\.md n'a plus § 3 du modèle de l'orchestrateur : lis-la en entier\n$/);
  assert.equal(`${c.stdout}`, copie.replace(/\n*$/, '\n'));
});

test('1.7.0 : sections en ligne de commande, depuis la racine du projet ; codes de sortie', () => {
  const ws = workspace();
  const copie = copieDuSkill(ws);
  const absente = spawnSync(process.execPath, [OUTIL, 'sections', '--couche', 'persistance'], { cwd: ws, encoding: 'utf8' });
  assert.equal(absente.status, 1);
  assert.match(absente.stderr, /^copie du projet absente : docs\/c7e\/meso-contrats\.md ; lis à sa place, par --projet, la copie que désigne la commande comparer, et signale l'absence\n$/);
  writeFileSync(join(ws, 'docs', 'c7e', 'meso-contrats.md'), copie);
  const persistance = spawnSync(process.execPath, [OUTIL, 'sections', '--couche', 'persistance'], { cwd: ws, encoding: 'utf8' });
  assert.equal(persistance.status, 0, persistance.stderr);
  assert.equal(persistance.stderr, '');
  assert.equal(persistance.stdout, extraireSections(copie, { couches: ['persistance'] }).texte);
  const session = spawnSync(process.execPath, [OUTIL, 'sections', '--couche', 'persistance', '--couche', 'backend', '--registre'], { cwd: ws, encoding: 'utf8' });
  assert.deepStrictEqual(numeros(session.stdout), ['1', '2', '3', '5', '6', '7']);
  writeFileSync(join(ws, 'autre.md'), copie);
  const ailleurs = spawnSync(process.execPath, [OUTIL, 'sections', '--projet', 'autre.md'], { cwd: ws, encoding: 'utf8' });
  assert.deepStrictEqual(numeros(ailleurs.stdout), ['5', '6']);
  const muet = () => {};
  for (const args of [['sections', 'x'], ['sections', '--couche'], ['sections', '--couche', 'batch'], ['sections', '--skills', 'x'], ['sections', '--projet'], ['sections', '--inconnue']]) {
    assert.equal(principal(args, muet, muet), 2, args.join(' '));
  }
});
