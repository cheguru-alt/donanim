// ========== OYUN 3: DOĞRU PARÇAYI SEÇ (BİLGİ YARIŞMASI) ==========

let quizCurrentQuestion = 0;
let quizScore = 0;
let quizQuestions = [];

function initQuiz() {
    quizCurrentQuestion = 0;
    quizScore = 0;

    // Her parça için bir soru oluştur
    quizQuestions = shuffleArray(PARTS.map(part => {
        // Yanlış seçenekler: diğer parçalardan 2 tane seç
        const wrongParts = shuffleArray(PARTS.filter(p => p.id !== part.id)).slice(0, 2);
        const options = shuffleArray([part, ...wrongParts]);

        return {
            question: part.quiz,
            correctId: part.id,
            options: options
        };
    }));

    renderQuizQuestion();
}

function renderQuizQuestion() {
    const container = document.getElementById('quizContainer');

    if (quizCurrentQuestion >= quizQuestions.length) {
        showQuizResult();
        return;
    }

    const q = quizQuestions[quizCurrentQuestion];

    container.innerHTML = `
        <div class="quiz-progress">
            ${quizQuestions.map((_, i) => {
        let cls = 'dot';
        if (i === quizCurrentQuestion) cls += ' active';
        else if (i < quizCurrentQuestion) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="quiz-question-card">
            <div class="question-number">Soru ${quizCurrentQuestion + 1} / ${quizQuestions.length}</div>
            <div class="question-text">${q.question}</div>
        </div>
        <div class="quiz-options">
            ${q.options.map(opt => `
                <div class="quiz-option" onclick="selectQuizAnswer(this, '${opt.id}', '${q.correctId}')">
                    <img src="${opt.image}" alt="${opt.name}">
                    <span>${opt.name}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function selectQuizAnswer(el, selectedId, correctId) {
    // Tüm seçenekleri devre dışı bırak
    document.querySelectorAll('.quiz-option').forEach(opt => opt.classList.add('disabled'));

    if (selectedId === correctId) {
        el.classList.add('correct');
        quizScore++;
        playSound('correct');
    } else {
        el.classList.add('wrong');
        playSound('wrong');
        // Doğru cevabı göster
        setTimeout(() => {
            document.querySelectorAll('.quiz-option').forEach(opt => {
                const img = opt.querySelector('img');
                if (img && img.alt === PARTS.find(p => p.id === correctId).name) {
                    opt.classList.add('correct');
                }
            });
        }, 400);
    }

    // İlerleme noktasını güncelle
    const dots = document.querySelectorAll('.quiz-progress .dot');
    if (dots[quizCurrentQuestion]) {
        dots[quizCurrentQuestion].classList.remove('active');
        dots[quizCurrentQuestion].classList.add(selectedId === correctId ? 'correct-dot' : 'wrong-dot');
    }

    // Sonraki soruya geç
    quizCurrentQuestion++;
    setTimeout(() => renderQuizQuestion(), 1500);
}

function showQuizResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(quizScore, quizQuestions.length);
    const container = document.getElementById('quizContainer');

    let message = '';
    if (quizScore === quizQuestions.length) {
        message = 'Mükemmel! Tüm soruları doğru cevapladın! 🌟';
    } else if (quizScore >= 3) {
        message = 'Çok iyi! Neredeyse hepsini bildin! 👏';
    } else {
        message = 'İyi deneme! Tekrar deneyerek daha iyi olabilirsin! 💪';
    }

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Yarışma Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${quizScore} / ${quizQuestions.length} doğru cevap</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initQuiz()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
