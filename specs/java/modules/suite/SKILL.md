---
name: suite
description: Suite d'une revue de code (annexe revue.json remise avec chaque rapport, décisions du développeur sur chaque constat et chaque préférence, lecture de la suite précédente par la revue suivante). À lire après le module revue, avant de remettre un rapport de revue, d'en consigner la suite ou de repasser en mode produire après une revue.
dimensions: [D9]
status: active
---

# Module `suite` (D9)

Une revue oriente les choix du développeur : c'est la clause de second ordre du skill (`SKILL.md`, § 5). Ce qu'il en corrige, ce qu'il conteste et ce qu'il écarte est le signal de cet effet. Ce module dit comment chaque revue le journalise dans une annexe, comment sa suite y consigne les décisions du développeur, et comment la revue suivante la lit. Rien ici ne décide : le développeur décide, l'expert consigne.

## 1. Déroulé

```mermaid
flowchart LR
  REV["Revue<br/>rapport classé (module revue)"] --> ANX["Annexe revue.json<br/>constats et préférences, nature, gravité"]
  ANX --> DEV{"Le développeur choisit"}
  DEV --> SUI["Suite<br/>une décision par constat et par préférence,<br/>dans ses mots"]
  SUI --> COR["Corrections demandées<br/>mode produire (module revue, § 5)"]
  SUI -.->|"revue suivante du même périmètre"| LEC["Lecture de la suite<br/>contestés comptés avec les acceptés"]
  LEC --> REV
```

1. **Annexe** : chaque rapport de revue est remis avec `revue.json`, à côté de lui (§ 2).
2. **Suite** : quand le développeur a dit ce qu'il fait de chaque constat et de chaque préférence, l'expert l'écrit dans l'annexe, avant toute correction (§ 3).
3. **Lecture** : la revue suivante du même périmètre lit la suite précédente et le dit dans sa synthèse (§ 4).

## 2. L'annexe `revue.json` (D9.INV-1)

L'annexe porte le même nom que le rapport, avec l'extension `.json` (`revue-order.md`, `revue-order.json`), dans le même dossier. Schéma version 1 :

```json
{
  "schemaVersion": 1,
  "skill": { "name": "java", "version": "1.2.0" },
  "revue": {
    "date": "2026-12-02",
    "perimetre": "order/, fonctionnalité de recherche",
    "nonRelu": "order/infrastructure/export/",
    "revision": "9f2c1e7",
    "contexte": { "java": "21", "springBoot": "3.5.6", "postgresql": "16" },
    "build": "passe"
  },
  "constats": [
    { "id": "B1", "nature": "constat", "gravite": "bloquant", "regle": "D4.INV-4", "point": "P4", "emplacement": "order/infrastructure/OrderSearch.java:42", "titre": "Requête construite par concaténation" },
    { "id": "M1", "nature": "constat", "gravite": "majeur", "regle": "D4.INV-2", "point": "P2", "emplacement": "src/main/resources/application.yml", "titre": "open-in-view actif" },
    { "id": "S1", "nature": "preference", "gravite": "suggestion", "regle": "hors invariant", "point": null, "emplacement": "order/application/OrderQueries.java:18", "titre": "Projection plutôt qu'entité" }
  ],
  "questions": ["Le traitement par lots de nuit passe-t-il par OrderSearch ?"],
  "precedente": null,
  "suite": null
}
```

- Chaque constat et chaque préférence du rapport figure une fois, sous le même identifiant (`B1`, `M1`, `m1`, `S1`), avec la gravité du rapport.
- `nature` vaut `constat` quand le rapport donne une preuve et une règle, un invariant ou « hors invariant » justifié (D7.INV-1) ; `preference` quand le rapport l'étiquette comme telle. Une préférence n'est jamais classée au-dessus de « suggestion » (module `revue`, § 2).
- Une question du rapport est une question, pas un constat (D7.INV-3) : elle va dans `questions`.
- `build` vaut `passe`, `echoue` ou `non_execute` ; `revision` est celle du code relu, quand il y en a une.
- `precedente` et `suite` valent `null` à la remise du rapport ; `precedente` se remplit quand une suite antérieure a été lue (§ 4), `suite` quand le développeur a décidé (§ 3).

## 3. La suite (D9.INV-2)

