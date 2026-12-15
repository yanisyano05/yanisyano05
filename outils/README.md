# Régénérer le bandeau

`assets/hero-light.png` et `assets/hero-dark.png` sont des captures de
`hero.html`. Un README de profil GitHub n'accepte ni CSS, ni classes, ni
`<style>` : le bandeau ne peut donc pas être du HTML, il doit être une image.
Elle est rendue dans un navigateur pour que Space Grotesk et JetBrains Mono
soient réellement appliquées, plutôt que de compter sur les polices du poste.

Les tokens de `hero.html` sont recopiés tels quels de
`yuxdev-platform/apps/web/src/app/globals.css` (`--ink`, `--gold`, `--paper`,
`--mute`), et le fond reprend `ServiceBackdrop` : halo chaud ancré en bas,
rayures ink masquées par deux arcs radiaux composés en `intersect`. Deux valeurs
s'écartent volontairement du site, et les commentaires du fichier disent
pourquoi : l'opacité du halo et la hauteur de sa boîte. Calibrées pour un hero
plein écran, elles transforment un bandeau de 400 px en tache orange.

```bash
npm install playwright
node rendu.mjs
```

Si Playwright réclame un build de Chromium absent du poste, pointer celui qui est
déjà installé plutôt que d'en télécharger un autre :

```bash
CHROMIUM="$LOCALAPPDATA/ms-playwright/chromium-1228/chrome-win64/chrome.exe" node rendu.mjs
```

Le rendu sort en 2560×800 (`deviceScaleFactor: 2`). GitHub affiche le README
autour de 860 px de large, donc l'image reste nette sur écran HiDPI.

# D'où vient la carte de statistiques

Elle n'est plus servie par l'instance publique de `github-readme-stats`, mais par
un déploiement Vercel dédié, alimenté par le fork
[yanisyano05/github-readme-stats](https://github.com/yanisyano05/github-readme-stats).

L'instance publique est partagée entre des dizaines de milliers de profils et
sature en permanence le quota de l'API GitHub. C'est ce qui produisait
`Could not fetch total commits` : `include_all_commits=true` passe par
`fetchTotalCommits`, qui interroge l'API de recherche, bien plus limitée que le
GraphQL. Avec un quota dédié, ce paramètre redevient utilisable, et le compteur
affiche le total depuis l'origine plutôt que la seule année écoulée.

Le déploiement lit une variable d'environnement `PAT_1`, définie dans les
réglages du projet Vercel. `src/common/retryer.js` compte les variables qui
correspondent à `/PAT_\d*$/` : sans aucune, l'API répond
`No GitHub API tokens found`. Le jeton est un jeton classique GitHub **sans
aucun scope coché**. Il ne sert qu'à faire passer le quota de 60 à 5000 requêtes
par heure, ne peut rien écrire, et ne voit que les dépôts publics. Les dépôts
privés sont donc hors des compteurs, et `count_private=true` serait sans effet.

Deux choses à surveiller. Si le jeton a une date d'expiration, la carte cassera
à l'échéance ; l'état se vérifie sur
`https://github-readme-stats-rose-two-78.vercel.app/api/status/pat-info`, qui
renvoie la validité et le quota restant. Et pour suivre les correctifs amont :
`gh repo sync yanisyano05/github-readme-stats`, le fork étant gardé identique à
l'amont pour que cette commande reste sans conflit.
