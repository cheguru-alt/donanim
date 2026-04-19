// ========== OYUN: KELİME TAMAMLA ==========

let wordCurrentQ = 0;
let wordScore = 0;
let wordQuestions = [];
let wordCurrentAnswer = '';
let wordCurrentBlanks = [];

// Her parça için basit kelime
const PART_WORDS = {
    motherboard: 'ANAKART',
    cpu: 'İŞLEMCİ',
    cpu_fan: 'FAN',
    hard_drive: 'DİSK',
    power_supply: 'GÜÇ',
    monitor: 'EKRAN',
    keyboard: 'KLAVYE',
    mouse: 'FARE'
};

function initWordComplete() {
    wordCurrentQ = 0;
    wordScore = 0;

    wordQuestions = shuffleArray(PARTS.map(part => ({
        part: part,
        word: PART_WORDS[part.id]
    })));

    renderWordQuestion();
}

function renderWordQuestion() {
    const container = document.getElementById('wordContainer');

    if (wordCurrentQ >= wordQuestions.length) {
        showWordResult();
        return;
    }

    const q = wordQuestions[wordCurrentQ];
    wordCurrentAnswer = q.word;

    // Rastgele harfleri gizle (yarısını)
    const letters = q.word.split('');
    const totalToHide = Math.max(1, Math.ceil(letters.length / 2));
    const hideIndices = shuffleArray(letters.map((_, i) => i)).slice(0, totalToHide);

    wordCurrentBlanks = letters.map((letter, i) => ({
        letter: letter,
        hidden: hideIndices.includes(i),
        found: false
    }));

    // Harf butonları - doğru harfler + birkaç yanlış harf
    const correctLetters = hideIndices.map(i => letters[i]);
    const allTurkishLetters = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('');
    const wrongLetters = shuffleArray(allTurkishLetters.filter(l => !correctLetters.includes(l))).slice(0, 4);
    const buttonLetters = shuffleArray([...new Set([...correctLetters, ...wrongLetters])]);

    container.innerHTML = `
        <div class="quiz-progress">
            ${wordQuestions.map((_, i) => {
        let cls = 'dot';
        if (i === wordCurrentQ) cls += ' active';
        else if (i < wordCurrentQ) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="word-card">
            <div class="question-number">Kelime ${wordCurrentQ + 1} / ${wordQuestions.length}</div>
            <img src="${q.part.image}" alt="${q.part.name}" class="word-part-img">
            <p>💬 Bu parçanın adını tamamla!</p>
        </div>
        <div class="word-display" id="wordDisplay">
            ${wordCurrentBlanks.map((b, i) => `
                <div class="word-letter-box ${b.hidden ? 'word-blank' : 'word-filled'}" id="wordBox${i}">
                    ${b.hidden ? '_' : b.letter}
                </div>
            `).join('')}
        </div>
        <div class="word-letters" id="wordLetters">
            ${buttonLetters.map(letter => `
                <button class="word-letter-btn" onclick="clickWordLetter(this, '${letter}')">
                    ${letter}
                </button>
            `).join('')}
        </div>
    `;
}

function clickWordLetter(btn, letter) {
    btn.disabled = true;

    let foundAny = false;

    wordCurrentBlanks.forEach((blank, i) => {
        if (blank.hidden && !blank.found && blank.letter === letter) {
            blank.found = true;
            foundAny = true;
            const box = document.getElementById('wordBox' + i);
            if (box) {
                box.textContent = letter;
                box.classList.remove('word-blank');
                box.classList.add('word-filled', 'word-correct-letter');
            }
        }
    });

    if (foundAny) {
        btn.classList.add('word-btn-correct');
        playSound('correct');
    } else {
        btn.classList.add('word-btn-wrong');
        playSound('wrong');
    }

    // Tüm harfler bulundu mu?
    const allFound = wordCurrentBlanks.every(b => !b.hidden || b.found);
    if (allFound) {
        wordScore++;
        setTimeout(() => {
            wordCurrentQ++;
            renderWordQuestion();
        }, 1000);
    }
}

function showWordResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(wordScore, wordQuestions.length);
    const container = document.getElementById('wordContainer');

    let message = '';
    if (wordScore === wordQuestions.length) message = 'Harika! Tüm kelimeleri tamamladın! 📝';
    else if (wordScore >= wordQuestions.length * 0.6) message = 'Çok iyi! Parça isimlerini öğreniyorsun! 👏';
    else message = 'İyi deneme! Pratik yaparak daha iyi olacaksın! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Kelime Tamamla Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${wordScore} / ${wordQuestions.length} kelime tamamlandı</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initWordComplete()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
