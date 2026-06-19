const promoCartStorageKey = 'playhub_promo_week_cart';
let promoCart = [];

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('gamesGrid');
    const loading = document.getElementById('loading');
    const searchInput = document.getElementById('searchInput');
    const promoExpiredState = document.getElementById('promoExpiredState');
    const promoWeekSubtitle = document.getElementById('promoWeekSubtitle');
    const noResults = document.getElementById('noResults');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const nextOfferDate = new Date(2026, 4, 13, 0, 0, 0);
    const flashDealExpireDate = new Date(2026, 6, 1, 0, 0, 0);
    const countdownFields = {
        days: document.querySelector('[data-unit="days"]'),
        hours: document.querySelector('[data-unit="hours"]'),
        minutes: document.querySelector('[data-unit="minutes"]'),
        seconds: document.querySelector('[data-unit="seconds"]')
    };
    let allGames = [];
    let filteredGames = [];
    let currentPage = 1;
    const itemsPerPage = 20;
    let countdownIntervalId = null;

    loadPromoCart();

    const isBeforeNextOffer = new Date() < nextOfferDate;

    let currentFilters = {
        search: '',
        type: 'all',
        platform: 'all',
        priceRange: 'all',
        sortOrder: 'default'
    };

    if (isBeforeNextOffer) {
        showExpiredState();
    } else {
        renderFlashDeals();
        // Run a simple reveal animation that keeps the section space reserved
        try { runIntroAnimation(); } catch (e) { console.warn('Intro animation failed', e); }
        updateFlashDealCountdown();
        window.setInterval(updateFlashDealCountdown, 1000);
        loadPromocoesSemanaData()
            .then(data => {
                console.log('Games loaded:', data.length);
                allGames = processData(data);
                applyFilters();
                loading.style.display = 'none';
            })
            .catch(err => {
                console.error('Error loading games:', err);
                loading.innerText = 'Erro ao carregar promoções. Tente novamente mais tarde.';
            });
    }

    function showExpiredState() {
        if (promoExpiredState) {
            promoExpiredState.style.display = 'block';
        }

        if (promoWeekSubtitle) {
            promoWeekSubtitle.innerHTML = 'Prepare-se para a nova oferta semanal que está chegando.';
        }

        document.title = 'Promoções da Semana - Próxima oferta em 13/05/2026';

        const featuresBar = document.querySelector('.promo-features-bar');
        const searchRow = document.querySelector('.search-and-filter-row');
        const mobileFilters = document.getElementById('mobileFilters');
        const gridContainer = grid ? grid.closest('.container') : null;
        const loadMoreWrapper = loadMoreBtn ? loadMoreBtn.parentElement : null;

        if (featuresBar) featuresBar.style.display = 'none';
        if (searchRow) searchRow.style.display = 'none';
        if (mobileFilters) mobileFilters.style.display = 'none';
        if (grid) grid.style.display = 'none';
        if (loadMoreWrapper) loadMoreWrapper.style.display = 'none';
        if (noResults) noResults.style.display = 'none';
        if (loading) loading.style.display = 'none';
        if (gridContainer) gridContainer.style.display = 'none';

        updateCountdown();
        countdownIntervalId = window.setInterval(updateCountdown, 1000);
    }

    function updateCountdown() {
        const remainingMs = nextOfferDate.getTime() - Date.now();
        const safeRemainingMs = Math.max(0, remainingMs);

        const totalSeconds = Math.floor(safeRemainingMs / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (countdownFields.days) countdownFields.days.textContent = String(days).padStart(2, '0');
        if (countdownFields.hours) countdownFields.hours.textContent = String(hours).padStart(2, '0');
        if (countdownFields.minutes) countdownFields.minutes.textContent = String(minutes).padStart(2, '0');
        if (countdownFields.seconds) countdownFields.seconds.textContent = String(seconds).padStart(2, '0');

        if (remainingMs <= 0 && countdownIntervalId) {
            window.clearInterval(countdownIntervalId);
            countdownIntervalId = null;
        }
    }

    async function loadPromocoesSemanaData() {
        const candidates = ['promocoes_psn.json', 'public/promocoes_psn.json'];
        let lastError = null;

        for (const candidate of candidates) {
            try {
                const response = await fetch(candidate);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                console.log(`Promoções semana loaded from: ${candidate}`);
                return data;
            } catch (err) {
                lastError = err;
            }
        }

        throw lastError || new Error('Could not load promocoes_psn.json');
    }

    function processData(data) {
        return data.map(item => {
            // Parse price from current price field (which is sometimes the discounted PSN price, but often the base price in this logic flow)
            let originalPrice = 0;
            if (item.preco_atual) {
                const priceStr = String(item.preco_atual).replace('R$', '').replace('.', '').replace(',', '.').trim();
                originalPrice = parseFloat(priceStr);
            }

            // Original PSN Price (the "De:" value) - Parse strictly for calculation
            let originalPSNPriceStr = item.preco_original || item.preco_atual;
            let originalPSNPriceVal = originalPrice;
            if (item.preco_original) {
                const originalStr = String(item.preco_original).replace('R$', '').replace('.', '').replace(',', '.').trim();
                originalPSNPriceVal = parseFloat(originalStr);
            }

            // Determine platforms
            const consoleStr = (item.console || '').toUpperCase();
            const isPS4 = consoleStr.includes('PS4');
            const isPS5 = consoleStr.includes('PS5');
            const isCrossGen = isPS4 && isPS5;

            // Calculate Base Final Price (before rounding)
            // Rule: PS4 & PS5 -> 40% off, Else -> 30% off (Base logic)
            const baseDiscountPercent = isCrossGen ? 0.40 : 0.30;
            let finalPrice = originalPrice * (1 - baseDiscountPercent);

            // Apply Rounding Rule / Overrides
            const nameLower = (item.nome || '').toLowerCase();

            let intPrice = Math.floor(finalPrice);
            let unit = intPrice % 10;
            if (unit <= 4) {
                intPrice += (4 - unit);
            } else {
                intPrice += (9 - unit);
            }
            finalPrice = intPrice + 0.90;

            if (nameLower === 'red dead redemption 2') {
                finalPrice = 49.90;
            } else if (nameLower.includes('edição standard do ea sports fc') && nameLower.includes('26')) {
                finalPrice = 59.90;
            } else if (nameLower.includes('grand theft auto v: edição premium') || nameLower === 'grand theft auto v: edição premium') {
                finalPrice = 49.90;
            }

            // Calculate Real Discount Percentage for Badge
            // (Original PSN Price - My Price) / Original PSN Price
            let displayDiscount = 0;
            if (originalPSNPriceVal > 0) {
                displayDiscount = Math.round(((originalPSNPriceVal - finalPrice) / originalPSNPriceVal) * 100);
            }
            // Ensure positive
            if (displayDiscount < 0) displayDiscount = 0;

            // Determine Type
            let type = 'jogo';
            if (nameLower.includes('expansão') ||
                nameLower.includes('dlc') ||
                nameLower.includes('season pass') ||
                nameLower.includes('pacote de moedas') ||
                nameLower.includes('pacote de itens')
            ) {
                type = 'dlc';
            } else if (nameLower.startsWith('pacote ') ||
                nameLower.includes('bundle') ||
                nameLower.includes('collection') ||
                nameLower.includes('trilogia') ||
                (nameLower.includes('pacote') && !nameLower.includes('pacote de'))
            ) {
                type = 'combo';
            } else if (nameLower.includes('édition') ||
                nameLower.includes('edition') ||
                nameLower.includes('deluxe') ||
                nameLower.includes('ultimate') ||
                nameLower.includes('gold') ||
                nameLower.includes('definitive') ||
                nameLower.includes('director') ||
                nameLower.includes('game of the year')
            ) {
                type = 'special';
            }

            let imageUrl = item.imagem_url;
            if (imageUrl && imageUrl.includes('?')) {
                imageUrl = imageUrl.split('?')[0];
            }

            return {
                ...item,
                imagem_url: imageUrl,
                originalPriceVal: originalPrice,
                displayOriginalPrice: originalPSNPriceStr,
                finalPriceVal: finalPrice,
                discountLabel: `-${displayDiscount}%`, // Updated Label
                isCrossGen,
                isPS4,
                isPS5,
                type
            };
        });
    }

    function applyFilters() {
        filteredGames = allGames.filter(game => {
            // Search
            if (currentFilters.search && !game.nome.toLowerCase().includes(currentFilters.search)) {
                return false;
            }

            // Type
            if (currentFilters.type !== 'all') {
                if (currentFilters.type !== game.type) return false;
            }

            // Price Range
            if (currentFilters.priceRange !== 'all') {
                const price = game.finalPriceVal;
                if (currentFilters.priceRange === '0-20') {
                    if (price > 20.00) return false;
                } else if (currentFilters.priceRange === '21-50') {
                    if (price < 21.00 || price > 50.00) return false;
                } else if (currentFilters.priceRange === '51-100') {
                    if (price < 51.00 || price > 100.00) return false;
                } else if (currentFilters.priceRange === '101+') {
                    if (price < 101.00) return false;
                }
            }

            // Platform removed

            return true;
        });

        // Sorting Logic
        if (currentFilters.sortOrder === 'high-to-low') {
            filteredGames.sort((a, b) => b.finalPriceVal - a.finalPriceVal);
        } else if (currentFilters.sortOrder === 'low-to-high') {
            filteredGames.sort((a, b) => a.finalPriceVal - b.finalPriceVal);
        }

        currentPage = 1;
        renderGrid();
    }

    function renderGrid(append = false) {
        if (!append) {
            grid.innerHTML = '';
        }

        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const itemsToShow = filteredGames.slice(start, end);

        if (filteredGames.length === 0) {
            noResults.style.display = 'block';
            loadMoreBtn.style.display = 'none';
            return;
        } else {
            noResults.style.display = 'none';
        }

        itemsToShow.forEach(game => {
            const card = createCard(game);
            grid.appendChild(card);
        });

        if (end >= filteredGames.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'inline-block';
        }
    }

    function createCard(game) {
        const card = document.createElement('div');
        card.className = 'regular-game-card';
        // Make the whole card clickable for WhatsApp if preferred, or just the button. 
        // We will make the button distinct.

        const formattedPriceOriginal = game.displayOriginalPrice; // Use JSON original string
        const formattedPriceFinal = 'R$ ' + game.finalPriceVal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        card.onclick = (e) => {
            // Optional click handler
        };

        card.innerHTML = `
            <div class="regular-game-box">
                <img src="${game.imagem_url}" alt="${game.nome}" class="regular-game-cover" loading="lazy">
                <div class="regular-game-badge">${game.discountLabel}</div>
            </div>
            <div class="regular-game-content">
                <h3 class="regular-game-title" title="${game.nome}">${game.nome}</h3>
                
                <div class="regular-game-pricing" style="flex-direction: column; align-items: flex-start; gap: 0.25rem;">
                     <div style="font-size: 0.85rem; color: #94a3b8; text-decoration: line-through;">De: ${formattedPriceOriginal}</div>
                     <div class="regular-game-price">Por: ${formattedPriceFinal}</div>
                </div>

                 <button type="button" class="promo-add-to-cart-btn add-weekly-cart-btn" aria-label="Garantir">
                    <span class="action-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="9" cy="20" r="1"></circle>
                            <circle cx="17" cy="20" r="1"></circle>
                            <path d="M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6"></path>
                        </svg>
                    </span>
                    Garanta já!
                </button>
            </div>
        `;

        const addButton = card.querySelector('.add-weekly-cart-btn');
        if (addButton) {
            addButton.addEventListener('click', () => {
                addWeeklyPromoToCart({
                    title: game.nome,
                    image: game.imagem_url,
                    price: game.finalPriceVal,
                    platform: game.console || 'Promoção semanal'
                });
            });
        }

        return card;
    }

    // Event Listeners
    searchInput.addEventListener('input', (e) => {
        currentFilters.search = e.target.value.toLowerCase();
        applyFilters();
    });

    const filterButtons = document.querySelectorAll('.filter-btn:not(#priceRangeFilter):not(#sortOrderFilter)');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilters.type = btn.dataset.type;
            applyFilters();
        });
    });

    // Price Range Filter Listener
    const priceRangeFilter = document.getElementById('priceRangeFilter');
    if (priceRangeFilter) {
        priceRangeFilter.addEventListener('change', (e) => {
            currentFilters.priceRange = e.target.value;
            applyFilters();

            if (e.target.value !== 'all') {
                e.target.classList.add('active');
                e.target.style.color = '#fff';
            } else {
                e.target.classList.remove('active');
                e.target.style.color = '#94a3b8';
            }
        });
    }

    // Sort Order Filter Listener
    const sortOrderFilter = document.getElementById('sortOrderFilter');
    if (sortOrderFilter) {
        sortOrderFilter.addEventListener('change', (e) => {
            currentFilters.sortOrder = e.target.value;
            applyFilters();

            if (e.target.value !== 'default') {
                e.target.classList.add('active');
                e.target.style.color = '#fff';
            } else {
                e.target.classList.remove('active');
                e.target.style.color = '#94a3b8';
            }
        });
    }

    loadMoreBtn.addEventListener('click', () => {
        currentPage++;
        renderGrid(true);
    });

    // Toggle Categories Logic
    window.togglePromoCategories = function () {
        const categories = document.getElementById('promoCategories');
        const overlay = document.getElementById('categoriesOverlay');
        if (categories) categories.classList.toggle('active');
        if (overlay) overlay.classList.toggle('active');

        if (categories && categories.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    };


    function renderFlashDeals() {
        const flashDealsContainer = document.getElementById('flashDeals');
        if (!flashDealsContainer) return;

        const deals = [
            {
                name: 'PS PLUS DELUXE',
                platform: 'PS4',
                img: '/deluxe-ps4.png',
                price: 'R$299,90',
                originalPrice: 'R$691,90',
                waMessage: 'Olá, gostaria de saber mais sobre a oferta PS PLUS DELUXE para PS4 por R$299,90'
            },
            {
                name: 'PS PLUS DELUXE',
                platform: 'PS5',
                img: '/deluxe-ps5.png',
                price: 'R$329,90',
                originalPrice: 'R$691,90',
                waMessage: 'Olá, gostaria de saber mais sobre a oferta PS PLUS DELUXE para PS5 por R$329,90'
            }
        ];

        flashDealsContainer.innerHTML = deals.map((deal, idx) => `
            <div class="flash-deal-item" style="display: flex; flex-direction: column; align-items: center; justify-content: flex-start; position: relative; overflow: hidden; border-radius: 0.85rem; background: linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(30, 41, 59, 0.6) 100%); padding: 0.75rem; border: 1px solid rgba(249, 115, 22, 0.25); transition: all 0.3s ease; cursor: pointer; transition-delay: ${idx * 120}ms;">
                <div style="position: absolute; top: 0.75rem; left: 0.75rem; background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%); color: #fff; padding: 0.35rem 0.7rem; border-radius: 9999px; font-weight: 800; font-size: 0.68rem; text-transform: uppercase; z-index: 10; box-shadow: 0 4px 12px rgba(249, 115, 22, 0.35);">${deal.platform}</div>
                <img src="${deal.img}" alt="${deal.name} ${deal.platform}" onerror="this.onerror=null;this.src='/deluxe.png';" style="width: 100%; height: auto; border-radius: 0.6rem; object-fit: cover; display: block; margin-bottom: 0.5rem;" loading="lazy">
                <div style="width: 100%; text-align: center;">
                    <h4 style="margin: 0 0 0.25rem; color: #fff; font-weight: 700; font-size: 0.85rem; line-height: 1.2;">${deal.name} ${deal.platform}</h4>
                    <p style="margin: 0 0 0.2rem; color: #94a3b8; font-size: 0.7rem; text-decoration: line-through;">${deal.originalPrice}</p>
                    <p style="margin: 0 0 0.5rem; color: #f59e0b; font-size: 1.15rem; font-weight: 900;">${deal.price}</p>
                    <button type="button" class="flash-deal-add-btn" style="display: inline-flex; align-items: center; justify-content: center; gap: 0.6rem; background: transparent; color: #e6f8ff; font-weight: 800; padding: 0.55rem 1rem; border-radius: 0.6rem; text-decoration: none; font-size: 0.85rem; text-transform: uppercase; border: 1px solid rgba(34,211,238,0.12); cursor: pointer; transition: all 0.18s ease; width: 100%; box-sizing: border-box;">
                        <span class="action-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1"></circle><circle cx="17" cy="20" r="1"></circle><path d="M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6"></path></svg></span>
                        Garantir
                    </button>
                </div>
            </div>
        `).join('');

        flashDealsContainer.querySelectorAll('.flash-deal-add-btn').forEach((button, index) => {
            const deal = deals[index];
            if (!deal) return;

            button.addEventListener('click', () => {
                addWeeklyPromoToCart({
                    title: `${deal.name} ${deal.platform}`,
                    image: deal.img,
                    price: parseMoney(deal.price),
                    platform: deal.platform
                });
            });
        });
    }

    function runIntroAnimation() {
        const promoBox = document.getElementById('flashDealSection');
        const flashDealsContainer = document.getElementById('flashDeals');
        if (!promoBox || !flashDealsContainer) return;

        window.requestAnimationFrame(() => {
            promoBox.classList.remove('hidden');
            promoBox.classList.add('shown');
        });

        // Reveal the cards shortly after the box fades in
        setTimeout(() => {
            if (promoBox) {
                flashDealsContainer.classList.add('revealed');
            }
        }, 220);
    }

    function updateFlashDealCountdown() {
        const remainingMs = flashDealExpireDate.getTime() - Date.now();
        const safeRemainingMs = Math.max(0, remainingMs);

        const totalSeconds = Math.floor(safeRemainingMs / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        // Update progress bar (20 days total = 1728000 seconds)
        const totalDuration = 20 * 86400;
        const progressPercent = Math.min(100, Math.max(0, (safeRemainingMs / (totalDuration * 1000)) * 100));
        const progressBar = document.getElementById('flashDealProgressBar');
        if (progressBar) {
            progressBar.style.width = progressPercent + '%';
        }

        // Update time display
        const timeDisplay = document.getElementById('flashDealTimeRemaining');
        if (timeDisplay) {
            timeDisplay.textContent = `Expira em ${String(days).padStart(2, '0')}D ${String(hours).padStart(2, '0')}H ${String(minutes).padStart(2, '0')}M ${String(seconds).padStart(2, '0')}S`;
        }
    }
});

