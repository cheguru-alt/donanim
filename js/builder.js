// ========== OYUN: PARÇA İNŞAATÇISI ==========

let builderScore = 0;
let builderTotal = 0;
let builderCurrentIndex = 0;
let builderRounds = [];

// Basitleştirilmiş veriler - çocuklar için anlaşılır açıklamalar ve ipuçları
const BUILDER_DATA = [
    {
        partId: 'motherboard',
        subParts: [
            { name: 'Parçaları bağlayan yuvalar', hint: '🔌 Diğer parçalar buraya takılır' },
            { name: 'Elektrik kablosu girişi', hint: '⚡ Güç kaynağından kablo gelir' }
        ],
        wrongParts: [
            { name: 'Pervane kanatları', hint: '💨 Rüzgar yapar' },
            { name: 'Ekran camı', hint: '📺 Görüntü gösterir' }
        ]
    },
    {
        partId: 'cpu',
        subParts: [
            { name: 'Hesaplama yapan çip', hint: '🧠 Düşünme işini yapar' },
            { name: 'Altındaki küçük bacaklar', hint: '🦶 Anakarta bağlanır' }
        ],
        wrongParts: [
            { name: 'Pervane kanatları', hint: '💨 Rüzgar yapar' },
            { name: 'Veri kablosu', hint: '🔗 Dosya taşır' }
        ]
    },
    {
        partId: 'cpu_fan',
        subParts: [
            { name: 'Dönen pervane kanatları', hint: '💨 Hava üfler' },
            { name: 'Küçük motor', hint: '⚙️ Pervaneyi döndürür' }
        ],
        wrongParts: [
            { name: 'Ekran paneli', hint: '📺 Görüntü gösterir' },
            { name: 'Tuş takımı', hint: '⌨️ Yazı yazmak için' }
        ]
    },
    {
        partId: 'hard_drive',
        subParts: [
            { name: 'Dönen disk plakası', hint: '💿 Bilgiler burada saklanır' },
            { name: 'Okuma kolu', hint: '📖 Diskteki bilgileri okur' }
        ],
        wrongParts: [
            { name: 'Pervane kanatları', hint: '💨 Rüzgar yapar' },
            { name: 'Tıklama tuşu', hint: '🖱️ Fareye ait' }
        ]
    },
    {
        partId: 'power_supply',
        subParts: [
            { name: 'Güç kabloları', hint: '🔌 Parçalara elektrik taşır' },
            { name: 'Soğutucu fan', hint: '💨 İçini soğutur' }
        ],
        wrongParts: [
            { name: 'Disk plakası', hint: '💿 Bilgi saklar' },
            { name: 'Ekran camı', hint: '📺 Görüntü gösterir' }
        ]
    },
    {
        partId: 'monitor',
        subParts: [
            { name: 'Ekran paneli', hint: '📺 Görüntüyü gösteren cam' },
            { name: 'Güç düğmesi', hint: '🔘 Açıp kapatmak için' }
        ],
        wrongParts: [
            { name: 'Pervane kanatları', hint: '💨 Rüzgar yapar' },
            { name: 'Disk plakası', hint: '💿 Bilgi saklar' }
        ]
    },
    {
        partId: 'keyboard',
        subParts: [
            { name: 'Harf ve sayı tuşları', hint: '🔤 Basınca yazı yazar' },
            { name: 'USB kablosu', hint: '🔌 Bilgisayara bağlanır' }
        ],
        wrongParts: [
            { name: 'Pervane kanatları', hint: '💨 Rüzgar yapar' },
            { name: 'Ekran paneli', hint: '📺 Görüntü gösterir' }
        ]
    },
    {
        partId: 'mouse',
        subParts: [
            { name: 'Sağ ve sol tıklama tuşu', hint: '🖱️ Tıklama yapar' },
            { name: 'Kaydırma tekerleği', hint: '🔄 Sayfayı yukarı aşağı kaydırır' }
        ],
        wrongParts: [
            { name: 'Harf tuşları', hint: '🔤 Yazı yazmak için' },
            { name: 'Disk plakası', hint: '💿 Bilgi saklar' }
        ]
    }
];

function initBuilder() {
    builderScore = 0;
    builderTotal = 0;
    builderCurrentIndex = 0;
    builderRounds = shuffleArray([...BUILDER_DATA]);
    renderBuilderRound();
}

function renderBuilderRound() {
    const container = document.getElementById('builderContainer');

    if (builderCurrentIndex >= builderRounds.length) {
        showBuilderResult();
        return;
    }

    const round = builderRounds[builderCurrentIndex];
    const part = PARTS.find(p => p.id === round.partId);

    const correctParts = round.subParts;
    const wrongParts = round.wrongParts;
    const allParts = shuffleArray([
        ...correctParts.map(p => ({ ...p, isCorrect: true })),
        ...wrongParts.map(p => ({ ...p, isCorrect: false }))
    ]);

    builderTotal += correctParts.length;

    container.innerHTML = `
        <div class="quiz-progress">
            ${builderRounds.map((_, i) => {
                let cls = 'dot';
                if (i === builderCurrentIndex) cls += ' active';
                else if (i < builderCurrentIndex) cls += ' correct-dot';
                return `<div class="${cls}"></div>`;
            }).join('')}
        </div>
        <div class="builder-display">
            <div class="builder-target">
                <img src="${part.image}" alt="${part.name}">
                <h3>${part.name}</h3>
                <p>Bu parçanın içinde neler var? Doğru olanları seç! 🏗️</p>
            </div>
            <div class="builder-progress-bar">
                <div class="builder-progress-fill" id="builderFill" style="width: 0%"></div>
            </div>
            <div class="builder-status">
                Bulunan: <strong id="builderFound">0</strong> / ${correctParts.length}
            </div>
        </div>
        <div class="builder-options" id="builderOptions">
            ${allParts.map((p, i) => `
                <div class="builder-option" id="builderOpt${i}" 
                    onclick="clickBuilderOption(this, ${p.isCorrect}, ${correctParts.length})">
                    <div class="builder-opt-content">
                        <span class="builder-icon">🔧</span>
                        <div>
                            <strong>${p.name}</strong>
                            <div class="builder-hint">${p.hint}</div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function clickBuilderOption(el, isCorrect, totalCorrect) {
    if (el.classList.contains('builder-used')) return;
    el.classList.add('builder-used');

    const foundEl = document.getElementById('builderFound');
    const fillEl = document.getElementById('builderFill');
    let found = parseInt(foundEl.textContent);

    if (isCorrect) {
        found++;
        builderScore++;
        el.classList.add('builder-correct');
        el.querySelector('.builder-icon').textContent = '✅';
        playSound('correct');

        foundEl.textContent = found;
        fillEl.style.width = ((found / totalCorrect) * 100) + '%';

        if (found >= totalCorrect) {
            setTimeout(() => {
                builderCurrentIndex++;
                renderBuilderRound();
            }, 1000);
        }
    } else {
        el.classList.add('builder-wrong');
        el.querySelector('.builder-icon').textContent = '❌';
        playSound('wrong');
    }
}

function showBuilderResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(builderScore, builderTotal);
    const container = document.getElementById('builderContainer');

    let message = '';
    if (builderScore >= builderTotal * 0.9) message = 'Mükemmel mühendis! Tüm bileşenleri bildin! 🏗️✨';
    else if (builderScore >= builderTotal * 0.6) message = 'Çok iyi! Parçaları iyi tanıyorsun! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏗️</span>
            <h2>Parça İnşaatçısı Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${builderScore} / ${builderTotal} doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initBuilder()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
