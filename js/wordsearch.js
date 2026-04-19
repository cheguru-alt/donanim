// ========== OYUN: DONANIM BULMACASI (Kelime Arama) ==========

let wsScore = 0;
let wsCurrentQ = 0;
let wsQuestions = [];
let wsSelectedCells = [];
let wsGridSize = 8;

function initWordSearch() {
    wsScore = 0;
    wsCurrentQ = 0;
    wsQuestions = generateWSQuestions();
    renderWSQuestion();
}

function cleanPartName(name) {
    // Parantez içindeki kısaltmaları kaldır: "İşlemci (CPU)" -> "İşlemci"
    let cleaned = name.replace(/\s*\(.*?\)\s*/g, '').trim();
    // Büyük harfe çevir ve boşlukları kaldır
    cleaned = cleaned.toLocaleUpperCase('tr-TR').replace(/\s+/g, '');
    return cleaned;
}

function generateWSQuestions() {
    const questions = [];
    const selectedParts = shuffleArray([...PARTS]).slice(0, 5);

    selectedParts.forEach(part => {
        questions.push({
            part: part,
            word: cleanPartName(part.name),
            clue: part.quiz
        });
    });

    return questions;
}

function createWSGrid(word) {
    // Grid boyutunu kelime uzunluğuna göre dinamik ayarla (min 8, max 12)
    wsGridSize = Math.max(8, Math.min(12, word.length + 2));
    const gridSize = wsGridSize;
    const grid = [];
    const turkishLetters = 'ABCDEFGHIİJKLMNOPRSŞTUÜVYZ';

    // Boş grid oluştur
    for (let r = 0; r < gridSize; r++) {
        grid.push([]);
        for (let c = 0; c < gridSize; c++) {
            grid[r].push({ letter: '', isWord: false, wordIndex: -1 });
        }
    }

    // Kelimeyi yerleştir (yatay, dikey veya çapraz)
    const directions = [
        { dr: 0, dc: 1 },  // yatay
        { dr: 1, dc: 0 },  // dikey
        { dr: 1, dc: 1 }   // çapraz
    ];

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 200) {
        const dir = directions[Math.floor(Math.random() * directions.length)];
        const maxR = gridSize - (dir.dr * word.length);
        const maxC = gridSize - (dir.dc * word.length);

        if (maxR <= 0 || maxC <= 0) { attempts++; continue; }

        const startR = Math.floor(Math.random() * maxR);
        const startC = Math.floor(Math.random() * maxC);

        let canPlace = true;
        for (let i = 0; i < word.length; i++) {
            const r = startR + dir.dr * i;
            const c = startC + dir.dc * i;
            if (r >= gridSize || c >= gridSize) { canPlace = false; break; }
            if (grid[r][c].isWord && grid[r][c].letter !== word[i]) { canPlace = false; break; }
        }

        if (canPlace) {
            for (let i = 0; i < word.length; i++) {
                const r = startR + dir.dr * i;
                const c = startC + dir.dc * i;
                grid[r][c].letter = word[i];
                grid[r][c].isWord = true;
                grid[r][c].wordIndex = i;
            }
            placed = true;
        }
        attempts++;
    }

    // Boş hücreleri rastgele harflerle doldur
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            if (!grid[r][c].isWord) {
                grid[r][c].letter = turkishLetters[Math.floor(Math.random() * turkishLetters.length)];
            }
        }
    }

    return grid;
}

