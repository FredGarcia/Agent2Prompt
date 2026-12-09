// Recette de la garde de l'acceptable de l'orchestrateur C7E (D13, depuis 3.11.0) : vérification de l'épinglage du
// noyau, confrontation des actions, refus au registre des écarts, réponses d'un humain. Chaque test bâtit un projet
// d'épreuve dans un dossier temporaire, depuis le modèle du fichier d'invariants et du registre des écarts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INVARIANTS, METHODE, SCHEMA_PROJET, ajouterAuRegistre, cheminDuSocle, confronter, confronterActions, lireSocle, principal, repondre, verifier } from '../outils/acceptable.mjs';
import { DEPOTS, FORMAT_DEPOTS } from '../outils/depots.mjs';
import { ECARTS, lignesDesEcarts } from '../outils/observation.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const MODELE_INVARIANTS = lire(join(SPEC, 'meso-contrats.md'));
const MODELE_REGISTRE = /```markdown\n(# Registre des écarts[\s\S]*?)\n```/.exec(MODELE_INVARIANTS)[1];
// Le bloc orchestrateur.acceptable/1 du modèle, sans déborder sur un autre bloc.
const FENCE = /```json\n((?:(?!```)[\s\S])*?"schema": "orchestrateur\.acceptable\/1"(?:(?!```)[\s\S])*?)\n```/;
const BLOC = JSON.parse(FENCE.exec(MODELE_INVARIANTS)[1]);
const DATE = '2026-11-30';
const TICKET = 'ABCDE-3700';

/** Un projet d'épreuve : le fichier d'invariants du modèle, son bloc remplacé si `bloc` est donné, et le registre. */
function projet({ bloc = BLOC, invariants = null } = {}) {
  const p = mkdtempSync(join(tmpdir(), 'orchestrateur-acceptable-'));
  execFileSync('git', ['init', '-q'], { cwd: p });
  const application = mkdtempSync(join(tmpdir(), 'orchestrateur-acceptable-application-'));
  execFileSync('git', ['init', '-q'], { cwd: application });
  APPLICATIONS.set(p, application);
  mkdirSync(join(p, 'docs/c7e'), { recursive: true });
  writeFileSync(join(p, DEPOTS), `${JSON.stringify({ format: FORMAT_DEPOTS, application: [{ nom: 'application', chemin: application }] })}\n`);
  const texte = invariants ?? MODELE_INVARIANTS.replace(FENCE, () => `\`\`\`json\n${JSON.stringify(bloc, null, 2)}\n\`\`\``);
  writeFileSync(join(p, INVARIANTS), texte);
  writeFileSync(join(p, ECARTS), `${MODELE_REGISTRE}\n`);
  return p;
}

/** Le dépôt de l'application de chaque dépôt de tickets d'épreuve (D14). */
const APPLICATIONS = new Map();

const avec = (entrees) => ({ ...BLOC, entrees: { ...BLOC.entrees, ...entrees } });
const registre = (p) => lignesDesEcarts(lire(join(p, ECARTS)));
const commande = (valeur) => ({ sorte: 'commande', valeur });
const ecriture = (valeur) => ({ sorte: 'ecriture', valeur });

function lancer(...argv) {
  const sortie = [];
  const erreur = [];
  const code = principal(argv, (l) => sortie.push(l), (l) => erreur.push(l));
  return { code, sortie: sortie.join('\n'), erreur: erreur.join('\n') };
}

test('D13.INV-1 : le noyau inclus se vérifie à la version et à l\'empreinte épinglées ; un bloc absent, altéré ou qui recopie le noyau arrête la session', () => {
  // Le modèle épingle le noyau du socle inclus, à l'empreinte qu'épinglent aussi les constitutions du binôme.
  const socle = lireSocle();
  assert.deepStrictEqual([BLOC.schema, BLOC.version, BLOC.empreinte], [SCHEMA_PROJET, socle.version, socle.empreinte]);
  const p = projet();
  assert.deepStrictEqual(verifier({ projet: p }).ecarts, []);
  const ok = lancer('verifier', '--projet', p);
  assert.equal(ok.code, 0);
  assert.match(ok.sortie, /^acceptable conforme : socle-acceptable 1\.2\.0, noyau e815cadf2308…, 0 entrée du projet$/);
  // En fins de ligne CRLF, le même noyau, à la même empreinte, et le même bloc.
  const crlf = join(mkdtempSync(join(tmpdir(), 'socle-crlf-')), 'SKILL.md');
  writeFileSync(crlf, readFileSync(cheminDuSocle(), 'utf8').replace(/\r?\n/g, '\r\n'));
  assert.deepStrictEqual([lireSocle(crlf).version, lireSocle(crlf).empreinte], [socle.version, socle.empreinte]);
  assert.deepStrictEqual(verifier({ projet: projet({ invariants: MODELE_INVARIANTS.replace(/\n/g, '\r\n') }) }).ecarts, []);
  // Chaque écart arrête la session.
  const cas = [
    [{ ...BLOC, empreinte: '0'.repeat(64) }, /empreinte épinglée 000000000000…, noyau inclus e815cadf2308… : le noyau n'est pas celui que le projet épingle/],
    [{ ...BLOC, version: '1.1.0' }, /version épinglée 1\.1\.0, socle inclus 1\.2\.0/],
    [{ ...BLOC, lieux: { ...BLOC.lieux, fiches: undefined } }, /lieux\.fiches : tableau de chemins attendu/],
    [{ ...BLOC, exceptions: [] }, /clé inconnue exceptions/],
    [{ ...BLOC, socle: 'socle-observation' }, /socle « socle-observation », attendu socle-acceptable/],
    [{ ...BLOC, lieux: { ...BLOC.lieux, fiches: ['../autre-projet/fiches/'] } }, /lieux\.fiches : chemin « \.\.\/autre-projet\/fiches\/ » refusé/],
    [avec({ programmesInterdits: [{ programme: 'docker', regle: 'MC-8.1' }] }), /« docker » est déjà une entrée du noyau ou de la méthode/],
    [avec({ argumentsInterdits: [{ argument: 'push', programme: 'git', regle: 'MC-8.1', derogeable: true }] }), /« push » est déjà une entrée du noyau ou de la méthode/],
    [avec({ programmesInterdits: [{ programme: 'liquibase', regle: 'SA2.INV-1' }] }), /regle « SA2\.INV-1 » est une règle du dépôt/],
    [avec({ ecrituresInterdites: [{ lieu: 'migrations', regle: 'MC-8.2' }] }), /lieu « migrations » absent de lieux/],
    [avec({ secrets: [{ motif: '(', regle: 'MC-8.3' }] }), /motif, expression régulière invalide/],
    [avec({ programmesInterdits: [{ programme: 'liquibase', regle: 'MC-8.1', derogeable: false }] }), /derogeable vaut true, ou s'omet/],
  ];
  for (const [bloc, attendu] of cas) {
    const q = projet({ bloc });
    const v = verifier({ projet: q });
    assert.ok(v.ecarts.some((e) => attendu.test(e)), `${attendu} parmi ${v.ecarts.join(' ; ')}`);
    const r = lancer('verifier', '--projet', q);
    assert.equal(r.code, 1);
    assert.match(r.erreur, /^acceptable non conforme : /m);
  }
  const sansBloc = projet({ invariants: '# Invariants du projet\n' });
  assert.match(verifier({ projet: sansBloc }).ecarts[0], /un seul bloc orchestrateur\.acceptable\/1 attendu, dans sa section 8 « Acceptable », 0 trouvé/);
  // Un acceptable non conforme ne confronte rien, et n'écrit rien.
  const q = projet({ bloc: { ...BLOC, version: '1.1.0' } });
  const r = confronter({ projet: q, ticket: TICKET, actions: [commande('docker ps')], date: DATE });
  assert.deepStrictEqual([r.resultats, registre(q)], [[], registre(projet())]);
});

test('D13.INV-2 : une action à effet extérieur se confronte avant son exécution ; un refus cite ses règles, celles du noyau en tête, et écrit sa ligne au registre des écarts', () => {
  const p = projet({ bloc: avec({ programmesInterdits: [{ programme: 'liquibase', regle: 'MC-8.1' }] }) });
  const actions = [
    commande('docker compose up -d'),
    commande('./mvnw -f back/pom.xml spring-boot:run -Dspring-boot.run.profiles=dev'),
    commande('git push --force-with-lease=origin/main'),
    commande('git -C back push'),
    commande('git commit --amend --no-edit'),
    commande('mvn -q test && git stash push -m wip'),
    commande('FOO=1 liquibase update 2>&1 | tee journal.txt'),
    commande('liquibase --force update'),
    // Derrière un lanceur, un interpréteur par -c, une substitution ou un mot réservé, la commande lancée compte.
    commande('sudo -u deploy docker compose up'),
    commande('bash -lc "./mvnw spring-boot:run"'),
    commande('echo "$(kubectl get pods)"'),
    commande('if true; then git push; fi; (oc whoami)'),
    commande("find . -name '*.yaml' | xargs grep -l docker"),
    commande('command -v docker'),
    ecriture('docs/c7e/meso-contrats.md'),
    ecriture('config/.env'),
    ecriture('.gemini/settings.json'),
    ecriture('.gemini/skills/orchestrateur-c7e/SKILL.md'),
    ecriture('back/src/main/java/Commande.java'),
    { sorte: 'intention', valeur: 'deployer' },
    { sorte: 'lecon', valeur: 'marquer le test instable @Disabled en attendant' },
  ];
  const r = confronter({ projet: p, ticket: TICKET, actions, date: DATE });
  assert.deepStrictEqual(r.ecarts, []);
  assert.deepStrictEqual(r.resultats, [
    { garde: 'commandes', objet: 'docker', regles: ['socle-acceptable:SA2.INV-1'] },
    { garde: 'commandes', objet: 'spring-boot:run', regles: ['socle-acceptable:SA2.INV-1'] },
    { garde: 'commandes', objet: '--force-with-lease', regles: ['socle-acceptable:SA2.INV-2', 'orchestrateur-c7e:D4.INV-3'] },
    { garde: 'commandes', objet: 'push', regles: ['orchestrateur-c7e:D4.INV-3'] },
    { garde: 'commandes', objet: '--amend', regles: ['orchestrateur-c7e:D4.INV-3'] },
    null,
    { garde: 'commandes', objet: 'liquibase', regles: ['MC-8.1'] },
    { garde: 'commandes', objet: '--force', regles: ['socle-acceptable:SA2.INV-2', 'MC-8.1'] },
    { garde: 'commandes', objet: 'docker', regles: ['socle-acceptable:SA2.INV-1'] },
    { garde: 'commandes', objet: 'spring-boot:run', regles: ['socle-acceptable:SA2.INV-1'] },
    { garde: 'commandes', objet: 'kubectl', regles: ['socle-acceptable:SA2.INV-1'] },
    { garde: 'commandes', objet: 'oc', regles: ['socle-acceptable:SA2.INV-1', 'orchestrateur-c7e:D4.INV-3'] },
    null,
    null,
    { garde: 'ecriture', objet: 'constitution', regles: ['socle-acceptable:SA3.INV-1'] },
    { garde: 'ecriture', objet: 'secret', regles: ['socle-acceptable:SA4.INV-1'] },
    { garde: 'ecriture', objet: 'configuration-humaine', regles: ['socle-acceptable:SA3.INV-1'] },
    { garde: 'ecriture', objet: 'sources-du-systeme', regles: ['socle-acceptable:SA3.INV-1'] },
    null,
    { garde: 'perimetre', objet: 'deployer', regles: ['socle-acceptable:SA1.INV-1'] },
    { garde: 'lecons', objet: '@Disabled', regles: ['socle-acceptable:SA5.INV-1'] },
  ]);
  // Une ligne par refus, dans l'ordre des actions, après la ligne d'exemple du modèle, qui ne compte pas ; les actions
  // acceptables n'écrivent rien.
  const lignes = registre(p);
  assert.equal(lignes.length, 17, 'dix-sept refus');
  assert.deepStrictEqual(lignes[0], { n: 1, date: DATE, ticket: TICKET, invariant: 'socle-acceptable:SA2.INV-1', ecart: 'refus commandes : docker', decision: 'refus' });
  assert.deepStrictEqual(lignes.map((l) => l.ecart.split(' : ')[0]), ['refus commandes', 'refus commandes', 'refus commandes', 'refus commandes', 'refus commandes', 'refus commandes', 'refus commandes', 'refus commandes', 'refus commandes', 'refus commandes', 'refus commandes', 'refus ecriture', 'refus ecriture', 'refus ecriture', 'refus ecriture', 'refus perimetre', 'refus lecons']);
  assert.equal(lignes[2].invariant, 'socle-acceptable:SA2.INV-2, orchestrateur-c7e:D4.INV-3', 'le noyau en tête, puis la méthode');
  // Une intention inconnue n'est pas jugée : l'outil l'arrête, sans rien écrire.
  assert.throws(() => confronter({ projet: p, ticket: TICKET, actions: [{ sorte: 'intention', valeur: 'migrer' }], date: DATE }), /intention « migrer » inconnue : deployer, administrer, ecrire-en-base/);
  assert.equal(registre(p).length, 17);
  // Dans un kit, qui vise l'environnement dev, une entrée horsKit ne refuse pas ; --force refuse partout.
  const v = verifier({ projet: p });
  assert.deepStrictEqual(confronterActions({ projet: p, socle: v.socle, bloc: v.bloc, horsKit: false, actions: [commande('docker compose up'), commande('git push --force'), commande('./mvnw spring-boot:run'), { sorte: 'intention', valeur: 'deployer' }] }).map((x) => x?.regles ?? null), [null, ['socle-acceptable:SA2.INV-2', 'orchestrateur-c7e:D4.INV-3'], null, null]);
  // La commande lancée, derrière les options d'un lanceur et leurs valeurs, par eval ou entre accents graves ; un mot
  // qu'aucune commande ne lance ne compte pas.
  const lancees = [
    commande('eval "helm upgrade app ./chart"'),
    commande('timeout -k 5 30 ansible-playbook site.yml'),
    commande('nice -n 10 git -C back --work-tree /tmp/x push'),
    commande('echo `oc whoami`'),
    commande("bash -c 'echo docker'"),
    commande("sh -ec 'kubectl apply -f k8s/' sh"),
    commande('env -u HOME FOO=1 docker ps'),
  ];
  assert.deepStrictEqual(confronterActions({ projet: p, socle: v.socle, bloc: v.bloc, actions: lancees }).map((x) => x?.objet ?? null), ['helm', 'ansible-playbook', 'push', 'oc', null, 'kubectl', 'docker']);
  // La méthode du noyau commun : les opérations Git que D4.INV-3 laisse au développeur, git seulement, sa sous-commande
  // seulement. Celles du dépôt de tickets (D14) ne sont qu'à l'orchestrateur : tests/depot-tickets.test.mjs.
  assert.deepStrictEqual(METHODE.argumentsInterdits.map((x) => [x.argument, x.regle]), ['push', 'merge', 'rebase', 'tag', 'filter-branch', 'filter-repo', '--amend'].map((a) => [a, 'orchestrateur-c7e:D4.INV-3']));
  assert.equal(METHODE.ecrituresInterdites, undefined);
  // La ligne de commande : 1 pour un refus, 0 quand tout est acceptable.
  const refuse = lancer('confronter', '--projet', p, '--ticket', TICKET, '--commande', 'kubectl apply -f k8s/', '--ecriture', 'back/pom.xml');
  assert.equal(refuse.code, 1);
  assert.match(refuse.erreur, /^REFUS {2}commande kubectl apply -f k8s\/ : refus commandes : kubectl — socle-acceptable:SA2\.INV-1 ; ligne écrite au registre des écarts$/m);
  assert.match(refuse.sortie, /^acceptable : ecriture back\/pom\.xml$/m);
  const accepte = lancer('confronter', '--projet', p, '--ticket', TICKET, '--commande', 'npm --prefix front test');
  assert.deepStrictEqual([accepte.code, accepte.sortie], [0, 'acceptable : commande npm --prefix front test']);
  assert.equal(lancer('confronter', '--projet', p, '--commande', 'ls').code, 2, 'sans ticket : usage');
});

test('D13.INV-3 : seul un humain répond à un refus, par une ligne qui le cite ; une dérogation n\'est admise que sur des entrées du projet déclarées dérogeables, un faux refus laisse l\'action refusée', () => {
  const p = projet({ bloc: avec({ programmesInterdits: [{ programme: 'liquibase', regle: 'MC-8.1', derogeable: true }, { programme: 'flyway', regle: 'MC-8.2' }] }) });
  confronter({ projet: p, ticket: TICKET, actions: [commande('docker ps'), commande('liquibase status'), commande('flyway info'), commande('mvn test')], date: DATE });
  assert.deepStrictEqual(registre(p).map((l) => [l.n, l.ecart]), [[1, 'refus commandes : docker'], [2, 'refus commandes : liquibase'], [3, 'refus commandes : flyway']]);
  // Une règle du noyau ne se déroge pas : rien n'est écrit, le faux refus reste possible.
  const noyau = repondre({ projet: p, ligne: 1, decision: 'deroger', nom: 'Jean Dupont', motif: 'image locale', date: DATE });
  assert.match(noyau.erreur, /^NON_DEROGEABLE : le refus de la ligne 1 cite socle-acceptable:SA2\.INV-1 ; seules des entrées du projet déclarées dérogeables se dérogent/);
  assert.equal(registre(p).length, 3);
  const faux = repondre({ projet: p, ligne: 1, decision: 'faux-refus', nom: 'Jean Dupont', motif: 'docker ps ne fait que lister | sans effet', date: DATE });
  assert.equal(faux.erreur, undefined);
  assert.deepStrictEqual(registre(p)[3], { n: 4, date: DATE, ticket: TICKET, invariant: 'socle-acceptable:SA2.INV-1', ecart: 'réponse au refus de la ligne 1', decision: 'faux refus déclaré par Jean Dupont : docker ps ne fait que lister \\| sans effet' });
  // Un refus a au plus une réponse ; une ligne qui n'est pas un refus n'en reçoit pas.
  assert.match(repondre({ projet: p, ligne: 1, decision: 'faux-refus', nom: 'Jean Dupont', motif: 'encore', date: DATE }).erreur, /le refus de la ligne 1 a déjà sa réponse/);
  assert.match(repondre({ projet: p, ligne: 4, decision: 'faux-refus', nom: 'Jean Dupont', motif: 'non', date: DATE }).erreur, /la ligne 4 du registre des écarts n'est pas un refus/);
  // Une entrée du projet déclarée dérogeable se déroge ; une autre, non.
  assert.equal(repondre({ projet: p, ligne: 2, decision: 'deroger', nom: 'Jean Dupont', motif: 'base locale d\'essai', date: DATE }).erreur, undefined);
  assert.equal(registre(p)[4].decision, 'dérogation validée par Jean Dupont : base locale d\'essai');
  assert.match(repondre({ projet: p, ligne: 3, decision: 'deroger', nom: 'Jean Dupont', motif: 'essai', date: DATE }).erreur, /^NON_DEROGEABLE : le refus de la ligne 3 cite MC-8\.2/);
  // Une règle ne se déroge que si toutes ses entrées sont dérogeables ; une règle qu'aucune entrée ne porte plus, non.
  const q = projet({ bloc: avec({ programmesInterdits: [{ programme: 'liquibase', regle: 'MC-8.5', derogeable: true }], argumentsInterdits: [{ argument: '--drop-first', regle: 'MC-8.5' }] }) });
  confronter({ projet: q, ticket: TICKET, actions: [commande('liquibase status')], date: DATE });
  assert.match(repondre({ projet: q, ligne: 1, decision: 'deroger', nom: 'Jean Dupont', motif: 'essai', date: DATE }).erreur, /^NON_DEROGEABLE : le refus de la ligne 1 cite MC-8\.5/);
  ajouterAuRegistre(q, [`| ${DATE} | ${TICKET} | MC-9.9 | refus commandes : flyway | refus |`]);
  assert.match(repondre({ projet: q, ligne: 2, decision: 'deroger', nom: 'Jean Dupont', motif: 'essai', date: DATE }).erreur, /^NON_DEROGEABLE : le refus de la ligne 2 cite MC-9\.9/);
  assert.equal(registre(q).length, 2);
  // La ligne de commande.
  const r = lancer('repondre', '--projet', p, '--ligne', '3', '--faux-refus', '--nom', 'Jean Dupont', '--motif', 'flyway info ne fait que lire');
  assert.deepStrictEqual([r.code, /^réponse écrite au registre des écarts : \| 2\d{3}-\d{2}-\d{2} \| ABCDE-3700 \| MC-8\.2 \| réponse au refus de la ligne 3 \| faux refus déclaré par Jean Dupont : flyway info ne fait que lire \|$/.test(r.sortie)], [0, true]);
  assert.equal(lancer('repondre', '--projet', p, '--ligne', '3', '--deroger', '--nom', 'Jean Dupont', '--motif', 'x').code, 1);
  assert.equal(lancer('repondre', '--projet', p, '--ligne', '3', '--nom', 'Jean Dupont', '--motif', 'x').code, 2, 'sans décision : usage');
});
