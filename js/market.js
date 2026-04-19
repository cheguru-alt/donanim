// ========== OYUN: DONANIM MARKETİ ==========

let marketScore = 0;
let marketTotal = 0;
let marketCart = [];
let marketCurrentTask = 0;

const MARKET_TASKS = [
    {
        title: 'Bilgisayar kasasının içine takılacak parçaları sepete ekle!',
        filter: 'ic',
        description: 'İç donanım parçaları'
    },
    {
        title: 'Bilgisayarın dışına bağlanan parçaları sepete ekle!',
        filter: 'dis',
        description: 'Dış donanım parçaları'
    },
    {
        title: 'Bilgisayarın çalışması için ZORUNLU olan parçaları sepete ekle!',
        filter: 'zorunlu',
        description: 'Zorunlu parçalar'
    }
];

const MARKET_ITEMS = [
    { id: 'motherboard', name: 'Anakart', price: '850 TL', category: 'ic', zorunlu: true },
    { id: 'cpu', name: 'İşlemci (CPU)', price: '2.500 TL', category: 'ic', zorunlu: true },
    { id: 'cpu_fan', name: 'İşlemci Fanı', price: '150 TL', category: 'ic', zorunlu: true },
    { id: 'hard_drive', name: 'Sabit Disk (HDD)', price: '450 TL', category: 'ic', zorunlu: true },
    { id: 'power_supply', name: 'Güç Kaynağı (PSU)', price: '600 TL', category: 'ic', zorunlu: true },
    { id: 'monitor', name: 'Ekran (Monitör)', price: '3.200 TL', category: 'dis', zorunlu: false },
    { id: 'keyboard', name: 'Klavye', price: '250 TL', category: 'dis', zorunlu: false },
    { id: 'mouse', name: 'Fare (Mouse)', price: '180 TL', category: 'dis', zorunlu: false }
];

function initMarket() {
    marketScore = 0;
    marketTotal = 0;
    marketCurrentTask = 0;
    marketCart = [];
    renderMarketTask();
}

function renderMarketTask() {
    const container = document.getElementById('marketContainer');

    if (marketCurrentTask >= MARKET_TASKS.length) {
        showMarketResult();
        return;
    }

    const task = MARKET_TASKS[marketCurrentTask];
    const items = shuffleArray([...MARKET_ITEMS]);

    container.innerHTML = `
        <div class="quiz-progress">
            ${MARKET_TASKS.map((_, i) => {
                let cls = 'dot';
                if (i === marketCurrentTask) cls += ' active';
                else if (i < marketCurrentTask) cls += ' correct-dot';
                return `<div class="${cls}"></div>`;
            }).join('')}
        </div>
        <div class="market-task-card">
            <div class="market-task-icon">🛒</div>
            <div class="question-number">Görev ${marketCurrentTask + 1} / ${MARKET_TASKS.length}</div>
            <h3>${task.title}</h3>
            <p class="market-task-desc">${task.description}</p>
        </div>
        <div class="market-shelf">
            <h4>📦 Market Rafı</h4>
            <div class="market-items-grid">
                ${items.map(item => `
                    <div class="market-item" id="marketItem_${item.id}" onclick="toggleMarketItem('${item.id}')">
                        <img src="assets/images/${item.id}.png" alt="${item.name}">
                        <span class="market-item-name">${item.name}</span>
                        <span class="market-item-price">${item.price}</span>
                        <div class="market-check-icon" id="marketCheck_${item.id}">✓</div>
                    </div>
                `).join('')}
            </div>
        </div>
        <div class="market-cart-area">
            <div class="market-cart-info">
                🛒 Sepet: <span id="marketCartCount">0</span> parça
            </div>
            <button class="btn-play-again primary" onclick="checkMarketCart()" style="margin-top: 16px;">
                ✅ Sepeti Kontrol Et
            </button>
        </div>
    `;

    marketCart = [];
}

function toggleMarketItem(itemId) {
    const el = document.getElementById('marketItem_' + itemId);
    const checkEl = document.getElementById('marketCheck_' + itemId);

    if (marketCart.includes(itemId)) {
        marketCart = marketCart.filter(id => id !== itemId);
        el.classList.remove('market-item-selected');
        checkEl.style.opacity = '0';
    } else {
        marketCart.push(itemId);
        el.classList.add('market-item-selected');
        checkEl.style.opacity = '1';
        playSound('click');
    }

    document.getElementById('marketCartCount').textContent = marketCart.length;
}

function checkMarketCart() {
    const task = MARKET_TASKS[marketCurrentTask];
    let correctItems = [];

    if (task.filter === 'ic') {
        correctItems = MARKET_ITEMS.filter(i => i.category === 'ic').map(i => i.id);
    } else if (task.filter === 'dis') {
        correctItems = MARKET_ITEMS.filter(i => i.category === 'dis').map(i => i.id);
    } else if (task.filter === 'zorunlu') {
        correctItems = MARKET_ITEMS.filter(i => i.zorunlu).map(i => i.id);
    }

    const allCorrectSelected = correctItems.every(id => marketCart.includes(id));
    const noWrongSelected = marketCart.every(id => correctItems.includes(id));
    const isCorrect = allCorrectSelected && noWrongSelected;

    // Görselleri güncelle
    MARKET_ITEMS.forEach(item => {
        const el = document.getElementById('marketItem_' + item.id);
        if (!el) return;
        el.style.pointerEvents = 'none';

        if (correctItems.includes(item.id)) {
            el.classList.add('market-item-correct');
        }
        if (marketCart.includes(item.id) && !correctItems.includes(item.id)) {
            el.classList.add('market-item-wrong');
        }
    });

    if (isCorrect) {
        marketScore++;
        playSound('correct');
    } else {
        playSound('wrong');
    }

    marketTotal++;
    marketCurrentTask++;

    setTimeout(() => renderMarketTask(), 2000);
}

function showMarketResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(marketScore, MARKET_TASKS.length);
    const container = document.getElementById('marketContainer');

    let message = '';
    if (marketScore >= MARKET_TASKS.length) message = 'Mükemmel alışveriş! Tüm görevleri doğru yaptın! 🌟';
    else if (marketScore >= 2) message = 'Çok iyi! Neredeyse hepsini bildin! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🛒</span>
            <h2>Market Alışverişi Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${marketScore} / ${MARKET_TASKS.length} görev doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initMarket()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
