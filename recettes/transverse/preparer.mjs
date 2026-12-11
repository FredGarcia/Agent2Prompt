#!/usr/bin/env node
// Préparation de la recette transverse : scenario-playwright et sonarqube matérialisés depuis leurs transmissions
// courantes, comme les matérialise l'IA du développeur, puis leurs fichiers exécutables tirés par la commande de
// leur module (execution, § 8 ; pilotage, § 5), et les dépendances de scenario-playwright installées par npm ci,
// playwright-core seul, sans navigateur. La recette lit ensuite les deux dossiers dans RECETTE_SCENARIO_PLAYWRIGHT et
// RECETTE_SONARQUBE ; sans eux, ses deux étapes qui en ont besoin sont sautées.
//
// Usage, depuis le clone : node recettes/transverse/preparer.mjs <dossier>
// Codes de sortie : 0 ; 1 pour une transmission altérée ou une extraction en échec ; 2 pour un usage incorrect.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEPOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// Sous Windows, une extraction en CRLF : la transmission est relue en LF, comme elle a été écrite.
const lire = (chemin) => readFileSync(join(DEPOT, chemin), 'utf8').replace(/\r\n/g, '\n');
const { relire } = await import(pathToFileURL(join(DEPOT, 'tools', 'bundle.mjs')).href);

/** Les skills préparés : leur module d'extraction, la section qui porte la commande, et npm ci pour l'un d'eux. */
export const SKILLS = {
  'scenario-playwright': { module: 'modules/execution/SKILL.md', section: '## 8. Matérialiser les fichiers exécutables', fin: '\n## 9.', npm: true },
  sonarqube: { module: 'modules/pilotage/SKILL.md', section: '## 5. Matérialiser les fichiers exécutables', fin: '\n## 6.', npm: false },
};

/** Matérialise un skill dans `cible`, depuis sa transmission courante, puis en tire les fichiers exécutables. */
export function materialiser(nom, cible) {
  const { module, section, fin, npm } = SKILLS[nom];
  const { version } = JSON.parse(lire(`specs/${nom}/manifest.json`));
  const { fichiers, sommes } = relire(lire(`transmissions/${nom}-${version}.md`));
  for (const f of fichiers) {
    mkdirSync(dirname(join(cible, f.rel)), { recursive: true });
    writeFileSync(join(cible, f.rel), f.contenu);
  }
  const attendues = new Map(sommes.map((s) => [s.rel, s.empreinte]));
  const alteres = fichiers.filter((f) => createHash('sha256').update(readFileSync(join(cible, f.rel))).digest('hex') !== attendues.get(f.rel));
  if (alteres.length > 0) return { erreurs: alteres.map((f) => `${nom} ${version} : ${f.rel}, empreinte différente de celle de la transmission`) };
  const texte = readFileSync(join(cible, module), 'utf8');
  const commande = /```text\n(node -e .+)\n```/.exec(texte.split(section)[1]?.split(fin)[0] ?? '')?.[1];
  if (!commande) return { erreurs: [`${nom} ${version} : commande d'extraction introuvable dans ${module}`] };
  // La commande est écrite pour bash comme pour CMD : elle se lance de son fichier, sous le shell du système, comme
  // dans les recettes de ces deux skills.
  const windows = process.platform === 'win32';
  writeFileSync(join(cible, windows ? 'extraire.cmd' : 'extraire.sh'), windows ? `@echo off\r\n${commande}\r\nif errorlevel 1 exit /b 1\r\n` : `${commande}\n`);
  const extraction = windows
    ? spawnSync('cmd.exe', ['/d', '/c', 'call extraire.cmd'], { cwd: cible, encoding: 'utf8' })
    : spawnSync('bash', ['extraire.sh'], { cwd: cible, encoding: 'utf8' });
  if (extraction.status !== 0) return { erreurs: [`${nom} ${version} : extraction en échec, ${(extraction.stderr || extraction.stdout).trim()}`] };
  if (npm) {
    const installation = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: cible, shell: process.platform === 'win32', encoding: 'utf8' });
    if (installation.status !== 0) return { erreurs: [`${nom} ${version} : npm ci en échec, ${(installation.stderr || installation.stdout).trim()}`] };
  }
  return { erreurs: [], version, fichiers: fichiers.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dossier, ...reste] = process.argv.slice(2);
  if (!dossier || reste.length > 0) {
    console.error('Usage : node recettes/transverse/preparer.mjs <dossier>');
    process.exit(2);
  }
  let code = 0;
  for (const nom of Object.keys(SKILLS)) {
    const cible = resolve(dossier, nom);
    const r = materialiser(nom, cible);
    for (const e of r.erreurs) console.error(e);
    if (r.erreurs.length > 0) code = 1;
    else console.log(`${nom} ${r.version} : ${r.fichiers} fichiers de la transmission matérialisés, ses fichiers exécutables extraits, dans ${cible}`);
  }
  if (code === 0) {
    console.log(`RECETTE_SCENARIO_PLAYWRIGHT=${resolve(dossier, 'scenario-playwright')}`);
    console.log(`RECETTE_SONARQUBE=${resolve(dossier, 'sonarqube')}`);
  }
  process.exit(code);
}