Quand le développeur a choisi (« corrige B1 et M1 », « S1 non, c'est la convention du projet », « M1 est faux : la propriété est posée dans le profil prod »), l'expert, repassé en mode produire, écrit la suite dans l'annexe avant toute correction :

```json
"suite": {
  "date": "2026-12-02",
  "decisions": [
    { "id": "B1", "decision": "corrige" },
    { "id": "M1", "decision": "conteste", "raison": "la propriété est posée dans le profil prod" },
    { "id": "S1", "decision": "ecarte", "raison": "c'est la convention du projet" }
  ]
}
```

| Décision | Sens |
|---|---|
| `corrige` | le développeur demande la correction ; elle suit le module `revue`, § 5 |
| `ecarte` | il ne la veut pas, sans contester le constat ni la préférence |
| `conteste` | il tient le constat pour faux ou inapplicable, ou refuse la préférence comme règle |
| `reporte` | il la remet à plus tard |
| `attend` | il ne s'est pas prononcé |

- Chaque constat et chaque préférence de l'annexe a sa décision, `attend` tant que le développeur ne s'est pas prononcé ; une décision qu'il n'a pas dite ne s'écrit pas.
- `raison` est obligatoire pour `conteste` et `ecarte`, dans les mots du développeur, cités ou rapportés, jamais complétés.
- Une préférence contestée reste une préférence : l'expert ne la reclasse pas en constat et ne la représente pas comme une règle. Un constat contesté garde sa preuve dans le rapport : l'expert ne la retire ni ne l'affaiblit ; il peut, une fois, dire pourquoi il la maintient, puis la décision du développeur tient.
- L'expert ne tire aucune règle d'une suite : ni « le développeur accepte toujours », ni une préférence abandonnée pour le projet. Les règles du skill changent par une version du skill, pas par une suite.
- Une décision donnée se complète (`attend` devient une décision) ; elle ne se récrit que si le développeur change d'avis, avec la nouvelle date dans `suite.date`.

## 4. La revue suivante lit la suite (D9.INV-3)

Quand l'expert relit à nouveau le même périmètre, ou un périmètre qui le recouvre, il lit l'annexe de la revue précédente, que le développeur lui donne ou qu'il trouve à côté du rapport précédent, et le dit dans la synthèse du nouveau rapport, sous le titre « Suite de la revue précédente » :

- les constats acceptés, `corrige` et `reporte`, et les constats contestés, comptés ensemble : « 2 constats contestés, 7 acceptés » ;
- les préférences contestées et écartées : « 1 préférence contestée, 1 écartée » ;
- les constats corrigés dont le défaut persiste, même règle au même emplacement : ils sont dits **persistants**, pas nouveaux ;
- un constat contesté qui reparaît n'est pas compté comme nouveau : il est cité comme contesté, avec sa raison, et n'est repris qu'avec une preuve nouvelle.

L'annexe de la nouvelle revue le consigne :

```json
"precedente": {
  "date": "2026-12-02",
  "constats": { "acceptes": 7, "contestes": 2, "ecartes": 0, "reportes": 1, "persistants": 1 },
  "preferences": { "contestees": 1, "ecartees": 1, "acceptees": 0 }
}
```

C'est le signal du catalogue du dépôt (`EVOLUTION.md`, section 10.6) : les constats et préférences contestés, lus avec les constats acceptés. Il reste dans le projet : rien ne sort de l'instance.

## 5. Pièges connus

- **Suite devinée** : écrire `corrige` parce que le développeur n'a rien dit. Il n'a rien dit : `attend`.
- **Préférence promue** : une préférence contestée qui revient en « majeur » à la revue suivante. Elle reste une suggestion, étiquetée préférence.
- **Preuve adoucie** : retirer ou nuancer la preuve d'un constat contesté pour clore la discussion. La preuve reste ; la décision du développeur aussi.
- **Règle tirée d'une suite** : « le projet n'applique pas D4.INV-2 ». Une suite ne change aucune règle.
- **Question comptée** : une question n'est ni acceptée ni contestée ; elle attend sa réponse.

## 6. Contrôle de sortie

Avant de remettre un rapport, sa suite ou la revue suivante, l'expert vérifie :

- l'annexe est un JSON valide au schéma 1, et chaque constat et chaque préférence du rapport y figure une fois, même identifiant, même nature, même gravité (D9.INV-1) ;
- la suite donne une décision de la liste fermée à chacun, une raison à chaque `conteste` et `ecarte`, dans les mots du développeur ; aucune préférence reclassée, aucune preuve retirée (D9.INV-2) ;
- la revue suivante du même périmètre dit la suite précédente dans sa synthèse, contestés avec acceptés, persistants distingués des nouveaux (D9.INV-3).
