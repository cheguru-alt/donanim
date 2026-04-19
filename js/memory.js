// ========== OYUN 2: HAFIZA KARTLARI (EŞLEŞTİRME) ==========

let memoryFlippedCards = [];
let memoryMatchCount = 0;
let memoryMoveCount = 0;
let memoryLocked = false;
let memorySelectedParts = [];

function initMemory() {
    memoryFlippedCards = [];
    memoryMatchCount = 0;
    memoryMoveCount = 0;
    memoryLocked = false;

    document.getElementById('memoryMoves').textContent = '0';
    document.getElementById('memoryMatches').textContent = '0';

    // Rastgele 4 parça seç (8 kart = daha kolay)
    memorySelectedParts = shuffleArray([...PARTS]).slice(0, 4);

    const cards = [];
    memorySelectedParts.forEach(part => {
        cards.push({
            id: part.id + '-1',
            matchId: part.id,
            image: part.image,
            name: part.name
        });
        cards.push({
            id: part.id + '-2',
            matchId: part.id,
            image: part.image,
            name: part.name
        });
    });

    const shuffled = shuffleArray(cards);
    const grid = document.getElementById('memoryGrid');

    grid.innerHTML = shuffled.map(card => `
        <div class="memory-card" id="mem-${card.id}" data-match="${card.matchId}" onclick="flipCard(this)">
            <div class="memory-card-inner">
                <div class="memory-card-front">❓</div>
                <div class="memory-card-back">
                    <img src="${card.image}" alt="${card.name}">
                    <span>${card.name}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function flipCard(card) {
    if (memoryLocked) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (memoryFlippedCards.length >= 2) return;

    card.classList.add('flipped');
    playSound('flip');
    memoryFlippedCards.push(card);

    if (memoryFlippedCards.length === 2) {
        memoryMoveCount++;
        document.getElementById('memoryMoves').textContent = memoryMoveCount;
        checkMemoryMatch();
    }
}

function checkMemoryMatch() {
    memoryLocked = true;
    const [card1, card2] = memoryFlippedCards;

    const match1 = card1.dataset.match;
    const match2 = card2.dataset.match;

    // Eşleşme: aynı parçanın iki kartı (aynı resim) ve farklı kart olması
    if (match1 === match2 && card1 !== card2) {
        // EŞLEŞME!
        setTimeout(() => {
            card1.classList.add('matched');
            card2.classList.add('matched');
            playSound('correct');
            memoryMatchCount++;
            document.getElementById('memoryMatches').textContent = memoryMatchCount;
            memoryFlippedCards = [];
            memoryLocked = false;

            if (memoryMatchCount === memorySelectedParts.length) {
                setTimeout(() => showMemoryResult(), 600);
            }
        }, 400);
    } else {
        // EŞLEŞMEDİ
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            playSound('wrong');
            memoryFlippedCards = [];
            memoryLocked = false;
        }, 1000);
    }
}

function showMemoryResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(Math.max(0, 20 - memoryMoveCount), 20);
    const grid = document.getElementById('memoryGrid');
    grid.innerHTML = `
        <div class="result-screen" style="grid-column: 1 / -1;">
            <span class="trophy">🏆</span>
            <h2>Harika!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">Tüm kartları ${memoryMoveCount} hamlede eşleştirdin!</p>
            <button class="btn-play-again primary" onclick="initMemory()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
