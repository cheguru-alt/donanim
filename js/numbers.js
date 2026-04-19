// ========== OYUN: DONANIM SAYILARI ==========

let numScore = 0;
let numCurrentQ = 0;
let numQuestions = [];

const NUM_QUESTIONS_DATA = [
    { q: 'Bir bilgisayarda genellikle kaç tane anakart bulunur?', correct: '1', options: ['1', '2', '4', '8'] },
    { q: 'Standart bir klavyede yaklaşık kaç tuş vardır?', correct: '104', options: ['50', '80', '104', '200'] },
    { q: 'Bir farede (mouse) genellikle kaç tıklama tuşu vardır?', correct: '2', options: ['1', '2', '3', '5'] },
    { q: 'İşlemci fanının genellikle kaç pervanesi vardır?', correct: '1', options: ['1', '2', '3', '4'] },
    { q: 'Bir masaüstü bilgisayarda genellikle kaç güç kaynağı bulunur?', correct: '1', options: ['1', '2', '3', '4'] },
    { q: 'Bir bilgisayar kasasına genellikle en fazla kaç sabit disk takılabilir?', correct: '4', options: ['1', '2', '4', '10'] },
    { q: 'İşlemci (CPU) anakarta kaç soketle bağlanır?', correct: '1', options: ['1', '2', '3', '4'] },
    { q: 'Bir bilgisayar kasasında genellikle en az kaç fan bulunur?', correct: '2', options: ['0', '1', '2', '5'] },
    { q: 'Bir farede (mouse) genellikle kaç scroll tekerleği vardır?', correct: '1', options: ['0', '1', '2', '3'] },
    { q: 'Güç kaynağından genellikle kaç farklı voltaj çıkar?', correct: '3', options: ['1', '2', '3', '5'] },
    { q: 'Anakart üzerinde genellikle kaç tane RAM yuvası bulunur?', correct: '2', options: ['1', '2', '4', '8'] },
    { q: 'Bir monitörün genellikle kaç ekranı vardır?', correct: '1', options: ['1', '2', '3', '4'] }
];

function initNumbers() {
    numScore = 0;
    numCurrentQ = 0;
    numQuestions = shuffleArray([...NUM_QUESTIONS_DATA]).slice(0, 8);
    renderNumQuestion();
}

function renderNumQuestion() {
    const container = document.getElementById('numbersContainer');
    if (numCurrentQ >= numQuestions.length) { showNumResult(); return; }
    const q = numQuestions[numCurrentQ];
    const options = shuffleArray([...q.options]);
    container.innerHTML = `
        <div class="quiz-progress">
            ${numQuestions.map((_, i) => {
                let cls = 'dot';
                if (i === numCurrentQ) cls += ' active';
                else if (i < numCurrentQ) cls += ' correct-dot';
                return `<div class="${cls}"></div>`;
            }).join('')}
        </div>
        <div class="num-card">
            <div class="question-number">Soru ${numCurrentQ + 1} / ${numQuestions.length}</div>
            <div class="num-emoji">🔢</div>
            <p class="num-question-text">${q.q}</p>
        </div>
        <div class="num-options">
            ${options.map(o => `
                <button class="num-option-btn" onclick="answerNum(this, '${o}', '${q.correct}')">
                    <span class="num-value">${o}</span>
                </button>
            `).join('')}
        </div>
    `;
}

function answerNum(el, selected, correct) {
    document.querySelectorAll('.num-option-btn').forEach(b => b.disabled = true);
    if (selected === correct) {
        numScore++;
        el.classList.add('num-correct');
        playSound('correct');
    } else {
        el.classList.add('num-wrong');
        playSound('wrong');
        setTimeout(() => {
            document.querySelectorAll('.num-option-btn').forEach(b => {
                if (b.querySelector('.num-value').textContent === correct) {
                    b.classList.add('num-correct');
                }
            });
        }, 400);
    }
    numCurrentQ++;
    setTimeout(() => renderNumQuestion(), 1500);
}

function showNumResult() {
    playSound('win'); showConfetti();
    const stars = getStars(numScore, numQuestions.length);
    const container = document.getElementById('numbersContainer');
    let msg = numScore >= numQuestions.length * 0.9 ? 'Matematik dehası! 🔢✨' : numScore >= numQuestions.length * 0.6 ? 'Çok iyi! 👏' : 'İyi deneme! 💪';
    container.innerHTML = `<div class="result-screen"><span class="trophy">🔢</span><h2>Donanım Sayıları Bitti!</h2><span class="stars">${stars}</span><p class="score-text">${numScore} / ${numQuestions.length} doğru</p><p class="score-text">${msg}</p><button class="btn-play-again primary" onclick="initNumbers()">🔄 Tekrar Oyna</button><button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button></div>`;
}
