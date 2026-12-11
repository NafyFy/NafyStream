/**
 * NAFY STREAM — ROUTEUR SPA CLIENT (HASH ROUTER AVANCÉ)
 */

window.Nafy = window.Nafy || {};

Nafy.Router = {
    currentRoute: '',
    previousRoute: 'home',

    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        this.handleRoute();
    },

    navigate(hash, replace = false) {
        const cleanHash = hash.startsWith('#') ? hash : `#${hash}`;
        if (replace) {
            history.replaceState(null, '', cleanHash);
            this.handleRoute();
        } else {
            window.location.hash = cleanHash;
        }
    },

    handleRoute() {
        const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
        
        if (!rawHash || rawHash === 'home') {
            this.setSection('home');
            Nafy.App.renderHome();
            return;
        }

        const parts = rawHash.split('/');
        const route = parts[0];

        if (route === 'watch') {
            const mediaType = parts[1] || 'movie';
            const id = parts[2];
            const season = parseInt(parts[3] || '1', 10);
            const episode = parseInt(parts[4] || '1', 10);
            if (id) {
                this.setSection('player');
                Nafy.Player.play(id, mediaType, season, episode, false);
                return;
            }
        } else if (route === 'genre') {
            const genreId = parseInt(parts[1], 10);
            const genreName = decodeURIComponent(parts[2] || '');
            if (!isNaN(genreId)) {
                this.setSection('browse');
                Nafy.App.loadGenreCatalog(genreId, genreName);
                return;
            }
        } else if (route === 'provider') {
            const providerId = parseInt(parts[1], 10);
            const providerName = decodeURIComponent(parts[2] || '');
            if (!isNaN(providerId)) {
                this.setSection('browse');
                Nafy.App.loadProviderCatalog(providerId, providerName);
                return;
            }
        } else if (route === 'sagas') {
            this.setSection('sagas');
            Nafy.App.renderSagas();
            return;
        } else if (route === 'collection') {
            const colId = parseInt(parts[1], 10);
            if (!isNaN(colId)) {
                this.setSection('collection');
                Nafy.App.loadCollection(colId);
                return;
            }
        } else if (route === 'person') {
            const personId = parseInt(parts[1], 10);
            const personName = decodeURIComponent(parts[2] || '');
            if (!isNaN(personId)) {
                this.setSection('person');
                Nafy.App.loadPersonFilmography(personId, personName);
                return;
            }
        } else if (route === 'ratings') {
            this.setSection('ratings');
            Nafy.App.renderRatings();
            return;
        } else if (route === 'search') {
            const query = decodeURIComponent(parts.slice(1).join('/') || '');
            if (query) {
                this.setSection('search');
                Nafy.App.search(query, false);
                return;
            }
        } else if (route === 'anime') {
            this.setSection('browse', 'anime');
            Nafy.App.loadCatalog('anime', 'Animés');
            return;
        } else if (route === 'movies') {
            this.setSection('browse', 'movies');
            Nafy.App.loadCatalog('movie', 'Films');
            return;
        } else if (route === 'series') {
            this.setSection('browse', 'series');
            Nafy.App.loadCatalog('tv', 'Séries TV');
            return;
        } else if (route === 'trending') {
            this.setSection('browse', 'trending');
            Nafy.App.loadCatalog('trending', 'Tendances');
            return;
        } else if (route === 'watchlist') {
            this.setSection('watchlist');
            Nafy.App.renderWatchlist();
            return;
        }

        // Par défaut : Accueil
        this.setSection('home');
        Nafy.App.renderHome();
    },

    // navTarget : le lien de menu à surligner quand plusieurs pages partagent une section (Films, Séries…)
    setSection(sectionId, navTarget = sectionId) {
        // Quitter le lecteur décharge la vidéo, sinon le son continue en arrière-plan
        if (this.currentRoute === 'player' && sectionId !== 'player') {
            const playerBox = document.getElementById('player-container');
            if (playerBox) playerBox.innerHTML = '';
        }
        if (this.currentRoute !== sectionId && this.currentRoute !== 'player') {
            this.previousRoute = this.currentRoute;
        }
        this.currentRoute = sectionId;

        // Quitte le mode cinéma si actif
        if (Nafy.Player && Nafy.Player.isCinemaMode) {
            Nafy.Player.toggleCinemaMode(false);
        }

        // Masque toutes les sections
        document.querySelectorAll('.view-section').forEach(sec => sec.style.display = 'none');

        // Met à jour la classe active sur les liens nav desktop & mobile
        document.querySelectorAll('.nav-link, .bottom-nav-item').forEach(link => {
            if (link.dataset.target === navTarget) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Affiche la section cible
        const targetEl = document.getElementById(`${sectionId}-section`);
        if (targetEl) targetEl.style.display = 'block';
    }
};
