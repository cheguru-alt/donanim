// ========== OYUN: PARÇA YAPBOZ KARTI ==========

let infoCardScore = 0;
let infoCardCurrentQ = 0;
let infoCardParts = [];

const INFO_FIELDS = [
    { key: 'name', label: '📛 Adı' },
    { key: 'description', label: '📝 Görevi' },
    { key: 'location', label: '📍 Yeri' }
];

const PART_LOCATIONS = {
    'motherboard': 'Kasanın içinde, en büyük devre kartı',
    'cpu': 'Anakart üzerindeki CPU soketinde',
    'cpu_fan': 'İşlemcinin üstüne takılır',
    'hard_drive': 'Kasanın içinde, SATA kablosuyla bağlı',
    'power_supply': 'Kasanın arkasında veya altında',
    'monitor': 'Bilgisayarın dışında, masanın üstünde',
    'keyboard': 'Bilgisayarın dışında, USB ile bağlı',
    'mouse': 'Bilgisayarın dışında, USB ile bağlı'
};

function initInfoCard() {
    infoCardScore = 0;
    infoCardCurrentQ = 0;
    infoCardParts = shuffleArray([...PARTS]).slice(0, 5);
    renderInfoCard();
}

function renderInfoCard() {
    const container = document.getElementById('infocardContainer');

    if (infoCardCurrentQ >= infoCardParts.length) {
        showInfoCardResult();
        return;
    }

    const part = infoCardParts[infoCardCurrentQ];
    const location = PART_LOCATIONS[part.id];

    // Doğru ve yanlış seçenekler oluştur
    const otherParts = PARTS.filter(p => p.id !== part.id);
    const wrongNames = shuffleArray(otherParts).slice(0, 2).map(p => p.name);
    const wrongDescs = shuffleArray(otherParts).slice(0, 2).map(p => p.description);
    const wrongLocs = shuffleArray(otherParts.filter(p => PART_LOCATIONS[p.id] !== location)).slice(0, 2).map(p => PART_LOCATIONS[p.id]);

    const nameOptions = shuffleArray([part.name, ...wrongNames]);
    const descOptions = shuffleArray([part.description, ...wrongDescs]);
    const locOptions = shuffleArray([location, ...wrongLocs]);

    container.innerHTML = `
        <div class="quiz-progress">
            ${infoCardParts.map((_, i) => {
                let cls = 'dot';
                if (i === infoCardCurrentQ) cls += ' active';
                else if (i < infoCardCurrentQ) cls += ' correct-dot';
                return `<div class="${cls}"></div>`;
            }).join('')}
        </div>
        <div class="infocard-main">
            <div class="infocard-visual">
                <div class="question-number">Kart ${infoCardCurrentQ + 1} / ${infoCardParts.length}</div>
                <img src="${part.image}" alt="Parça" class="infocard-part-img">
                <p class="infocard-hint">Bu parçanın bilgi kartını tamamla!</p>
            </div>
            <div class="infocard-fields">
                <div class="infocard-field">
                    <label>📛 Bu parçanın adı nedir?</label>
                    <div class="infocard-options" id="nameOptions">
                        ${nameOptions.map((n, i) => `
                            <button class="infocard-opt-btn" onclick="selectInfoField('name', '${n.replace(/'/g, "\\'")}', this)">${n}</button>
                        `).join('')}
                    </div>
                </div>
                <div class="infocard-field">
                    <label>📝 Bu parçanın görevi nedir?</label>
                    <div class="infocard-options" id="descOptions">
                        ${descOptions.map((d, i) => `
                            <button class="infocard-opt-btn" onclick="selectInfoField('desc', '${d.replace(/'/g, "\\'")}', this)">${d}</button>
                        `).join('')}
                    </div>
                </div>
                <div class="infocard-field">
                    <label>📍 Bu parça nerede bulunur?</label>
                    <div class="infocard-options" id="locOptions">
                        ${locOptions.map((l, i) => `
                            <button class="infocard-opt-btn" onclick="selectInfoField('loc', '${l.replace(/'/g, "\\'")}', this)">${l}</button>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;

    window._infoCardAnswers = { name: null, desc: null, loc: null };
    window._infoCardCorrect = {
        name: part.name,
        desc: part.description,
        loc: location
    };
}

function selectInfoField(field, value, btn) {
    // Alanın tüm butonlarını deaktif yap
    const parentDiv = btn.parentElement;
    parentDiv.querySelectorAll('.infocard-opt-btn').forEach(b => {
        b.classList.remove('infocard-opt-selected');
        b.disabled = true;
    });

    const isCorrect = value === window._infoCardCorrect[field];

    if (isCorrect) {
        btn.classList.add('infocard-opt-correct');
        playSound('correct');
    } else {
        btn.classList.add('infocard-opt-wrong');
        // Doğru cevabı göster
        parentDiv.querySelectorAll('.infocard-opt-btn').forEach(b => {
            if (b.textContent.trim() === window._infoCardCorrect[field]) {
                b.classList.add('infocard-opt-correct');
            }
        });
        playSound('wrong');
    }

    window._infoCardAnswers[field] = isCorrect;

    // Tüm alanlar cevaplandıysa
    const allAnswered = Object.values(window._infoCardAnswers).every(v => v !== null);
    if (allAnswered) {
        const correctCount = Object.values(window._infoCardAnswers).filter(v => v === true).length;
        if (correctCount === 3) infoCardScore++;
        else if (correctCount >= 2) infoCardScore += 0.5;

        infoCardCurrentQ++;
        setTimeout(() => renderInfoCard(), 2000);
    }
}

function showInfoCardResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(Math.round(infoCardScore), infoCardParts.length);
    const container = document.getElementById('infocardContainer');

    let message = '';
    if (infoCardScore >= infoCardParts.length * 0.9) message = 'Mükemmel! Bilgi kartlarını harika doldurdun! 🌟';
    else if (infoCardScore >= infoCardParts.length * 0.6) message = 'Çok iyi! Parçaları tanıyorsun! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🪪</span>
            <h2>Bilgi Kartları Tamamlandı!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${Math.round(infoCardScore)} / ${infoCardParts.length} kart doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initInfoCard()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
