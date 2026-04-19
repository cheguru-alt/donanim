// ========== OYUN: PARÇANIN YERİNİ GÖSTER! ==========

let findCurrentQ = 0;
let findScore = 0;
let findQuestions = [];

function initFindSpot() {
    findCurrentQ = 0;
    findScore = 0;

    findQuestions = shuffleArray([...PARTS]);
    renderFindQuestion();
}

function renderFindQuestion() {
    const container = document.getElementById('findspotContainer');

    if (findCurrentQ >= findQuestions.length) {
        showFindResult();
        return;
    }

    const targetPart = findQuestions[findCurrentQ];
    const shuffledParts = shuffleArray([...PARTS]);

    container.innerHTML = `
        <div class="quiz-progress">
            ${findQuestions.map((_, i) => {
        let cls = 'dot';
        if (i === findCurrentQ) cls += ' active';
        else if (i < findCurrentQ) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="find-target-card">
            <div class="question-number">Soru ${findCurrentQ + 1} / ${findQuestions.length}</div>
            <div class="find-target-name">
                🖼️ <strong>${targetPart.name}</strong> parçasını bul ve tıkla!
            </div>
        </div>
        <div class="find-grid">
            ${shuffledParts.map(part => `
                <div class="find-item" onclick="clickFindItem(this, '${part.id}', '${targetPart.id}')">
                    <img src="${part.image}" alt="">
                </div>
            `).join('')}
        </div>
    `;
}

function clickFindItem(el, clickedId, targetId) {
    document.querySelectorAll('.find-item').forEach(item => {
        item.style.pointerEvents = 'none';
    });

    if (clickedId === targetId) {
        el.classList.add('find-item-correct');
        findScore++;
        playSound('correct');
    } else {
        el.classList.add('find-item-wrong');
        playSound('wrong');
        // Doğru olanı göster
        setTimeout(() => {
            document.querySelectorAll('.find-item').forEach(item => {
                const img = item.querySelector('img');
                if (img && img.src.includes(PARTS.find(p => p.id === targetId).image.replace('assets/', ''))) {
                    item.classList.add('find-item-correct');
                }
            });
        }, 400);
    }

    findCurrentQ++;
    setTimeout(() => renderFindQuestion(), 1500);
}

function showFindResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(findScore, findQuestions.length);
    const container = document.getElementById('findspotContainer');

    let message = '';
    if (findScore === findQuestions.length) message = 'Mükemmel! Tüm parçaları gözünle tanıdın! 👀';
    else if (findScore >= findQuestions.length * 0.6) message = 'Çok iyi! Parçaları tanımaya başlıyorsun! 👏';
    else message = 'İyi deneme! Parçaların görünüşünü öğrenmeye devam et! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Parça Bulma Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${findScore} / ${findQuestions.length} doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initFindSpot()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