function renderWSQuestion() {
    const container = document.getElementById('wordsearchContainer');

    if (wsCurrentQ >= wsQuestions.length) {
        showWSResult();
        return;
    }

    const q = wsQuestions[wsCurrentQ];
    const grid = createWSGrid(q.word);
    wsSelectedCells = [];

    container.innerHTML = `
        <div class="quiz-progress">
            ${wsQuestions.map((_, i) => {
                let cls = 'dot';
                if (i === wsCurrentQ) cls += ' active';
                else if (i < wsCurrentQ) cls += ' correct-dot';
                return `<div class="${cls}"></div>`;
            }).join('')}
        </div>
        <div class="ws-clue-card">
            <div class="question-number">Bulmaca ${wsCurrentQ + 1} / ${wsQuestions.length}</div>
            <img src="${q.part.image}" alt="${q.part.name}" class="ws-clue-img">
            <p class="ws-clue-text">💡 ${q.clue}</p>
            <p class="ws-word-hint">📏 ${q.word.length} harf | Harfleri sırasıyla seç!</p>
        </div>
        <div class="ws-grid-wrapper">
            <div class="ws-grid" id="wsGrid" style="grid-template-columns: repeat(${wsGridSize}, 1fr);">
                ${grid.map((row, r) =>
                    row.map((cell, c) => `
                        <div class="ws-cell" id="wsCell_${r}_${c}" 
                             data-r="${r}" data-c="${c}" data-is-word="${cell.isWord}" data-word-index="${cell.wordIndex}"
                             onclick="selectWSCell(${r}, ${c})">
                            ${cell.letter}
                        </div>
                    `).join('')
                ).join('')}
            </div>
        </div>
        <div class="ws-selected-display" id="wsSelectedDisplay">
            Seçilen: <span id="wsSelectedLetters">_</span>
        </div>
        <div class="ws-buttons">
            <button class="btn-play-again primary" onclick="checkWSAnswer()" style="font-size: 1rem;">✅ Kontrol Et</button>
            <button class="btn-play-again secondary" onclick="resetWSSelection()" style="font-size: 1rem;">🔄 Temizle</button>
        </div>
    `;
}

function selectWSCell(r, c) {
    const cellEl = document.getElementById(`wsCell_${r}_${c}`);
    const alreadySelected = wsSelectedCells.find(s => s.r === r && s.c === c);

    if (alreadySelected) {
        // Seçimi kaldır
        wsSelectedCells = wsSelectedCells.filter(s => !(s.r === r && s.c === c));
        cellEl.classList.remove('ws-cell-selected');
    } else {
        wsSelectedCells.push({ r, c, letter: cellEl.textContent.trim() });
        cellEl.classList.add('ws-cell-selected');
        playSound('click');
    }

    const selectedLettersEl = document.getElementById('wsSelectedLetters');
    if (selectedLettersEl) {
        selectedLettersEl.textContent = wsSelectedCells.map(s => s.letter).join('') || '_';
    }
}

function resetWSSelection() {
    wsSelectedCells.forEach(s => {
        const el = document.getElementById(`wsCell_${s.r}_${s.c}`);
        if (el) el.classList.remove('ws-cell-selected');
    });
    wsSelectedCells = [];
    const selectedLettersEl = document.getElementById('wsSelectedLetters');
    if (selectedLettersEl) selectedLettersEl.textContent = '_';
}

function checkWSAnswer() {
    const q = wsQuestions[wsCurrentQ];
    const selectedWord = wsSelectedCells.map(s => s.letter).join('');

    // Tüm kelime hücrelerini düzgün mü kontrol et
    const allCorrect = selectedWord === q.word && wsSelectedCells.every(s => {
        const cellEl = document.getElementById(`wsCell_${s.r}_${s.c}`);
        return cellEl && cellEl.dataset.isWord === 'true';
    });

    if (allCorrect) {
        wsScore++;
        playSound('correct');
        wsSelectedCells.forEach(s => {
            const el = document.getElementById(`wsCell_${s.r}_${s.c}`);
            if (el) el.classList.add('ws-cell-correct');
        });
    } else {
        playSound('wrong');
        wsSelectedCells.forEach(s => {
            const el = document.getElementById(`wsCell_${s.r}_${s.c}`);
            if (el) el.classList.add('ws-cell-wrong');
        });
        // Doğru harfleri göster
        setTimeout(() => {
            document.querySelectorAll('.ws-cell').forEach(cell => {
                if (cell.dataset.isWord === 'true') {
                    cell.classList.add('ws-cell-correct');
                }
            });
        }, 600);
    }

    wsCurrentQ++;
    setTimeout(() => renderWSQuestion(), 2000);
}

function showWSResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(wsScore, wsQuestions.length);
    const container = document.getElementById('wordsearchContainer');

    let message = '';
    if (wsScore >= wsQuestions.length * 0.9) message = 'Mükemmel! Kelime avcısısın! 🌟';
    else if (wsScore >= wsQuestions.length * 0.6) message = 'Çok iyi! Gözlerin çok keskin! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🔤</span>
            <h2>Donanım Bulmacası Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${wsScore} / ${wsQuestions.length} kelime bulundu</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initWordSearch()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
