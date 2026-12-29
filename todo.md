# TODO — Rendre OpenCode Lite le plus léger possible

Objectif principal : **binaire final < 200 Mo** (idéalement < 150 Mo compressé) avec démarrage et RAM inférieurs à OpenCode officiel.

## 1. Réduire le runtime embarqué dans le binaire

- [ ] Supprimer **MCP** : `packages/core/src/mcp`, handlers serveur `mcp.*`, commandes CLI `mcp`, vues TUI, dépendances `@modelcontextprotocol/*` (~22 Mo `node_modules` + code binaire).
- [ ] Supprimer **codemode** : `packages/codemode`, `packages/core/src/codemode`, outils `execute`, REPL et hooks associés.
- [ ] Supprimer **plugin navigateur** : `packages/plugin-browser` et références core/serveur/TUI.
- [ ] Supprimer **process-daemon / PTY persistant** : `packages/process-daemon`, routes et helpers PTY persistants.
- [ ] Supprimer **fff** : dépendances `@ff-labs/fff-*`, bindings et fallback recherche standard.
- [ ] Supprimer le reste de **machines** : code `packages/core/src/machine`, handlers serveur, commandes CLI, schémas/protocoles si plus utilisés.
- [ ] Supprimer **sessions distantes / pairing / remote access** si non essentiels.
- [ ] Simplifier **providers** : garder OpenCode/OpenAI/Anthropic + compatible, supprimer protocoles/outils associés encore présents.
- [ ] Supprimer les outils/plugins intégrés non essentiels (websearch avancé, browser tunnel, automations, etc. à décider).
- [ ] Supprimer les assets restants non indispensables (thèmes alternatifs, sons optionnels, polices/images inutiles).

## 2. Réduire les dépendances

- [ ] Auditer `node_modules/.bun` et supprimer toute dépendance non importée par le runtime.
- [ ] Retirer les dépendances de dev du build final (déjà hors binaire, mais allège repo/install).
- [ ] Remplacer les grosses libs par des implémentations natives Bun quand possible.
- [ ] Vérifier les imports lourds dans `packages/core`, `packages/ai`, `packages/tui`, `packages/cli`.

## 3. Optimiser la compilation du binaire

- [ ] Builder avec **Bun 1.4.4** (version `packageManager`) pour comparer avec Bun 1.5.0.
- [ ] Activer le maximum de minification/tree-shaking et désactiver les sourcemaps en release (`sourcemap: "none"`).
- [ ] Vérifier que `--skip-web-ui` est bien utilisé et qu'aucun asset web n'est embarqué.
- [ ] Supprimer les plugins de build inutiles et les entrées multiples non nécessaires.
- [ ] Tester strip / compression (`gzip`, `xz`) et publier l'archive la plus petite.
- [ ] Comparer les tailles avant/après pour chaque changement.

## 4. Optimiser le démarrage et la RAM

- [ ] Mesurer une baseline : temps de démarrage TUI, temps de démarrage serveur, RSS TUI, RSS serveur.
- [ ] Lazy-load providers, outils, plugins et catalogues au premier usage.
- [ ] Ne charger les modèles qu'à la demande (sans snapshot embarqué, cache local).
- [ ] Réduire les migrations DB embarquées aux seules tables réellement utilisées.
- [ ] Différer les watchers et processus d'arrière-plan non nécessaires.
- [ ] Éviter de charger les plugins intégrés supprimés.
- [ ] Re-mesurer après chaque optimisation.

## 5. Distribution finale

- [ ] Script `build:release` produisant le binaire `opencode-lite` + archive + `SHA256SUMS`.
- [ ] Tester le binaire dans un `HOME` vide et hors du repo.
- [ ] Vérifier que le binaire écrit bien ses configs/données en mode portable.
- [ ] Documenter les tailles et fonctionnalités retirées dans le README.

## 6. Critères de réussite

- [ ] Binaire < 200 Mo décompressé, idéalement < 150 Mo compressé.
- [ ] RAM totale TUI + serveur inférieure à l'officiel.
- [ ] Démarrage plus rapide que l'officiel à froid.
- [ ] Aucune dépendance au repo ou à `node_modules` à l'exécution.
- [ ] Fonctionnalités de base intactes : session, prompt, streaming, fichiers, shell, providers retenus.
