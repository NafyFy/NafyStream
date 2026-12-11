# 🎬 Nafy Stream — Plateforme Cinéma & Séries HD

> Interface web moderne, réactive et performante pour l'exploration et le streaming de films et séries en haute définition, propulsée par les données de The Movie Database (TMDb).

---

## 🌟 Nouvelles Fonctionnalités Majeures

### 1. 📺 Lecteur Vidéo Multi-Sources & Contrôles Séries
* **7 Serveurs de streaming intégrés** :
  * Serveur 1 : *Frembed* (VF/VOSTFR)
  * Serveur 2 : *Moviez* (VF)
  * Serveur 3 : *VidLink HD* (1080p)
  * Serveur 4 : *VidSrc VIP*
  * Serveur 5 : *MultiEmbed* (multilingue)
  * Serveur 6 : *2Embed* (secours)
  * Serveur 7 : *Embed.su* (secours)
* **Zapping d'épisodes en un clic** : Boutons *Épisode Précédent* et *Épisode Suivant* intégrés au lecteur.
* **Guide interactif des épisodes** : Cartes visuelles avec image miniature, titre réel et résumé de chaque épisode.

### 2. 🕒 "Continuer la lecture" (Watch History)
* Mémorisation automatique des 25 derniers titres visionnés avec saison et épisode en cours.
* Barre de progression et reprise instantanée depuis la page d'accueil.

### 3. 🏆 "Top 10 du jour en France"
* Section exclusive avec numéros géants stylisés inspirée de l'interface Netflix.

### 4. 🏷️ Filtrage Avancé par Plateformes Officielles
* Filtrez les contenus selon leur disponibilité sur les plateformes légales : **Netflix, Prime Video, Disney+, Canal+, Apple TV+**.

### 5. 🎨 Personnalisation des Thèmes & Paramètres
* **5 Thèmes de couleurs** : Rouge brique, Bleu Cyber, Or Prestige, Violet Néo, Émeraude.
* **Sauvegarde & Restauration** : Exportez et importez vos favoris et votre historique en fichier JSON pour changer d'appareil sans rien perdre.

### 6. ℹ️ Modale Enrichie
* 4 Onglets interactifs :
  1. *Synopsis & Bande-annonce* officielle YouTube
  2. *Avis des spectateurs* en direct de TMDb
  3. *Plateformes officielles* de diffusion en France
  4. *Casting complet*

---

## 🏛️ Architecture Modulaire Professionnelle

Le projet suit une séparation stricte des responsabilités sans dépendance lourde, compatible à la fois avec un double-clic local (`file:///`) et n'importe quel serveur web :

```text
SiteStreaming/
├── index.html                 # Point d'entrée principal HTML5
├── manifest.json              # Configuration PWA (Installable comme une application)
├── favicon.png
├── css/
│   ├── variables.css          # Design tokens & 5 thèmes de couleurs
│   ├── base.css               # Reset, typographie, boutons, notifications
│   ├── components.css         # Header, hero banner, cartes, carrousels, modales
│   ├── player.css             # Lecteur vidéo cinéma, contrôles séries & serveurs
│   └── responsive.css         # Adaptations tablettes et mobiles
└── js/
    ├── config.js              # Configuration globale, clés TMDb & serveurs
    ├── storage.js             # Gestionnaire LocalStorage (Favoris, Historique, Thèmes)
    ├── api.js                 # Client API TMDb avec mise en cache mémoire
    ├── router.js              # Routeur client SPA (#hash) anti-bug au refresh
    ├── ui.js                  # Gestionnaire d'interface, modales, toasts & cartes
    ├── player.js              # Moteur du lecteur vidéo & zapping d'épisodes
    └── app.js                 # Orchestration principale & cycle de vie
```

---

## 🚀 Utilisation & Déploiement

* **Lancement direct** : Double-cliquez simplement sur `index.html`.
* **Serveur local (optionnel)** :
  ```bash
  npx serve .
  # ou
  python -m http.server 3000
  ```
