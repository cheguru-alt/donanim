// ========== OYUN 5: PARÇAYI ETİKETLE ==========

let labelScore = 0;
let labelAnswered = 0;
let labelParts = [];

function initLabel() {
    labelScore = 0;
    labelAnswered = 0;
    labelParts = shuffleArray([...PARTS]);

    const container = document.getElementById('labelContainer');
    const positions = [
        { top: '5%', left: '50%', label: '1' },
        { top: '18%', left: '25%', label: '2' },
        { top: '18%', left: '75%', label: '3' },
        { top: '38%', left: '35%', label: '4' },
        { top: '38%', left: '70%', label: '5' },
        { top: '58%', left: '25%', label: '6' },
        { top: '58%', left: '60%', label: '7' },
        { top: '78%', left: '50%', label: '8' }
    ];

    // Parçaların sırasını karıştır ama pozisyonları sabit tut
    const displayParts = [...PARTS]; // orijinal sıra

    container.innerHTML = `
        <div class="label-board">
            <div class="label-computer-visual">
                <div class="label-case-outline">
                    ${displayParts.map((part, i) => `
                        <div class="label-marker" style="top:${positions[i].top}; left:${positions[i].left};">
                            <div class="label-number">${i + 1}</div>
                            <img src="${part.image}" alt="${part.name}" class="label-part-img">
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="label-answers">
                <h3>🏷️ Her numaranın hangi parça olduğunu seç!</h3>
                <div class="label-questions" id="labelQuestions">
                    ${displayParts.map((part, i) => `
                        <div class="label-row" id="labelRow${i}">
                            <div class="label-row-number">${i + 1}</div>
                            <div class="label-select-wrapper">
                                <select class="label-select" id="labelSelect${i}" onchange="checkLabelAnswer(${i}, '${part.id}', this)">
                                    <option value="">-- Parçayı Seç --</option>
                                    ${shuffleArray([...PARTS]).map(p => `
                                        <option value="${p.id}">${p.name}</option>
                                    `).join('')}
                                </select>
                            </div>
                            <div class="label-feedback" id="labelFeedback${i}"></div>
                        </div>
                    `).join('')}
                </div>
                <div class="label-score-bar">
                    <span id="labelScoreText">✅ Doğru: 0 / ${PARTS.length}</span>
                </div>
            </div>
        </div>
    `;
}

function checkLabelAnswer(index, correctId, selectEl) {
    const selectedId = selectEl.value;
    if (!selectedId) return;

    const feedback = document.getElementById('labelFeedback' + index);
    const row = document.getElementById('labelRow' + index);

    selectEl.disabled = true;

    if (selectedId === correctId) {
        labelScore++;
        feedback.innerHTML = '✅ Doğru!';
        feedback.className = 'label-feedback label-correct';
        row.classList.add('label-row-correct');
        playSound('correct');
    } else {
        const correctName = PARTS.find(p => p.id === correctId).name;
        feedback.innerHTML = `❌ Doğru cevap: ${correctName}`;
        feedback.className = 'label-feedback label-wrong';
        row.classList.add('label-row-wrong');
        playSound('wrong');
    }

    labelAnswered++;
    document.getElementById('labelScoreText').textContent = `✅ Doğru: ${labelScore} / ${PARTS.length}`;

    if (labelAnswered === PARTS.length) {
        setTimeout(() => showLabelResult(), 1000);
    }
}

function showLabelResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(labelScore, PARTS.length);
    const container = document.getElementById('labelContainer');

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Etiketleme Tamamlandı!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${labelScore} / ${PARTS.length} parçayı doğru etiketledin!</p>
            <button class="btn-play-again primary" onclick="initLabel()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