// Global Helpers
window.toggleMobileMenu = function () {
    const navbar = document.querySelector('.navbar');
    if (navbar) navbar.classList.toggle('active');
};

function parseMoney(value) {
    if (typeof value === 'number') {
        return value;
    }

    const normalized = String(value)
        .replace(/[^0-9,.-]/g, '')
        .replace(/\.(?=\d{3}(?:\D|$))/g, '')
        .replace(',', '.');

    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
}

function loadPromoCart() {
    try {
        const savedCart = localStorage.getItem(promoCartStorageKey);
        promoCart = savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
        console.warn('Could not load promo cart', error);
        promoCart = [];
    }

    updatePromoCartBadge();
}

function savePromoCart() {
    localStorage.setItem(promoCartStorageKey, JSON.stringify(promoCart));
    updatePromoCartBadge();
}

function updatePromoCartBadge() {
    const badge = document.getElementById('promoCartBadge');
    const cartButton = document.getElementById('promoCartButton');
    const count = promoCart.length;

    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    }

    if (cartButton) {
        cartButton.style.display = 'flex';
    }
}

function addWeeklyPromoToCart(item) {
    const cartItem = {
        id: Date.now() + Math.random(),
        title: item.title,
        image: item.image,
        platform: item.platform || 'Promoção semanal',
        price: Number(item.price) || 0
    };

    promoCart.push(cartItem);
    savePromoCart();
    renderPromoCart();
    openCartModal();
    showPromoNotification('Oferta adicionada ao carrinho!');
}

