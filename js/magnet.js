// ========== OYUN: MIKNATIS ÇEKİMİ ==========

let magnetScore = 0;
let magnetTotal = 0;
let magnetCurrentIndex = 0;
let magnetRounds = [];

const MAGNET_FEATURES = [
    {
        partId: 'motherboard',
        correct: ['Devre kartı', 'Parçaları bağlar', 'Yeşil renk', 'Üzerinde yuvalar var'],
        wrong: ['Soğutma yapar', 'Elektrik üretir', 'Veri depolar', 'Ekran gösterir']
    },
    {
        partId: 'cpu',
        correct: ['Bilgisayarın beyni', 'Hesaplama yapar', 'Küçük ve kare', 'Çok ısınır'],
        wrong: ['Veri saklar', 'Soğutma yapar', 'Yazı yazar', 'Görüntü gösterir']
    },
    {
        partId: 'cpu_fan',
        correct: ['Soğutma yapar', 'Pervanesi var', 'İşlemcinin üstüne takılır', 'Rüzgar üretir'],
        wrong: ['Veri saklar', 'Hesaplama yapar', 'Yazı yazar', 'Elektrik verir']
    },
    {
        partId: 'hard_drive',
        correct: ['Veri depolar', 'Dosyaları saklar', 'Kalıcı hafıza', 'Programları tutar'],
        wrong: ['Soğutma yapar', 'Hesaplama yapar', 'Ekran gösterir', 'Pervanesi var']
    },
    {
        partId: 'power_supply',
        correct: ['Elektrik verir', 'Kabloları var', 'Prize bağlanır', 'Güç dağıtır'],
        wrong: ['Hesaplama yapar', 'Veri depolar', 'Soğutma yapar', 'Yazı yazar']
    },
    {
        partId: 'monitor',
        correct: ['Görüntü gösterir', 'Ekranı var', 'Video oynatır', 'Resimleri gösterir'],
        wrong: ['Veri depolar', 'Hesaplama yapar', 'Soğutma yapar', 'Yazı yazar']
    },
    {
        partId: 'keyboard',
        correct: ['Yazı yazar', 'Tuşları var', 'Harf ve sayılar', 'Giriş cihazı'],
        wrong: ['Görüntü gösterir', 'Veri depolar', 'Soğutma yapar', 'Elektrik verir']
    },
    {
        partId: 'mouse',
        correct: ['İmleci hareket ettirir', 'Tıklama yapar', 'Sağ-sol tuşu var', 'Giriş cihazı'],
        wrong: ['Yazı yazar', 'Veri depolar', 'Ekran gösterir', 'Soğutma yapar']
    }
];

function initMagnet() {
    magnetScore = 0;
    magnetTotal = 0;
    magnetCurrentIndex = 0;
    magnetRounds = shuffleArray([...MAGNET_FEATURES]);
    renderMagnetRound();
}

function renderMagnetRound() {
    const container = document.getElementById('magnetContainer');

    if (magnetCurrentIndex >= magnetRounds.length) {
        showMagnetResult();
        return;
    }

    const round = magnetRounds[magnetCurrentIndex];
    const part = PARTS.find(p => p.id === round.partId);

    // 3 doğru + 3 yanlış seç
    const correctFeatures = shuffleArray(round.correct).slice(0, 3);
    const wrongFeatures = shuffleArray(round.wrong).slice(0, 3);
    const allFeatures = shuffleArray([
        ...correctFeatures.map(f => ({ text: f, isCorrect: true })),
        ...wrongFeatures.map(f => ({ text: f, isCorrect: false }))
    ]);

    magnetTotal += correctFeatures.length;

    container.innerHTML = `
        <div class="quiz-progress">
            ${magnetRounds.map((_, i) => {
                let cls = 'dot';
                if (i === magnetCurrentIndex) cls += ' active';
                else if (i < magnetCurrentIndex) cls += ' correct-dot';
                return `<div class="${cls}"></div>`;
            }).join('')}
        </div>
        <div class="magnet-center">
            <img src="${part.image}" alt="${part.name}" class="magnet-part-img">
            <h3>${part.name}</h3>
            <p>Bu parçaya ait özellikleri tıkla! 🧲</p>
        </div>
        <div class="magnet-features" id="magnetFeatures">
            ${allFeatures.map((f, i) => `
                <div class="magnet-feature" id="magnetF${i}" onclick="clickMagnetFeature(this, ${f.isCorrect})">
                    ${f.text}
                </div>
            `).join('')}
        </div>
        <div class="magnet-status">
            <span>✅ Bulunan: <strong id="magnetFound">0</strong> / ${correctFeatures.length}</span>
        </div>
    `;

    // Round'un doğru sayısını sakla
    container.dataset.correctCount = correctFeatures.length;
    container.dataset.found = 0;
}

let magnetFoundInRound = 0;

function clickMagnetFeature(el, isCorrect) {
    if (el.classList.contains('magnet-used')) return;
    el.classList.add('magnet-used');

    const container = document.getElementById('magnetContainer');
    const correctCount = parseInt(container.dataset.correctCount);

    if (isCorrect) {
        magnetScore++;
        magnetFoundInRound = (parseInt(container.dataset.found) || 0) + 1;
        container.dataset.found = magnetFoundInRound;

        el.classList.add('magnet-correct');
        el.style.animation = 'magnetPull 0.5s ease forwards';
        playSound('correct');

        document.getElementById('magnetFound').textContent = magnetFoundInRound;

        if (magnetFoundInRound >= correctCount) {
            // Tüm doğrular bulundu
            setTimeout(() => {
                magnetCurrentIndex++;
                magnetFoundInRound = 0;
                renderMagnetRound();
            }, 1000);
        }
    } else {
        el.classList.add('magnet-wrong');
        el.style.animation = 'magnetRepel 0.5s ease forwards';
        playSound('wrong');
    }
}

function showMagnetResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(magnetScore, magnetTotal);
    const container = document.getElementById('magnetContainer');

    let message = '';
    if (magnetScore >= magnetTotal * 0.9) message = 'Mükemmel! Mıknatıs gibi çektin! 🧲✨';
    else if (magnetScore >= magnetTotal * 0.6) message = 'Çok iyi! Özellikleri iyi biliyorsun! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🧲</span>
            <h2>Mıknatıs Çekimi Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${magnetScore} / ${magnetTotal} doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initMagnet()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
