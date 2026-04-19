// ========== OYUN: SINIFLANDIR - İÇ Mİ DIŞ MI? ==========

let classifyScore = 0;
let classifyCurrentPart = 0;
let classifyParts = [];

// İç ve dış parça tanımları
const INTERNAL_PARTS = ['motherboard', 'cpu', 'cpu_fan', 'hard_drive', 'power_supply'];
const EXTERNAL_PARTS = ['monitor', 'keyboard', 'mouse'];

function initClassify() {
    classifyScore = 0;
    classifyCurrentPart = 0;
    classifyParts = shuffleArray([...PARTS]);
    renderClassifyRound();
}

function renderClassifyRound() {
    const container = document.getElementById('classifyContainer');

    if (classifyCurrentPart >= classifyParts.length) {
        showClassifyResult();
        return;
    }

    const part = classifyParts[classifyCurrentPart];

    container.innerHTML = `
        <div class="quiz-progress">
            ${classifyParts.map((_, i) => {
        let cls = 'dot';
        if (i === classifyCurrentPart) cls += ' active';
        else if (i < classifyCurrentPart) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="classify-part-card">
            <div class="question-number">Parça ${classifyCurrentPart + 1} / ${classifyParts.length}</div>
            <img src="${part.image}" alt="${part.name}" class="classify-part-img">
            <h3>${part.name}</h3>
            <p>Bu parça kasanın içinde mi, yoksa dışında mı?</p>
        </div>
        <div class="classify-buttons">
            <button class="classify-btn classify-btn-ic" onclick="classifyAnswer('${part.id}', 'ic')">
                <img src="assets/images/internal_parts.png" alt="İç Parça" class="classify-btn-img">
                <strong>İç Parça</strong>
                <small>Kasanın İçinde</small>
            </button>
            <button class="classify-btn classify-btn-dis" onclick="classifyAnswer('${part.id}', 'dis')">
                <img src="assets/images/external_parts.png" alt="Dış Parça" class="classify-btn-img">
                <strong>Dış Parça</strong>
                <small>Çevre Birimi</small>
            </button>
        </div>
    `;
}

function classifyAnswer(partId, answer) {
    const buttons = document.querySelectorAll('.classify-btn');
    buttons.forEach(b => b.disabled = true);

    const isInternal = INTERNAL_PARTS.includes(partId);
    const correctAnswer = isInternal ? 'ic' : 'dis';
    const isCorrect = answer === correctAnswer;

    if (isCorrect) {
        classifyScore++;
        playSound('correct');
        if (answer === 'ic') {
            buttons[0].classList.add('classify-correct');
        } else {
            buttons[1].classList.add('classify-correct');
        }
    } else {
        playSound('wrong');
        if (answer === 'ic') {
            buttons[0].classList.add('classify-wrong');
        } else {
            buttons[1].classList.add('classify-wrong');
        }
        // Doğru cevabı göster
        setTimeout(() => {
            if (correctAnswer === 'ic') {
                buttons[0].classList.add('classify-correct');
            } else {
                buttons[1].classList.add('classify-correct');
            }
        }, 400);
    }

    classifyCurrentPart++;
    setTimeout(() => renderClassifyRound(), 1500);
}

function showClassifyResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(classifyScore, classifyParts.length);
    const container = document.getElementById('classifyContainer');

    // Özet göster
    const internalParts = PARTS.filter(p => INTERNAL_PARTS.includes(p.id));
    const externalParts = PARTS.filter(p => EXTERNAL_PARTS.includes(p.id));

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Sınıflandırma Tamam!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${classifyScore} / ${classifyParts.length} doğru</p>
            <div class="classify-summary">
                <div class="classify-summary-col">
                    <h4><img src="assets/images/internal_parts.png" alt="" style="width:28px;height:28px;vertical-align:middle;"> İç Parçalar</h4>
                    ${internalParts.map(p => `
                        <div class="classify-summary-item">
                            <img src="${p.image}" alt="${p.name}">
                            <span>${p.name}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="classify-summary-col">
                    <h4><img src="assets/images/external_parts.png" alt="" style="width:28px;height:28px;vertical-align:middle;"> Dış Parçalar</h4>
                    ${externalParts.map(p => `
                        <div class="classify-summary-item">
                            <img src="${p.image}" alt="${p.name}">
                            <span>${p.name}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="mt-20">
                <button class="btn-play-again primary" onclick="initClassify()">🔄 Tekrar Oyna</button>
                <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
            </div>
        </div>
    `;
}
