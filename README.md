# Nafy

Le petit coin films, séries et animés de Nafy, pour les copains et la famille.
Une vieille étagère de DVD dans le salon, version site web.

Les fiches (titres, affiches, résumés, acteurs) viennent de [The Movie Database (TMDB)](https://www.themoviedb.org/).
Le site n'héberge aucune vidéo : le lecteur les va chercher sur des serveurs externes.

## Ce qu'on y trouve

- **Ce soir on regarde…** : on choisit un film, une série ou un animé, en VF ou en VOSTFR, et on tire au sort.
- **Des étagères** : reprendre la lecture, le top 10 du jour (mondial), ce qui tourne cette semaine, les valeurs sûres…
- **Films, Séries, Animés, Tendances** : catalogues avec tri, année et note minimale.
- **Sagas** : les grandes franchises, film par film, dans l'ordre de sortie.
- **Ma Liste** : les titres mis de côté, gardés dans le navigateur.
- **Le lecteur** : 7 serveurs au choix, VF ou VOSTFR, épisodes et saisons, plein écran.
  Raccourcis : `F` plein écran, `N` / `P` épisode suivant ou précédent, `S` serveur suivant.
- **Thèmes** : Violet, Mon Roi (jaune), Bleu nuit, Sapin, Rose, Brique. Pas de mode clair.
- **Sauvegarde** : export et import de la liste et de l'historique en JSON, pour changer d'appareil.

## Serveurs

| | Source |
|---|---|
| Serveur 1 | Frembed (VF/VOSTFR) |
| Serveur 2 | Moviez |
| Serveur 3 | VidLink |
| Serveur 4 | VidSrc |
| Serveur 5 | MultiEmbed |
| Serveur 6 | 2Embed |
| Serveur 7 | Embed.su |

Si Frembed change d'adresse, il suffit de modifier `FREMBED_DOMAIN` dans `js/config.js`.

## Lancer le site

Vanilla HTML, CSS et JavaScript : rien à installer, pas de build.

```bash
python -m http.server 8765
# puis ouvrir http://localhost:8765
```

Un double-clic sur `index.html` marche aussi, mais sans le cache hors ligne (le service worker a besoin d'un serveur).

## Organisation

```text
index.html         page unique (navigation par #adresse)
manifest.json      installation comme une appli
sw.js              cache hors ligne ; changer CACHE_NAME à chaque mise à jour
css/
  variables.css    couleurs, tailles, espacements et thèmes
  base.css         typographie, boutons, focus clavier, moins d'animations
  components.css   en-tête, « Ce soir », étagères, boîtiers DVD, fiches, sagas, pied de page
  player.css       lecteur, serveurs, épisodes
  responsive.css   tablette et mobile
js/
  config.js        clé TMDB, serveurs, sagas
  storage.js       liste, historique, réglages (localStorage)
  api.js           appels TMDB avec petit cache
  router.js        pages selon l'adresse
  ui.js            cartes, fiches, toasts, thèmes
  player.js        lecteur et raccourcis
  app.js           accueil, catalogues, recherche, sagas
```

Polices : Fraunces (titres) et Instrument Sans (texte), via Google Fonts.