function removePromoCartItem(itemId) {
    promoCart = promoCart.filter(item => item.id !== itemId);
    savePromoCart();
    renderPromoCart();
    showPromoNotification('Item removido do carrinho');
}

function openCartModal() {
    const modal = document.getElementById('promoCartModal');
    if (!modal) return;

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    renderPromoCart();
}

function closeCartModal() {
    const modal = document.getElementById('promoCartModal');
    if (!modal) return;

    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function renderPromoCart() {
    const cartItemsContainer = document.getElementById('promoCartItems');
    const cartEmpty = document.getElementById('promoCartEmpty');
    const cartSummary = document.getElementById('promoCartSummary');
    const cartTotalItems = document.getElementById('promoCartTotalItems');
    const cartTotalPrice = document.getElementById('promoCartTotalPrice');

    if (!cartItemsContainer || !cartEmpty || !cartSummary || !cartTotalItems || !cartTotalPrice) {
        return;
    }

    if (promoCart.length === 0) {
        cartItemsContainer.style.display = 'none';
        cartEmpty.style.display = 'flex';
        cartSummary.style.display = 'none';
        cartItemsContainer.innerHTML = '';
        return;
    }

    cartItemsContainer.style.display = 'flex';
    cartEmpty.style.display = 'none';
    cartSummary.style.display = 'block';

    const total = promoCart.reduce((sum, item) => sum + item.price, 0);
    cartTotalItems.textContent = promoCart.length;
    cartTotalPrice.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

    cartItemsContainer.innerHTML = promoCart.map(item => `
      <div class="promo-cart-item">
        <img src="${item.image}" alt="${item.title}" class="promo-cart-item-image">
        <div class="promo-cart-item-details">
          <h3 class="promo-cart-item-title">${item.title}</h3>
          <span class="promo-cart-item-platform">${item.platform}</span>
          <span class="promo-cart-item-type">R$ ${item.price.toFixed(2).replace('.', ',')}</span>
        </div>
        <button class="promo-cart-item-remove" type="button" onclick="removePromoCartItem(${item.id})" aria-label="Remover item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `).join('');
}

function sendPromoCartToWhatsApp() {
    if (promoCart.length === 0) {
        showPromoNotification('Seu carrinho está vazio');
        return;
    }

    const itemsText = promoCart.map(item => (
        `🎮 ${item.title}\nPlataforma: ${item.platform}\nValor: R$ ${item.price.toFixed(2).replace('.', ',')}`
    )).join('\n\n');

    const total = promoCart.reduce((sum, item) => sum + item.price, 0);
    const message = `🛒 Resumo do Pedido\n\n${itemsText}\n\n💰 Total do pedido: R$ ${total.toFixed(2).replace('.', ',')}`;

    window.open(`https://wa.me/5518997342949?text=${encodeURIComponent(message)}`, '_blank');

    promoCart = [];
    savePromoCart();
    renderPromoCart();
    closeCartModal();
    showPromoNotification('Pedido enviado! Aguarde nosso contato.');
}

function showPromoNotification(message) {
    const existingNotification = document.querySelector('.promo-week-notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = 'promo-week-notification';
    notification.textContent = message;
    notification.style.cssText = 'position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%) translateY(12px); background: rgba(15, 23, 42, 0.96); color: #e2e8f0; border: 1px solid rgba(34, 211, 238, 0.25); box-shadow: 0 16px 40px rgba(2, 6, 23, 0.4); border-radius: 999px; padding: 0.85rem 1.1rem; z-index: 1300; opacity: 0; transition: opacity 180ms ease, transform 180ms ease;';
    document.body.appendChild(notification);

    requestAnimationFrame(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(-50%) translateY(12px)';
        setTimeout(() => notification.remove(), 220);
    }, 2400);
}

window.addWeeklyPromoToCart = addWeeklyPromoToCart;
window.removePromoCartItem = removePromoCartItem;
window.openCartModal = openCartModal;
window.closeCartModal = closeCartModal;
window.sendPromoCartToWhatsApp = sendPromoCartToWhatsApp;

