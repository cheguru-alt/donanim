// ========== OYUN: NUMARALI BOYAMA ==========

let coloringCurrentPart = 0;
let coloringScore = 0;
let coloringParts = [];
let coloringSelectedColor = null;
let coloringPaintedCount = 0;
const COLORING_GRID_SIZE = 3; // 3x3 = 9 bölge
const COLORING_TOTAL_CELLS = 9;

const COLORING_COLORS = [
    { id: 1, name: 'Kırmızı', color: '#EF5350', light: 'rgba(239,83,80,0.35)' },
    { id: 2, name: 'Mavi', color: '#42A5F5', light: 'rgba(66,165,245,0.35)' },
    { id: 3, name: 'Yeşil', color: '#66BB6A', light: 'rgba(102,187,106,0.35)' },
    { id: 4, name: 'Sarı', color: '#FDD835', light: 'rgba(253,216,53,0.35)' }
];

function initColoring() {
    coloringCurrentPart = 0;
    coloringScore = 0;
    coloringParts = shuffleArray([...PARTS]);
    renderColoringRound();
}

function renderColoringRound() {
    const container = document.getElementById('coloringContainer');

    if (coloringCurrentPart >= coloringParts.length) {
        showColoringResult();
        return;
    }

    coloringSelectedColor = null;
    coloringPaintedCount = 0;
    const part = coloringParts[coloringCurrentPart];

    // Her hücreye rastgele renk numarası ata (1-4)
    const cellColors = [];
    for (let i = 0; i < COLORING_TOTAL_CELLS; i++) {
        cellColors.push(Math.floor(Math.random() * 4) + 1);
    }

    container.innerHTML = `
        <div class="quiz-progress">
            ${coloringParts.map((_, i) => {
        let cls = 'dot';
        if (i === coloringCurrentPart) cls += ' active';
        else if (i < coloringCurrentPart) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="coloring-card">
            <div class="question-number">Parça ${coloringCurrentPart + 1} / ${coloringParts.length}</div>
            <p>🎨 Önce aşağıdan bir renk seç, sonra aynı numaralı bölgeye tıkla!</p>
        </div>

        <div class="coloring-palette" id="coloringPalette">
            ${COLORING_COLORS.map(c => `
                <button class="palette-btn" data-color-id="${c.id}"
                        style="background: ${c.color}"
                        onclick="selectColoringColor(this, ${c.id})">
                    <span class="palette-num">${c.id}</span>
                    <span class="palette-name">${c.name}</span>
                </button>
            `).join('')}
        </div>

        <div class="coloring-selected-info" id="coloringSelectedInfo">
            👆 Yukarıdan bir renk seç!
        </div>

        <div class="coloring-canvas-wrapper">
            <div class="coloring-canvas-nb">
                <img src="${part.image}" alt="" class="coloring-hidden-img-nb">
                <div class="coloring-grid-nb" id="coloringGrid">
                    ${cellColors.map((colorId, i) => `
                        <div class="coloring-cell" id="colorCell${i}"
                             data-color-id="${colorId}" data-painted="false"
                             onclick="paintCell(this)">
                            <span class="cell-number">${colorId}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <div class="coloring-complete-msg" id="coloringCompleteMsg" style="display:none;">
            <div class="coloring-reveal-card">
                <h3>🎉 Tebrikler! Bu parça:</h3>
                <img src="${part.image}" alt="${part.name}" class="coloring-reveal-img">
                <strong>${part.name}</strong>
                <p>${part.description}</p>
                <button class="btn-play-again primary" onclick="nextColoringPart()">
                    ▶️ Sonraki Parça
                </button>
            </div>
        </div>
    `;
}

function selectColoringColor(btn, colorId) {
    // Önceki seçimi kaldır
    document.querySelectorAll('.palette-btn').forEach(b => b.classList.remove('palette-selected'));
    btn.classList.add('palette-selected');
    coloringSelectedColor = colorId;

    const colorInfo = COLORING_COLORS.find(c => c.id === colorId);
    document.getElementById('coloringSelectedInfo').innerHTML =
        `🖌️ Seçilen: <strong style="color:${colorInfo.color}">${colorInfo.name} (${colorId})</strong> — Şimdi <strong>${colorId}</strong> numaralı bölgelere tıkla!`;
}

function paintCell(cell) {
    if (cell.dataset.painted === 'true') return;

    if (coloringSelectedColor === null) {
        cell.style.animation = 'shake 0.4s ease';
        setTimeout(() => cell.style.animation = '', 400);
        return;
    }

    const cellColorId = parseInt(cell.dataset.colorId);

    if (coloringSelectedColor === cellColorId) {
        // DOĞRU! Bölgeyi boya
        cell.dataset.painted = 'true';
        const colorData = COLORING_COLORS.find(c => c.id === cellColorId);
        cell.style.background = colorData.light;
        cell.querySelector('.cell-number').style.opacity = '0';
        cell.classList.add('cell-painted');
        playSound('correct');

        coloringPaintedCount++;

        if (coloringPaintedCount === COLORING_TOTAL_CELLS) {
            // Tüm bölgeler boyandı!
            coloringScore++;
            setTimeout(() => {
                // Grid'i tamamen şeffaf yap
                document.querySelectorAll('.coloring-cell').forEach(c => {
                    c.style.background = 'transparent';
                    c.style.border = 'none';
                });
                // Tamamlandı mesajını göster
                document.getElementById('coloringCompleteMsg').style.display = 'block';
                playSound('win');
                showConfetti();
            }, 500);
        }
    } else {
        // YANLIŞ renk!
        cell.style.animation = 'shake 0.4s ease';
        cell.classList.add('cell-wrong');
        playSound('wrong');
        setTimeout(() => {
            cell.style.animation = '';
            cell.classList.remove('cell-wrong');
        }, 500);
    }
}

function nextColoringPart() {
    coloringCurrentPart++;
    renderColoringRound();
    window.scrollTo(0, 0);
}

function showColoringResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(coloringScore, coloringParts.length);
    const container = document.getElementById('coloringContainer');

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Numaralı Boyama Tamamlandı!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${coloringScore} / ${coloringParts.length} parçayı boyadın!</p>
            <button class="btn-play-again primary" onclick="initColoring()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
