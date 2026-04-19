// ========== OYUN: HANGİSİ FARKLI? ==========

let oddScore = 0;
let oddCurrentQ = 0;
let oddQuestions = [];

const ODD_CATEGORIES = [
    {
        rule: 'İç donanım parçaları',
        insiders: ['motherboard', 'cpu', 'cpu_fan', 'hard_drive', 'power_supply'],
        outsiders: ['monitor', 'keyboard', 'mouse']
    },
    {
        rule: 'Dış donanım parçaları',
        insiders: ['monitor', 'keyboard', 'mouse'],
        outsiders: ['motherboard', 'cpu', 'cpu_fan', 'hard_drive', 'power_supply']
    },
    {
        rule: 'Bilgi işlemle ilgili parçalar',
        insiders: ['cpu', 'hard_drive', 'motherboard'],
        outsiders: ['cpu_fan', 'power_supply', 'monitor', 'keyboard', 'mouse']
    },
    {
        rule: 'Giriş cihazları',
        insiders: ['keyboard', 'mouse'],
        outsiders: ['monitor', 'motherboard', 'cpu', 'cpu_fan', 'hard_drive', 'power_supply']
    }
];

function initOddOneOut() {
    oddScore = 0;
    oddCurrentQ = 0;
    oddQuestions = generateOddQuestions();
    renderOddQuestion();
}

function generateOddQuestions() {
    const questions = [];

    ODD_CATEGORIES.forEach(cat => {
        // Her kategori için en az 1 soru
        const groupParts = shuffleArray([...cat.insiders]).slice(0, 3);
        const oddPart = cat.outsiders[Math.floor(Math.random() * cat.outsiders.length)];

        questions.push({
            parts: shuffleArray([...groupParts, oddPart]),
            oddId: oddPart,
            hint: cat.rule + ' arasındaki farklı olanı bul!',
            explanation: `${PARTS.find(p => p.id === oddPart).name} bu gruba ait değil.`
        });
    });

    return shuffleArray(questions);
}

function renderOddQuestion() {
    const container = document.getElementById('oddContainer');

    if (oddCurrentQ >= oddQuestions.length) {
        showOddResult();
        return;
    }

    const q = oddQuestions[oddCurrentQ];

    container.innerHTML = `
        <div class="quiz-progress">
            ${oddQuestions.map((_, i) => {
                let cls = 'dot';
                if (i === oddCurrentQ) cls += ' active';
                else if (i < oddCurrentQ) cls += ' correct-dot';
                return `<div class="${cls}"></div>`;
            }).join('')}
        </div>
        <div class="odd-question-card">
            <div class="question-number">Soru ${oddCurrentQ + 1} / ${oddQuestions.length}</div>
            <div class="odd-hint">❓ ${q.hint}</div>
        </div>
        <div class="odd-options-grid">
            ${q.parts.map(partId => {
                const part = PARTS.find(p => p.id === partId);
                return `
                    <div class="odd-option" id="oddOpt_${partId}" onclick="answerOdd('${partId}')">
                        <img src="${part.image}" alt="${part.name}">
                        <span>${part.name}</span>
                    </div>
                `;
            }).join('')}
        </div>
        <div id="oddFeedback" class="odd-feedback"></div>
    `;
}

function answerOdd(partId) {
    const q = oddQuestions[oddCurrentQ];
    const allOptions = document.querySelectorAll('.odd-option');
    allOptions.forEach(el => el.style.pointerEvents = 'none');

    const selectedEl = document.getElementById('oddOpt_' + partId);
    const correctEl = document.getElementById('oddOpt_' + q.oddId);
    const feedbackEl = document.getElementById('oddFeedback');

    if (partId === q.oddId) {
        oddScore++;
        selectedEl.classList.add('odd-correct');
        playSound('correct');
        feedbackEl.innerHTML = `<div class="odd-feedback-correct">✅ Doğru! ${q.explanation}</div>`;
    } else {
        selectedEl.classList.add('odd-wrong');
        correctEl.classList.add('odd-correct');
        playSound('wrong');
        feedbackEl.innerHTML = `<div class="odd-feedback-wrong">❌ Yanlış! ${q.explanation}</div>`;
    }

    oddCurrentQ++;
    setTimeout(() => renderOddQuestion(), 2000);
}

function showOddResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(oddScore, oddQuestions.length);
    const container = document.getElementById('oddContainer');

    let message = '';
    if (oddScore >= oddQuestions.length * 0.9) message = 'Mükemmel! Farkları hemen görüyorsun! 🌟';
    else if (oddScore >= oddQuestions.length * 0.6) message = 'Çok iyi! Dikkatli gözlerin var! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🔍</span>
            <h2>Hangisi Farklı? Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${oddScore} / ${oddQuestions.length} doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initOddOneOut()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
