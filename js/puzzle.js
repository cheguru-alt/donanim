// ========== OYUN 10: PUZZLE: PARÇAYI TAMAMLA ==========

let puzzleCurrentPart = 0;
let puzzleParts = [];
let puzzlePieces = [];
let puzzlePlacedCount = 0;

function initPuzzle() {
    puzzleCurrentPart = 0;
    puzzleParts = shuffleArray([...PARTS]);
    startPuzzleRound();
}

function startPuzzleRound() {
    if (puzzleCurrentPart >= puzzleParts.length) {
        showPuzzleFinalResult();
        return;
    }

    puzzlePlacedCount = 0;
    const part = puzzleParts[puzzleCurrentPart];
    const container = document.getElementById('puzzleContainer');

    // 3x3 grid = 9 parça
    const gridSize = 3;
    const totalPieces = gridSize * gridSize;
    puzzlePieces = [];

    for (let i = 0; i < totalPieces; i++) {
        puzzlePieces.push({
            id: i,
            row: Math.floor(i / gridSize),
            col: i % gridSize
        });
    }

    const shuffledPieces = shuffleArray([...puzzlePieces]);

    container.innerHTML = `
        <div class="puzzle-header-info">
            <div class="stat-box">🧩 Parça ${puzzleCurrentPart + 1} / ${puzzleParts.length}</div>
        </div>
        <div class="puzzle-hint-text">
            <strong>${part.name}</strong> parçasının puzzleını tamamla!
        </div>
        <div class="puzzle-game-area">
            <div class="puzzle-reference">
                <h4>💡 İpucu: Tam Hali</h4>
                <img src="${part.image}" alt="${part.name}" class="puzzle-reference-img">
                <span>${part.name}</span>
            </div>
            <div class="puzzle-board" id="puzzleBoard">
                ${puzzlePieces.map((_, i) => `
                    <div class="puzzle-slot" id="puzzleSlot${i}" data-index="${i}"
                         ondragover="puzzleDragOver(event)"
                         ondragleave="puzzleDragLeave(event)"
                         ondrop="puzzleDrop(event)">
                        <span class="puzzle-slot-num">${i + 1}</span>
                    </div>
                `).join('')}
            </div>
            <div class="puzzle-pieces-tray" id="puzzleTray">
                <h4>📦 Parçalar</h4>
                <div class="puzzle-pieces-grid">
                    ${shuffledPieces.map(piece => `
                        <div class="puzzle-piece" id="puzzlePiece${piece.id}" draggable="true"
                             data-index="${piece.id}"
                             ondragstart="puzzleDragStart(event)"
                             ontouchstart="puzzleTouchStart(event)"
                             ontouchmove="puzzleTouchMove(event)"
                             ontouchend="puzzleTouchEnd(event)"
                             style="background-image: url('${part.image}');
                                    background-size: 300% 300%;
                                    background-position: ${piece.col * 50}% ${piece.row * 50}%;">
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

let puzzleTouchData = null;

function puzzleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.currentTarget.dataset.index);
    e.currentTarget.style.opacity = '0.5';
    playSound('click');
}

function puzzleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('puzzle-slot-hover');
}

function puzzleDragLeave(e) {
    e.currentTarget.classList.remove('puzzle-slot-hover');
}

function puzzleDrop(e) {
    e.preventDefault();
    const slot = e.currentTarget;
    slot.classList.remove('puzzle-slot-hover');

    const pieceIndex = parseInt(e.dataTransfer.getData('text/plain'));
    const slotIndex = parseInt(slot.dataset.index);

    const pieceEl = document.getElementById('puzzlePiece' + pieceIndex);
    if (pieceEl) pieceEl.style.opacity = '1';

    if (slot.classList.contains('puzzle-slot-filled')) return;

    placePuzzlePiece(pieceIndex, slotIndex, slot);
}

function puzzleTouchStart(e) {
    const touch = e.touches[0];
    const el = e.currentTarget;
    puzzleTouchData = {
        index: parseInt(el.dataset.index),
        element: el
    };
    el.style.opacity = '0.5';
    playSound('click');
}

function puzzleTouchMove(e) {
    e.preventDefault();
}

function puzzleTouchEnd(e) {
    if (!puzzleTouchData) return;

    const touch = e.changedTouches[0];
    const dropTarget = document.elementFromPoint(touch.clientX, touch.clientY);
    puzzleTouchData.element.style.opacity = '1';

    let slot = dropTarget;
    while (slot && !slot.classList.contains('puzzle-slot')) {
        slot = slot.parentElement;
    }

    if (slot && slot.classList.contains('puzzle-slot') && !slot.classList.contains('puzzle-slot-filled')) {
        const slotIndex = parseInt(slot.dataset.index);
        placePuzzlePiece(puzzleTouchData.index, slotIndex, slot);
    }

    puzzleTouchData = null;
}

function placePuzzlePiece(pieceIndex, slotIndex, slot) {
    const part = puzzleParts[puzzleCurrentPart];
    const piece = puzzlePieces[pieceIndex];
    const pieceEl = document.getElementById('puzzlePiece' + pieceIndex);

    if (pieceIndex === slotIndex) {
        // DOĞRU pozisyon
        slot.classList.add('puzzle-slot-filled');
        slot.innerHTML = '';
        slot.style.backgroundImage = `url('${part.image}')`;
        slot.style.backgroundSize = '300% 300%';
        slot.style.backgroundPosition = `${piece.col * 50}% ${piece.row * 50}%`;

        if (pieceEl) {
            pieceEl.classList.add('puzzle-piece-placed');
            pieceEl.style.pointerEvents = 'none';
        }

        puzzlePlacedCount++;
        playSound('correct');

        if (puzzlePlacedCount === puzzlePieces.length) {
            setTimeout(() => {
                showPuzzlePartComplete();
            }, 500);
        }
    } else {
        // YANLIŞ pozisyon
        slot.classList.add('puzzle-slot-wrong');
        playSound('wrong');
        setTimeout(() => slot.classList.remove('puzzle-slot-wrong'), 600);
    }
}

function showPuzzlePartComplete() {
    playSound('correct');
    const part = puzzleParts[puzzleCurrentPart];
    const container = document.getElementById('puzzleContainer');

    container.innerHTML = `
        <div class="puzzle-complete-card">
            <div class="puzzle-complete-img">
                <img src="${part.image}" alt="${part.name}">
            </div>
            <h3>🎉 ${part.name} Tamamlandı!</h3>
            <p>${part.description}</p>
            <button class="btn-play-again primary" onclick="nextPuzzlePart()">
                ${puzzleCurrentPart < puzzleParts.length - 1 ? '➡️ Sonraki Parça' : '🏆 Sonuçları Gör'}
            </button>
        </div>
    `;

    puzzleCurrentPart++;
}

function nextPuzzlePart() {
    startPuzzleRound();
}

function showPuzzleFinalResult() {
    playSound('win');
    showConfetti();

    const container = document.getElementById('puzzleContainer');

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Tüm Puzzlelar Tamamlandı!</h2>
            <span class="stars">⭐⭐⭐</span>
            <p class="score-text">${puzzleParts.length} parçanın puzzleını birleştirdin! 🧩</p>
            <button class="btn-play-again primary" onclick="initPuzzle()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
