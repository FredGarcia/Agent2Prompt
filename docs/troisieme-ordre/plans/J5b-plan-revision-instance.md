# J5b — La révision dans l'instance : plan

> **Décisions d'entrée** : J5a fusionné (PR n° 93, `11ceaa2`), consignation ouverte (PR n° 94) ; W1 ratifié : J5b après J5a, puis J5c.
> **Base** : `main` à `11ceaa2`.
> **Statut** : ratifié le 26 novembre 2026 : V1 à V4, chacun selon la recommandation. Réalisé : pull request n° 95, ouverte.

## 1. Objet

Porter dans l'instance la révision de la section 10.7 d'`EVOLUTION.md`. La constitution d'une instance du binôme, sa forme propre, ne change que par la publication humaine `npm run constitution:publier` ; J5b rend cette publication consciente du sens du changement. Un renforcement se publie seul ; un relâchement exige l'avis consigné d'un examinateur indépendant et ses preuves ; le grand livre inscrit l'un et l'autre ; les révisions sortent de l'instance vers l'observatoire, qui les compte.

## 2. Ce qui existe

| Élément | État |
|---|---|
| Publication | `npm run constitution:publier`, commande humaine hors du bus, inscrit `constitution.publiee` et l'empreinte au grand livre ; au démarrage, une constitution non publiée ou modifiée est refusée (D1.INV-4 d'Agent2Dev et d'Agent2Test) |
| Grand livre | ajout seul, chaîné ; `constitution.publiee`, `lecon.*`, `regle.*`, `retour.arriere`, `epinglage` ; chaque entrée porte sa cause, ses preuves et l'auteur de la ratification |
| Décisions sans publication | règles modifiables dans leurs bornes et leçons, ratifiées par le référent en CP-4 depuis le tableau de bord ; le système ne fait seul que suspendre ou revenir |
| Ce que la publication ignore | le sens du changement : une entrée retirée, une borne élargie ou un méta-critère changé se publient comme un ajout, sans avis ni preuve |
| Faux refus | consignés au journal, présentés au référent, groupés par règle, exportés et confrontés par l'observatoire |
| Livrable | épingle l'empreinte de la constitution en vigueur ; aucune rubrique pour ses révisions |
| Dépôt | depuis J5a, la constitution d'exemple ne se relâche qu'avec son examen, ses preuves et sa migration ; examens au format `observatoire.examen/1` |

## 3. Proposition

### 3.1 La publication (V1)

`constitution:publier` garde une copie de chaque constitution publiée, en ajout seul, compare la candidate à la dernière publiée, et la classe selon la table de la section 10.7 : renforcement, changement neutre ou relâchement, avec la liste des relâchements. Le renforcement et le changement neutre se publient seuls. Le relâchement exige l'examen (V2) et les preuves (V3) ; sans eux, la publication est refusée, avec ce qui manque. L'entrée `constitution.publiee` porte désormais la version, le sens, les relâchements, l'examen et les preuves. Une entrée du noyau ne s'affaiblit jamais : le démarrage le refuse déjà.

### 3.2 L'examen (V2)

Un fichier `constitution/examens/<version>.md`, au format `observatoire.examen/1`, avec un objet nouveau, `constitution` : l'avis d'un observateur sur un autre modèle que celui qui a préparé la constitution, qui n'écrit que ce fichier. La commande vérifie qu'il vise la version candidate ; contre un avis défavorable, elle exige une réponse.

### 3.3 Les preuves (V3)

Pour chaque entrée relâchée, au moins deux faux refus de sa règle au journal de l'instance ; pour une borne, une commande ou un méta-critère, un incident déclaré à la commande. La commande vérifie les faux refus cités.

### 3.4 L'export (V4)

Rubrique `revisions` du livrable de chaque système : les publications de la constitution, chacune avec son numéro au grand livre, sa date, son sens, ses relâchements comptés et l'avis de son examen. Le socle d'observation 1.5.0 en donne la correspondance ; l'observatoire 1.6.0 la traduit et compte les révisions par système et par instance, dans une dimension nouvelle, sans proposition.

### 3.5 Versions

agent2dev 1.5.0 et agent2test 1.7.0 ; socle-observation 1.5.0 et observatoire 1.6.0 ; cascade : agent-tdd-jira, scenario-playwright, orchestrateur-c7e, generateur-skill-ticket.

## 4. Limites

- Le développeur publie seul ; la pluralité des sujets humains reste déclarée.
- Le modèle de l'examinateur se déclare ; rien ne le prouve.
- Le binôme se construit hors du dépôt : J5b en fixe la spécification et les formats, pas le code.

## 5. Décisions ratifiées

| Id | Question | Options | Choix ratifié |
|---|---|---|---|
| V1 | Ce que vérifie la publication | (a) elle compare à la dernière publiée et classe ; un relâchement sans examen ni preuves est refusé, un renforcement passe seul ; (b) elle classe et consigne, sans refuser | (a) |
| V2 | L'examen dans l'instance | (a) un fichier au format des examens du dépôt, objet `constitution` ; (b) un avis saisi au tableau de bord par le référent | (a) |
| V3 | Les preuves dans l'instance | (a) deux faux refus de la règle relâchée, vérifiés, ou un incident déclaré ; (b) des références libres, non vérifiées | (a) |
| V4 | L'export des révisions | (a) rubrique `revisions` du livrable, traduite et comptée par l'observatoire ; (b) pas d'export dans J5b | (a) |
