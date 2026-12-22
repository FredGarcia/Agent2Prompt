# J5c — L'observateur extérieur dans le générateur : plan

> **Décisions d'entrée** : J5b fusionné (PR n° 95, `aedf061`) ; consignation de J5a fusionnée (PR n° 94) ; consignation de J5b ouverte (PR n° 96). W1 ratifié : J5c après J5b, puis J6.
> **Base** : `main` à `aedf061`.
> **Statut** : ratifié le 28 novembre 2026 : X1 et X2 sans préférence exprimée, retenus selon la recommandation ; X3 (c), rien à l'export ; X4 (b), modèles facultatifs.

## 1. Objet

Rendre extérieur au système observé l'observateur de niveau N3 du générateur, comme le demande l'invariant d'indépendance du troisième ordre (OC3.INV-8 de l'analyse) : un observateur juge dans un contexte qui n'a pas produit ce qu'il juge, et au moins un observateur est extérieur, sur un autre modèle. Aujourd'hui, l'observateur d'ordre 3 de chaque arbre est un sous-agent local de Gemini CLI, dans son propre contexte, mais sur le modèle de la session : il juge l'ordre 2 avec le modèle qui l'a produit. J5c le place sur un autre modèle, le contrôle, et le rend visible au troisième couplage.

## 2. Ce qui existe

| Élément | État |
|---|---|
| Observateurs de l'arbre | `ticket-<clé>-observateur-2` et `-observateur-3`, sous-agents locaux sur la racine, sans outil d'écriture, sans modèle nommé dans leur en-tête : ils héritent du modèle de la session |
| Ordre 3 | examine chaque proposition d'ordre 2 (fondée ou infondée), met un motif en veille, fait le bilan de clôture ; jamais au-delà de 3, le développeur au-dessus (D5.INV-3) |
| Champ | `skill-ticket.observation/1`, schéma fermé, `champ.mjs` seul à écrire ; une observation d'ordre 3 ne dit pas sur quel modèle elle a été faite |
| Lancement | `installer-arbre.mjs lancer` ouvre `gemini -i "Active le skill …"`, sur le modèle des réglages du développeur |
| Gemini CLI | un sous-agent local accepte `model:` dans son en-tête, et les réglages du projet peuvent le surcharger (`agents.overrides`) ; un sous-agent distant passe par le protocole A2A (`kind: remote`) |
| Export | socle d'observation, section 6.1 : l'ordre 3 devient `OC2`, `N3`, sujet `observateur-N3` ; l'observatoire ne distingue pas un observateur extérieur d'un observateur intérieur |
| Dépôt et instances | depuis J5a et J5b, l'examen indépendant, sujet `observateur-externe`, précède une ratification ou un relâchement ; son modèle se déclare |

## 3. Proposition

### 3.1 Où juge l'ordre 3 (X1)

L'observateur d'ordre 3 reste un sous-agent local de Gemini CLI, dans son propre contexte, mais son en-tête nomme un autre modèle que celui de la session : `model: <modèle de l'observateur>`. L'observateur d'ordre 2 reste sur le modèle de la session : il observe le travail, l'ordre 3 l'observe, depuis ailleurs. Un sous-agent distant, A2A, sur le modèle d'un autre fournisseur, est réservé comme point d'extension.

### 3.2 Le contrôle (X2)

Les deux modèles se nomment à la génération : `--modele-session` et `--modele-observateur`, différents. Le skill racine les porte ; `lancer` ouvre chaque session sur le modèle de la session (`gemini -m … -i …`). `champ.mjs` inscrit à chaque observation d'ordre 3 le modèle effectif de l'observateur, celui de l'en-tête de l'agent installé, sauf surcharge dans les réglages du projet, et refuse le dépôt s'il retombe sur le modèle de la session. Le modèle se déclare sans se prouver, comme pour les examens de J5a et J5b. Le format `skill-ticket.observation/1` garde son nom : le champ `modele` est facultatif, porté par l'ordre 3 seulement.

### 3.3 Ce que voit l'observatoire (X3)

Ratifié : rien. Le modèle ne sort pas du projet ; l'ordre 3 s'exporte comme avant, au nom de l'observateur N3, et l'indépendance reste lisible dans le champ du projet. Ni le socle d'observation ni l'observatoire ne changent.

### 3.4 Les arbres (X4)

Ratifié : facultatifs. Sans option, l'arbre se génère comme avant, son ordre 3 sur le modèle de la session ; le modèle de la session seul épingle les sessions lancées par `lancer`, l'ordre 3 restant intérieur ; le modèle de l'observateur demande celui de la session, et en diffère.

### 3.5 Versions

Après ratification : generateur-skill-ticket 1.5.0 seul, une dimension nouvelle, D11. Arbres d'exemple régénérés, sans modèle.

## 4. Limites

- Le modèle de l'observateur se déclare ; rien ne prouve que Gemini CLI l'a servi.
- Un autre modèle du même fournisseur n'est qu'une extériorité partielle ; l'A2A, réservé, ira plus loin.
- Le développeur reste seul au-dessus de l'ordre 3 ; la pluralité des sujets humains reste déclarée.

## 5. Décisions ratifiées

| Id | Question | Options | Choix ratifié |
|---|---|---|---|
| X1 | Où juge l'ordre 3 | (a) sous-agent local sur un autre modèle, nommé dans son en-tête, A2A réservé ; (b) sous-agent distant A2A ; (c) hors de Gemini CLI, comme les examens du dépôt | sans préférence : (a), recommandé |
| X2 | Le contrôle | (a) deux modèles nommés à la génération, `lancer` sur celui de la session, `champ.mjs` qui inscrit le modèle et refuse s'il retombe sur la session ; (b) modèle déclaré au dépôt, sans contrôle ; (c) en-tête seul | sans préférence : (a), recommandé, adapté à X4 |
| X3 | Ce que voit l'observatoire | (a) sujet `observateur-externe` à l'export, comptes extérieurs et intérieurs par système ; (b) export seulement, comptes en J6 ; (c) rien à l'export | (c) |
| X4 | Les arbres | (a) les deux modèles exigés à la génération, arbres existants valables ; (b) facultatifs, l'ordre 3 héritant sinon de la session | (b) |
