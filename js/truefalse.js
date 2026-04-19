// ========== OYUN: DOĞRU MU YANLIŞ MI? ==========

let tfCurrentQ = 0;
let tfScore = 0;
let tfQuestions = [];

function initTrueFalse() {
    tfCurrentQ = 0;
    tfScore = 0;

    tfQuestions = [];

    // Her parça için 1 doğru + 1 yanlış soru
    PARTS.forEach(part => {
        // Doğru cümle
        tfQuestions.push({
            part: part,
            statement: part.description,
            isTrue: true
        });
        // Yanlış cümle (başka parçanın açıklaması)
        const wrongPart = PARTS.filter(p => p.id !== part.id)[Math.floor(Math.random() * (PARTS.length - 1))];
        tfQuestions.push({
            part: part,
            statement: wrongPart.description,
            isTrue: false
        });
    });

    tfQuestions = shuffleArray(tfQuestions);
    renderTFQuestion();
}

function renderTFQuestion() {
    const container = document.getElementById('truefalseContainer');

    if (tfCurrentQ >= tfQuestions.length) {
        showTFResult();
        return;
    }

    const q = tfQuestions[tfCurrentQ];

    container.innerHTML = `
        <div class="quiz-progress">
            ${tfQuestions.map((_, i) => {
        let cls = 'dot';
        if (i === tfCurrentQ) cls += ' active';
        else if (i < tfCurrentQ) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="tf-card">
            <div class="question-number">Soru ${tfCurrentQ + 1} / ${tfQuestions.length}</div>
            <div class="tf-part-display">
                <img src="${q.part.image}" alt="${q.part.name}">
                <strong>${q.part.name}</strong>
            </div>
            <div class="tf-statement">"${q.statement}"</div>
        </div>
        <div class="tf-buttons">
            <button class="tf-btn tf-btn-true" onclick="answerTF(true, ${q.isTrue})">
                ✅ Doğru
            </button>
            <button class="tf-btn tf-btn-false" onclick="answerTF(false, ${q.isTrue})">
                ❌ Yanlış
            </button>
        </div>
    `;
}

function answerTF(userAnswer, correctAnswer) {
    const buttons = document.querySelectorAll('.tf-btn');
    buttons.forEach(b => b.disabled = true);

    const isCorrect = userAnswer === correctAnswer;

    if (isCorrect) {
        tfScore++;
        playSound('correct');
        if (userAnswer) {
            buttons[0].classList.add('tf-btn-correct');
        } else {
            buttons[1].classList.add('tf-btn-correct');
        }
    } else {
        playSound('wrong');
        if (userAnswer) {
            buttons[0].classList.add('tf-btn-wrong');
        } else {
            buttons[1].classList.add('tf-btn-wrong');
        }
        // Doğru cevabı göster
        setTimeout(() => {
            if (correctAnswer) {
                buttons[0].classList.add('tf-btn-correct');
            } else {
                buttons[1].classList.add('tf-btn-correct');
            }
        }, 400);
    }

    tfCurrentQ++;
    setTimeout(() => renderTFQuestion(), 1500);
}

function showTFResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(tfScore, tfQuestions.length);
    const container = document.getElementById('truefalseContainer');

    let message = '';
    if (tfScore >= tfQuestions.length * 0.9) message = 'Mükemmel! Donanım bilgin harika! 🌟';
    else if (tfScore >= tfQuestions.length * 0.6) message = 'Çok iyi! Bilgilerini geliştiriyorsun! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Doğru-Yanlış Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${tfScore} / ${tfQuestions.length} doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initTrueFalse()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
