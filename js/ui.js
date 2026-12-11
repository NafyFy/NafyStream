/**
 * NAFY STREAM — GESTIONNAIRE DE L'INTERFACE UTILISATEUR, MODALS & INTERACTIONS
 */

window.Nafy = window.Nafy || {};

Nafy.UI = {
    toastTimeout: null,

    // ================= NOTIFICATION TOAST =================
    showToast(message, iconClass = 'fa-circle-check') {
        const toast = document.getElementById('toastNotification');
        const msgEl = document.getElementById('toastMessage');
        const iconEl = document.getElementById('toastIcon');

        if (!toast || !msgEl) return;

        msgEl.textContent = message;
        iconEl.className = `fa-solid ${iconClass}`;

        toast.classList.add('show');
        clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    },

    // ================= FABRICATION DES CARTES =================
    // Film, Série ou Animé (animation japonaise)
    typeOf(item, mediaType) {
        if (item.original_language === 'ja' && (item.genre_ids || []).includes(16)) return { key: 'anime', label: 'Animé' };
        return mediaType === 'tv' ? { key: 'tv', label: 'Série' } : { key: 'movie', label: 'Film' };
    },

    // Jaquette : l'affiche, ou à défaut le titre écrit sur un boîtier vide
    posterHtml(item, title) {
        return item.poster_path
            ? `<img src="${Nafy.Config.TMDB_IMAGE_BASE}${item.poster_path}" alt="" loading="lazy" width="342" height="513">`
            : `<span class="card-noposter">${this.escapeHtml(title)}</span>`;
    },

    // Boîtier DVD : le titre est un vrai bouton qui couvre toute la carte (clavier compris)
    createMediaCard(item, mediaType = 'movie') {
        const card = document.createElement('div');
        card.className = 'media-card';

        const title = item.title || item.name || 'Titre inconnu';
        const releaseDate = item.release_date || item.first_air_date || '';
        const year = releaseDate ? releaseDate.substring(0, 4) : '';
        const rating = item.vote_average ? item.vote_average.toFixed(1) : null;
        const type = this.typeOf(item, mediaType);
        const isSaved = Nafy.Storage.isInWatchlist(item.id, mediaType);
        const userRating = Nafy.Storage.getRating(item.id, mediaType);

        card.innerHTML = `
            <div class="card-poster-wrapper">
                ${this.posterHtml(item, title)}
                ${userRating > 0 ? `<div class="card-user-rating-badge"><i class="fa-solid fa-star"></i> ${userRating}/5</div>` : ''}
                <button class="card-bookmark-btn ${isSaved ? 'saved' : ''}" type="button" title="${isSaved ? 'Retirer de Ma Liste' : 'Ajouter à Ma Liste'}" aria-label="${isSaved ? 'Retirer de Ma Liste' : 'Ajouter à Ma Liste'}" aria-pressed="${isSaved}" onclick="event.stopPropagation(); Nafy.UI.handleCardBookmark(this, ${item.id})">
                    <i class="${isSaved ? 'fa-solid' : 'fa-regular'} fa-bookmark" aria-hidden="true"></i>
                </button>
            </div>
            <div class="card-info">
                <h3 class="card-title"><button class="card-open" type="button" title="${this.escapeHtml(title)}">${this.escapeHtml(title)}</button></h3>
                <div class="card-meta-line">
                    <span class="type-tag type-${type.key}">${type.label}</span>
                    ${year ? `<span>${year}</span>` : ''}
                    ${rating ? `<span class="card-meta-rating" aria-label="Note TMDB ${rating}"><i class="fa-solid fa-star" aria-hidden="true"></i> ${rating}</span>` : ''}
                </div>
            </div>
        `;

        card._mediaData = item;
        card._mediaType = mediaType;
        card.querySelector('.card-open').onclick = () => this.openInfoModal(item.id, mediaType);

        return card;
    },

    // Top 10 : un boîtier avec une étiquette de rang collée dessus
    createTop10Card(item, rank) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'top10-card';
        const isTv = item.media_type === 'tv' || (!item.title && item.name);
        const title = item.title || item.name || 'Titre inconnu';
        card.setAttribute('aria-label', `N° ${rank} : ${title}`);

        card.innerHTML = `
            <span class="top10-poster-box">${this.posterHtml(item, title)}</span>
            <span class="top10-rank-number" aria-hidden="true">${rank}</span>
        `;

        card.onclick = () => this.openInfoModal(item.id, isTv ? 'tv' : 'movie');
        return card;
    },

    createResumeCard(item) {
        const card = document.createElement('div');
        card.className = 'resume-card';
        const isTv = item.media_type === 'tv';
        const subtitle = isTv ? `Saison ${item.season || 1} • Épisode ${item.episode || 1}` : 'Reprendre la lecture';
        const bgUrl = item.backdrop_path 
            ? `${Nafy.Config.TMDB_BACKDROP_BASE}${item.backdrop_path}` 
            : (item.poster_path ? `${Nafy.Config.TMDB_IMAGE_BASE}${item.poster_path}` : '');

        card.innerHTML = `
            <div class="resume-thumb" style="background-image: url('${bgUrl}');">
                <button class="resume-remove-btn" type="button" title="Supprimer de l'historique" aria-label="Retirer ${this.escapeHtml(item.title)} de l'historique" onclick="event.stopPropagation(); Nafy.UI.handleRemoveResume(${item.id}, '${item.media_type === 'tv' ? 'tv' : 'movie'}')">
                    <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
                <div class="resume-progress-bar"><div class="resume-progress-fill"></div></div>
            </div>
            <div class="resume-info">
                <button class="card-open resume-title" type="button">${this.escapeHtml(item.title)}</button>
                <div class="resume-subtitle">${subtitle}</div>
            </div>
        `;

        card.querySelector('.card-open').onclick = () => {
            Nafy.Router.navigate(`watch/${item.media_type}/${item.id}/${item.season || 1}/${item.episode || 1}`);
        };

        return card;
    },

    createSagaCard(saga) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'saga-card';
        card.dataset.category = saga.category || 'all';
        card.dataset.name = (saga.name || '').toLowerCase();
        
        const countLabel = saga.count > 1 ? `${saga.count} films` : `${saga.count} film`;
        
        card.innerHTML = `
            <span class="saga-backdrop" style="background-image: url('${saga.backdrop}');"></span>
            <span class="saga-overlay"></span>
            <span class="saga-content">
                <span class="saga-meta-row">
                    <span class="saga-pill-tag"><i class="fa-solid ${saga.icon}" aria-hidden="true"></i> ${countLabel}</span>
                </span>
                <span class="saga-name">${this.escapeHtml(saga.name)}</span>
            </span>
            <span class="saga-hover-action" aria-hidden="true">
                <span class="saga-hover-btn"><i class="fa-solid fa-arrow-right"></i></span>
            </span>
        `;
        card.onclick = () => {
            Nafy.Router.navigate(`collection/${saga.id}`);
        };
        return card;
    },

    handleCardBookmark(btn, id) {
        const card = btn.closest('.media-card');
        if (!card || !card._mediaData) return;
        const item = card._mediaData;
        const mediaType = card._mediaType || 'movie';
        const isSaved = Nafy.Storage.toggleWatchlist(item, mediaType);
        const label = isSaved ? 'Retirer de Ma Liste' : 'Ajouter à Ma Liste';
        btn.title = label;
        btn.setAttribute('aria-label', label);
        btn.setAttribute('aria-pressed', isSaved);

        if (isSaved) {
            btn.classList.add('saved');
            btn.querySelector('i').className = 'fa-solid fa-bookmark';
            Nafy.UI.showToast(`"${item.title || item.name}" ajouté à Ma Liste !`, 'fa-circle-check');
        } else {
            btn.classList.remove('saved');
            btn.querySelector('i').className = 'fa-regular fa-bookmark';
            Nafy.UI.showToast(`"${item.title || item.name}" retiré de Ma Liste`, 'fa-trash-can');
            if (Nafy.Router.currentRoute === 'watchlist') {
                Nafy.App.renderWatchlist();
            }
        }
    },

    handleRemoveResume(id, mediaType) {
        Nafy.Storage.removeFromHistory(id, mediaType);
        Nafy.App.renderResumeRow();
        this.showToast("Titre retiré de l'historique", 'fa-trash-can');
    },

    // ================= SYSTÈME DE NOTATION PERSONNELLE =================
    renderStarRating(containerId, mediaId, mediaData, mediaType = 'movie') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const currentRating = Nafy.Storage.getRating(mediaId, mediaType);

        container.innerHTML = `
            <div class="star-rating-widget">
                <span class="star-label">Votre note :</span>
                <div class="stars-row" data-id="${mediaId}">
                    ${[1, 2, 3, 4, 5].map(star => `
                        <button class="star-btn ${star <= currentRating ? 'filled' : ''}" data-star="${star}" title="${star} étoile(s)">
                            <i class="fa-solid fa-star"></i>
                        </button>
                    `).join('')}
                </div>
                <span class="rating-display-text">${currentRating > 0 ? `${currentRating}/5 ★` : 'Non noté'}</span>
            </div>
        `;

        const stars = container.querySelectorAll('.star-btn');
        stars.forEach(btn => {
            btn.onclick = () => {
                const starVal = parseInt(btn.dataset.star, 10);
                const newRating = starVal === currentRating ? 0 : starVal;
                Nafy.Storage.setRating(mediaId, newRating, mediaData, mediaType);
                this.renderStarRating(containerId, mediaId, mediaData, mediaType);
                this.showToast(newRating > 0 ? `Noté ${newRating}/5 étoiles !` : 'Note retirée', 'fa-star');
            };
        });
    },

    // ================= RECHERCHES RÉCENTES =================
    renderRecentSearches() {
        const container = document.getElementById('recentSearchesBox');
        if (!container) return;

        const list = Nafy.Storage.getRecentSearches();
        if (list.length === 0) {
            container.innerHTML = '';
            container.style.display = 'none';
            return;
        }

        container.style.display = 'flex';
        container.innerHTML = `
            <span class="recent-title">Recherches récentes :</span>
            <div class="recent-pills">
                ${list.map(q => `
                    <button class="recent-pill" onclick="Nafy.Router.navigate('search/${encodeURIComponent(q)}')">
                        ${this.escapeHtml(q)}
                    </button>
                `).join('')}
            </div>
            <button class="clear-recent-btn" onclick="Nafy.Storage.clearRecentSearches(); Nafy.UI.renderRecentSearches();" title="Effacer l'historique de recherche">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
    },

    // ================= SURPRENEZ-MOI (SHUFFLE ALÉATOIRE) =================
    async triggerRandomSurprise() {
        this.showToast("Sélection d'un titre aléatoire...", "fa-shuffle");
        const title = await Nafy.Api.getRandomTitle(Math.random() > 0.4 ? 'movie' : 'tv');
        if (title) {
            this.showToast(`Titre sélectionné : ${title.title || title.name}`);
            this.openInfoModal(title.id, title.media_type || 'movie');
        } else {
            this.showToast("Impossible de piocher un titre pour le moment", "fa-circle-exclamation");
        }
    },

    // ================= MODAL D'INFORMATIONS ÉTENDU =================
    async openInfoModal(id, mediaType = 'movie') {
        const modal = document.getElementById('infoModal');
        if (!modal) return;
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        const requestId = this.modalRequestId = (this.modalRequestId || 0) + 1;
        document.querySelectorAll('.modal-saga-link').forEach(el => el.remove());

        this.switchModalTab('synopsis');

        document.getElementById('modalTitle').textContent = 'Chargement...';
        document.getElementById('modalOverview').textContent = '';
        document.getElementById('modalTrailerContainer').style.display = 'none';
        document.getElementById('modalTrailerIframe').src = '';
        document.getElementById('modalCastList').innerHTML = '';
        document.getElementById('modalGenresList').innerHTML = '';
        document.getElementById('modalReviewsList').innerHTML = '<p class="text-muted">Chargement des avis...</p>';
        document.getElementById('modalProvidersList').innerHTML = '<p class="text-muted">Chargement des plateformes...</p>';

        try {
            const data = await Nafy.Api.getDetails(id, mediaType);
            if (requestId !== this.modalRequestId) return; // un autre titre a été ouvert entre-temps
            const title = data.title || data.name;
            const year = (data.release_date || data.first_air_date || '—').substring(0, 4);
            const rating = data.vote_average ? data.vote_average.toFixed(1) : '—';
            const runtime = data.runtime ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m` : (data.number_of_seasons ? `${data.number_of_seasons} saison(s)` : '—');
            
            const banner = document.getElementById('modalBanner');
            if (data.backdrop_path) {
                banner.style.backgroundImage = `url('${Nafy.Config.TMDB_BACKDROP_BASE}${data.backdrop_path}')`;
            } else if (data.poster_path) {
                banner.style.backgroundImage = `url('${Nafy.Config.TMDB_IMAGE_BASE}${data.poster_path}')`;
            }

            document.getElementById('modalTitle').textContent = title;
            document.getElementById('modalRating').innerHTML = `<i class="fa-solid fa-star"></i> ${rating}`;
            document.getElementById('modalYear').textContent = year;
            document.getElementById('modalType').textContent = mediaType === 'tv' ? 'Série TV' : 'Film';
            document.getElementById('modalRuntime').textContent = runtime;
            document.getElementById('modalOverview').textContent = data.overview || "Aucun synopsis disponible en français pour ce titre.";
            document.getElementById('modalReleaseDate').textContent = data.release_date || data.first_air_date || 'Non communiquée';
            document.getElementById('modalVotes').textContent = `${rating} / 10 (${data.vote_count || 0} avis)`;
            document.getElementById('modalStatus').textContent = data.status || 'Disponible';

            // Notation personnelle dans la modale
            this.renderStarRating('modalStarRatingBox', id, data, mediaType);

            // Genres
            const genresList = document.getElementById('modalGenresList');
            genresList.innerHTML = '';
            if (data.genres) {
                data.genres.forEach(g => {
                    const span = document.createElement('span');
                    span.className = 'genre-tag-item';
                    span.textContent = g.name;
                    genresList.appendChild(span);
                });
            }

            // Bande-annonce
            const trailerContainer = document.getElementById('modalTrailerContainer');
            const trailerIframe = document.getElementById('modalTrailerIframe');
            if (data.videos && data.videos.results && data.videos.results.length > 0) {
                const trailer = data.videos.results.find(v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')) || data.videos.results[0];
                if (trailer && trailer.key) {
                    trailerIframe.src = `https://www.youtube.com/embed/${trailer.key}?rel=0`;
                    trailerContainer.style.display = 'block';
                }
            }

            // Distribution cliquable (Acteur / Réalisateur)
            const castList = document.getElementById('modalCastList');
            castList.innerHTML = '';
            if (data.credits && data.credits.cast) {
                data.credits.cast.slice(0, 10).forEach(actor => {
                    const chip = document.createElement('button');
                    chip.className = 'cast-chip clickable';
                    chip.innerHTML = `${this.escapeHtml(actor.name)} <span class="cast-role">${actor.character ? `(${this.escapeHtml(actor.character)})` : ''}</span>`;
                    chip.onclick = () => {
                        this.closeInfoModal();
                        Nafy.Router.navigate(`person/${actor.id}/${encodeURIComponent(actor.name)}`);
                    };
                    castList.appendChild(chip);
                });
            }

            // Avis / Reviews
            const reviewsContainer = document.getElementById('modalReviewsList');
            reviewsContainer.innerHTML = '';
            if (data.reviews && data.reviews.results && data.reviews.results.length > 0) {
                data.reviews.results.slice(0, 4).forEach(r => {
                    const box = document.createElement('div');
                    box.className = 'review-item-box';
                    box.style.marginBottom = '14px';
                    box.style.padding = '12px';
                    box.style.background = 'rgba(244,237,228,0.04)';
                    box.style.borderRadius = '8px';
                    box.innerHTML = `
                        <strong style="color:var(--text-main); font-size:0.9rem;">${this.escapeHtml(r.author)}</strong>
                        <p style="color:var(--text-muted); font-size:0.85rem; line-height:1.5; margin-top:6px;">${this.escapeHtml(r.content.substring(0, 320))}...</p>
                    `;
                    reviewsContainer.appendChild(box);
                });
            } else {
                reviewsContainer.innerHTML = '<p class="text-muted" style="font-size:0.9rem;">Aucun avis de spectateur répertorié pour ce titre.</p>';
            }

            // Plateformes légales (Watch providers)
            const provContainer = document.getElementById('modalProvidersList');
            provContainer.innerHTML = '';
            const frProviders = data['watch/providers'] && data['watch/providers'].results && data['watch/providers'].results.FR;
            if (frProviders && frProviders.flatrate && frProviders.flatrate.length > 0) {
                frProviders.flatrate.forEach(p => {
                    const pill = document.createElement('span');
                    pill.className = 'genre-tag-item';
                    pill.style.background = 'rgba(244,237,228,0.12)';
                    pill.innerHTML = `<i class="fa-solid fa-play" style="font-size:0.75rem; margin-right:4px;"></i> ${this.escapeHtml(p.provider_name)}`;
                    provContainer.appendChild(pill);
                });
            } else {
                provContainer.innerHTML = '<p class="text-muted" style="font-size:0.9rem;">Non disponible sur les abonnements officiels en France.</p>';
            }

            // Saga / Franchise liée
            if (data.belongs_to_collection) {
                const sagaBanner = document.createElement('div');
                sagaBanner.className = 'modal-saga-link';
                sagaBanner.innerHTML = `
                    <i class="fa-solid fa-layer-group" style="color:var(--primary);"></i>
                    <span>Fait partie de la collection <strong>${this.escapeHtml(data.belongs_to_collection.name)}</strong></span>
                    <button class="btn btn-sm btn-secondary" onclick="Nafy.UI.closeInfoModal(); Nafy.Router.navigate('collection/${data.belongs_to_collection.id}')">Voir la saga</button>
                `;
                document.querySelector('.modal-main-col').prepend(sagaBanner);
            }

            // Boutons d'action du modal
            const playBtn = document.getElementById('modalPlayBtn');
            playBtn.onclick = () => {
                this.closeInfoModal();
                Nafy.Router.navigate(`watch/${mediaType}/${id}`);
            };

            const bookmarkBtn = document.getElementById('modalBookmarkBtn');
            this.updateBookmarkButton(bookmarkBtn, id, mediaType);
            bookmarkBtn.onclick = () => {
                Nafy.Storage.toggleWatchlist(data, mediaType);
                this.updateBookmarkButton(bookmarkBtn, id, mediaType);
            };

        } catch (err) {
            console.error("Erreur détails modal :", err);
        }
    },

    closeInfoModal() {
        const modal = document.getElementById('infoModal');
        if (modal) modal.style.display = 'none';
        document.body.style.overflow = '';
        const iframe = document.getElementById('modalTrailerIframe');
        if (iframe) iframe.src = '';
    },

    switchModalTab(tabId) {
        document.querySelectorAll('.modal-tab-btn').forEach(btn => {
            if (btn.dataset.tab === tabId) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        document.querySelectorAll('.modal-tab-content').forEach(c => {
            if (c.id === `modalTab-${tabId}`) c.classList.add('active');
            else c.classList.remove('active');
        });
    },

    updateBookmarkButton(btn, id, mediaType = 'movie') {
        if (!btn) return;
        const isSaved = Nafy.Storage.isInWatchlist(id, mediaType);
        btn.innerHTML = `<i class="${isSaved ? 'fa-solid' : 'fa-regular'} fa-bookmark"></i> ${isSaved ? 'Dans Ma Liste' : 'Ma Liste'}`;
        if (isSaved) btn.classList.add('btn-primary');
        else btn.classList.remove('btn-primary');
    },

    // ================= MODAL DE PARAMÈTRES & STATISTIQUES =================
    openSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (!modal) return;

        // Met à jour les stats en direct
        this.renderStatsDashboard();

        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    },

    closeSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) modal.style.display = 'none';
        document.body.style.overflow = '';
    },

    renderStatsDashboard() {
        const stats = Nafy.Storage.getStats();
        const container = document.getElementById('settingsStatsBox');
        if (!container) return;

        container.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <span class="stat-num">${stats.moviesCount}</span>
                    <span class="stat-title">Films visionnés</span>
                </div>
                <div class="stat-card">
                    <span class="stat-num">${stats.episodesCount}</span>
                    <span class="stat-title">Épisodes vus</span>
                </div>
                <div class="stat-card">
                    <span class="stat-num">${stats.totalHoursFormatted}</span>
                    <span class="stat-title">Temps estimé</span>
                </div>
                <div class="stat-card">
                    <span class="stat-num">${stats.ratingsCount}</span>
                    <span class="stat-title">Titres notés</span>
                </div>
            </div>
        `;
    },

    THEMES: { violet: 'Violet', monroi: 'Mon Roi', bleu: 'Bleu nuit', sapin: 'Sapin', rose: 'Rose', brique: 'Brique' },
    // Anciens noms de thèmes encore enregistrés chez certains
    LEGACY_THEMES: { red: 'brique', blue: 'bleu', gold: 'monroi', purple: 'violet', green: 'sapin' },

    applyTheme(themeName) {
        const name = this.THEMES[themeName] ? themeName : (this.LEGACY_THEMES[themeName] || 'violet');
        document.documentElement.setAttribute('data-theme', name);
        document.querySelectorAll('.theme-swatch').forEach(s => {
            const active = s.dataset.theme === name;
            s.classList.toggle('active', active);
            s.setAttribute('aria-pressed', active);
        });
        return name;
    },

    setTheme(themeName) {
        const name = this.applyTheme(themeName);
        const settings = Nafy.Storage.getSettings();
        settings.theme = name;
        Nafy.Storage.saveSettings(settings);
        this.showToast(`Thème : ${this.THEMES[name]}`, 'fa-palette');
    },

    escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
};
