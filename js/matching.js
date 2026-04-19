// ========== OYUN 11: EŞLEŞTİR: PARÇA ↔ GÖREV ==========

let matchingScore = 0;
let matchingSelectedLeft = null;
let matchingSelectedRight = null;
let matchingPaired = new Set();
let matchingLines = [];

// Her parçanın görevi
const PART_TASKS = {
    motherboard: 'Tüm parçaları birbirine bağlar',
    cpu: 'Hesaplamaları ve işlemleri yapar',
    cpu_fan: 'İşlemciyi soğutur',
    hard_drive: 'Dosyaları kalıcı olarak saklar',
    power_supply: 'Parçalara elektrik dağıtır',
    monitor: 'Görüntüleri ve yazıları gösterir',
    keyboard: 'Yazı yazmamızı sağlar',
    mouse: 'Ekrandaki imleci hareket ettirir'
};

function initMatching() {
    matchingScore = 0;
    matchingSelectedLeft = null;
    matchingSelectedRight = null;
    matchingPaired = new Set();
    matchingLines = [];

    const container = document.getElementById('matchingContainer');
    const leftItems = shuffleArray([...PARTS]);
    const rightItems = shuffleArray([...PARTS]);

    container.innerHTML = `
        <div class="matching-score-bar">
            <span id="matchingScoreText">✅ Eşleşme: 0 / ${PARTS.length}</span>
        </div>
        <div class="matching-game-area">
            <div class="matching-column matching-left">
                <h4>🖥️ Parçalar</h4>
                ${leftItems.map(part => `
                    <div class="matching-item matching-item-left" id="matchLeft-${part.id}"
                         data-part-id="${part.id}" onclick="selectMatchingLeft('${part.id}')">
                        <img src="${part.image}" alt="${part.name}">
                        <span>${part.name}</span>
                    </div>
                `).join('')}
            </div>
            <div class="matching-lines-area" id="matchingLinesArea">
                <svg id="matchingSvg" width="100%" height="100%"></svg>
            </div>
            <div class="matching-column matching-right">
                <h4>📋 Görevler</h4>
                ${rightItems.map(part => `
                    <div class="matching-item matching-item-right" id="matchRight-${part.id}"
                         data-part-id="${part.id}" onclick="selectMatchingRight('${part.id}')">
                        <span>${PART_TASKS[part.id]}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function selectMatchingLeft(partId) {
    if (matchingPaired.has(partId)) return;

    // Önceki seçimi kaldır
    document.querySelectorAll('.matching-item-left').forEach(el => el.classList.remove('matching-selected'));

    const el = document.getElementById('matchLeft-' + partId);
    el.classList.add('matching-selected');
    matchingSelectedLeft = partId;
    playSound('click');

    checkMatchingPair();
}

function selectMatchingRight(partId) {
    if (matchingPaired.has(partId)) return;

    // Önceki seçimi kaldır
    document.querySelectorAll('.matching-item-right').forEach(el => el.classList.remove('matching-selected'));

    const el = document.getElementById('matchRight-' + partId);
    el.classList.add('matching-selected');
    matchingSelectedRight = partId;
    playSound('click');

    checkMatchingPair();
}

function checkMatchingPair() {
    if (!matchingSelectedLeft || !matchingSelectedRight) return;

    const leftEl = document.getElementById('matchLeft-' + matchingSelectedLeft);
    const rightEl = document.getElementById('matchRight-' + matchingSelectedRight);

    if (matchingSelectedLeft === matchingSelectedRight) {
        // DOĞRU EŞLEŞMEsi
        matchingScore++;
        matchingPaired.add(matchingSelectedLeft);

        leftEl.classList.remove('matching-selected');
        rightEl.classList.remove('matching-selected');
        leftEl.classList.add('matching-paired');
        rightEl.classList.add('matching-paired');

        // Çizgi çiz
        drawMatchingLine(leftEl, rightEl);

        playSound('correct');
        document.getElementById('matchingScoreText').textContent = `✅ Eşleşme: ${matchingScore} / ${PARTS.length}`;

        if (matchingScore === PARTS.length) {
            setTimeout(() => showMatchingResult(), 800);
        }
    } else {
        // YANLIŞ EŞLEŞMEsi
        leftEl.classList.add('matching-wrong');
        rightEl.classList.add('matching-wrong');
        playSound('wrong');

        setTimeout(() => {
            leftEl.classList.remove('matching-selected', 'matching-wrong');
            rightEl.classList.remove('matching-selected', 'matching-wrong');
        }, 800);
    }

    matchingSelectedLeft = null;
    matchingSelectedRight = null;
}

function drawMatchingLine(leftEl, rightEl) {
    const svg = document.getElementById('matchingSvg');
    const svgRect = svg.getBoundingClientRect();

    const leftRect = leftEl.getBoundingClientRect();
    const rightRect = rightEl.getBoundingClientRect();

    const x1 = leftRect.right - svgRect.left;
    const y1 = leftRect.top + leftRect.height / 2 - svgRect.top;
    const x2 = rightRect.left - svgRect.left;
    const y2 = rightRect.top + rightRect.height / 2 - svgRect.top;

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    line.setAttribute('stroke', '#66BB6A');
    line.setAttribute('stroke-width', '3');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('stroke-dasharray', '1000');
    line.setAttribute('stroke-dashoffset', '1000');
    line.style.animation = 'drawLine 0.5s ease forwards';

    svg.appendChild(line);
}

function showMatchingResult() {
    playSound('win');
    showConfetti();

    const container = document.getElementById('matchingContainer');

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Eşleştirme Tamam!</h2>
            <span class="stars">⭐⭐⭐</span>
            <p class="score-text">Tüm parçaları görevleriyle eşleştirdin! 🎉</p>
            <div class="matching-summary">
                ${PARTS.map(part => `
                    <div class="matching-summary-row">
                        <img src="${part.image}" alt="${part.name}" class="matching-summary-img">
                        <strong>${part.name}</strong>
                        <span>→</span>
                        <span>${PART_TASKS[part.id]}</span>
                    </div>
                `).join('')}
            </div>
            <div class="mt-20">
                <button class="btn-play-again primary" onclick="initMatching()">🔄 Tekrar Oyna</button>
                <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
            </div>
        </div>
    `;
}
