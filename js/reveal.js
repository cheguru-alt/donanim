// ========== OYUN: GİZLİ PARÇAYI BUL! ==========

let revealCurrentQ = 0;
let revealScore = 0;
let revealQuestions = [];
let revealBlurLevel = 30;
let revealTimer = null;
let revealAnswered = false;

function initReveal() {
    revealCurrentQ = 0;
    revealScore = 0;

    revealQuestions = shuffleArray(PARTS.map(part => {
        const wrongParts = shuffleArray(PARTS.filter(p => p.id !== part.id)).slice(0, 2);
        return {
            part: part,
            options: shuffleArray([part, ...wrongParts])
        };
    }));

    renderRevealQuestion();
}

function renderRevealQuestion() {
    if (revealTimer) clearInterval(revealTimer);

    const container = document.getElementById('revealContainer');

    if (revealCurrentQ >= revealQuestions.length) {
        showRevealResult();
        return;
    }

    revealBlurLevel = 30;
    revealAnswered = false;
    const q = revealQuestions[revealCurrentQ];

    container.innerHTML = `
        <div class="quiz-progress">
            ${revealQuestions.map((_, i) => {
        let cls = 'dot';
        if (i === revealCurrentQ) cls += ' active';
        else if (i < revealCurrentQ) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="reveal-card">
            <div class="question-number">Parça ${revealCurrentQ + 1} / ${revealQuestions.length}</div>
            <p>🔍 Resim yavaş yavaş netleşiyor... Ne zaman tanırsan tıkla!</p>
            <div class="reveal-blur-bar">
                <span>Netlik:</span>
                <div class="reveal-blur-track">
                    <div class="reveal-blur-fill" id="revealBlurFill" style="width: 0%"></div>
                </div>
            </div>
        </div>
        <div class="reveal-image-wrapper">
            <img src="${q.part.image}" alt="" id="revealImage"
                 style="filter: blur(30px); transform: scale(1.1);">
        </div>
        <div class="reveal-options" id="revealOptions">
            ${q.options.map(opt => `
                <div class="quiz-option" onclick="guessReveal(this, '${opt.id}', '${q.part.id}')">
                    <span>${opt.name}</span>
                </div>
            `).join('')}
        </div>
    `;

    // Blur'u kademeli azalt
    revealTimer = setInterval(() => {
        if (revealAnswered) return;
        revealBlurLevel = Math.max(0, revealBlurLevel - 0.5);
        const img = document.getElementById('revealImage');
        const fill = document.getElementById('revealBlurFill');
        if (img) img.style.filter = `blur(${revealBlurLevel}px)`;
        if (fill) fill.style.width = ((30 - revealBlurLevel) / 30 * 100) + '%';

        if (revealBlurLevel <= 0) {
            clearInterval(revealTimer);
        }
    }, 200);
}

function guessReveal(el, selectedId, correctId) {
    if (revealAnswered) return;
    revealAnswered = true;
    clearInterval(revealTimer);

    // Resmi tamamen göster
    const img = document.getElementById('revealImage');
    if (img) {
        img.style.filter = 'blur(0px)';
        img.style.transform = 'scale(1)';
    }
    const fill = document.getElementById('revealBlurFill');
    if (fill) fill.style.width = '100%';

    document.querySelectorAll('#revealOptions .quiz-option').forEach(opt => opt.classList.add('disabled'));

    if (selectedId === correctId) {
        // Erken tahmin bonusu
        let points = 1;
        if (revealBlurLevel >= 20) points = 3;
        else if (revealBlurLevel >= 10) points = 2;

        revealScore += points;
        el.classList.add('correct');
        playSound('correct');
    } else {
        el.classList.add('wrong');
        playSound('wrong');
        // Doğru cevabı göster
        setTimeout(() => {
            document.querySelectorAll('#revealOptions .quiz-option').forEach(opt => {
                if (opt.textContent.trim() === PARTS.find(p => p.id === correctId).name) {
                    opt.classList.add('correct');
                }
            });
        }, 400);
    }

    revealCurrentQ++;
    setTimeout(() => renderRevealQuestion(), 1800);
}

function showRevealResult() {
    playSound('win');
    showConfetti();

    const maxScore = revealQuestions.length * 3;
    const stars = getStars(revealScore, maxScore);
    const container = document.getElementById('revealContainer');

    let message = '';
    if (revealScore >= maxScore * 0.8) message = 'Gözlerin çok keskin! Parçaları hemen tanıyorsun! 👀';
    else if (revealScore >= maxScore * 0.5) message = 'İyi gözlem! Parçaları tanımaya başlıyorsun! 🔍';
    else message = 'İyi deneme! Parçaların görünüşünü öğrenmeye devam et! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Gizli Parça Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${revealScore} / ${maxScore} puan</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initReveal()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
