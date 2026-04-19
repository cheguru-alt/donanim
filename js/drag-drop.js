// ========== OYUN 1: BİLGİSAYARI TOPLA (SÜRÜKLE-BIRAK) ==========

let dragPlacedCount = 0;
let dragTouchData = null;

function initDragDrop() {
    dragPlacedCount = 0;
    const area = document.getElementById('dragGameArea');
    document.getElementById('dragScore').textContent = `⭐ Yerleştirilen: 0 / ${PARTS.length}`;

    const shuffledParts = shuffleArray(PARTS);

    area.innerHTML = `
        <div class="computer-case" id="computerCase">
            <h3>💻 Bilgisayar Kasası</h3>
            ${PARTS.map(part => `
                <div class="drop-slot" id="slot-${part.id}" data-part="${part.id}"
                     ondragover="handleDragOver(event)"
                     ondragleave="handleDragLeave(event)"
                     ondrop="handleDrop(event)">
                    📍 ${part.name} buraya gelecek
                </div>
            `).join('')}
        </div>
        <div class="parts-container">
            <h3>🔩 Parçalar</h3>
            ${shuffledParts.map(part => `
                <div class="drag-part" id="part-${part.id}" draggable="true"
                     data-part="${part.id}"
                     ondragstart="handleDragStart(event)"
                     ontouchstart="handleTouchStart(event)"
                     ontouchmove="handleTouchMove(event)"
                     ontouchend="handleTouchEnd(event)">
                    <img src="${part.image}" alt="${part.name}">
                    <span>${part.name}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.currentTarget.dataset.part);
    e.dataTransfer.effectAllowed = 'move';
    e.currentTarget.style.opacity = '0.5';
    playSound('click');
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    const slot = e.currentTarget;
    slot.classList.remove('drag-over');

    const draggedPartId = e.dataTransfer.getData('text/plain');
    const slotPartId = slot.dataset.part;

    // Sürüklenen parçanın opacity'sini geri yükle
    const draggedEl = document.getElementById('part-' + draggedPartId);
    if (draggedEl) draggedEl.style.opacity = '1';

    if (slot.classList.contains('filled')) return;

    if (draggedPartId === slotPartId) {
        // DOĞRU
        const part = PARTS.find(p => p.id === draggedPartId);
        slot.classList.add('correct', 'filled');
        slot.innerHTML = `<img src="${part.image}" alt="${part.name}"> <span style="font-weight:700;">${part.name} ✅</span>`;
        draggedEl.classList.add('placed');
        dragPlacedCount++;
        document.getElementById('dragScore').textContent = `⭐ Yerleştirilen: ${dragPlacedCount} / ${PARTS.length}`;
        playSound('correct');

        if (dragPlacedCount === PARTS.length) {
            setTimeout(() => showDragResult(), 600);
        }
    } else {
        // YANLIŞ
        slot.classList.add('wrong');
        playSound('wrong');
        setTimeout(() => slot.classList.remove('wrong'), 600);
    }
}

// Touch desteği (mobil cihazlar için)
function handleTouchStart(e) {
    const touch = e.touches[0];
    const el = e.currentTarget;
    dragTouchData = {
        partId: el.dataset.part,
        element: el,
        startX: touch.clientX,
        startY: touch.clientY
    };
    el.style.opacity = '0.5';
    playSound('click');
}

function handleTouchMove(e) {
    e.preventDefault();
}

function handleTouchEnd(e) {
    if (!dragTouchData) return;

    const touch = e.changedTouches[0];
    const dropTarget = document.elementFromPoint(touch.clientX, touch.clientY);
    dragTouchData.element.style.opacity = '1';

    // En yakın drop-slot'u bul
    let slot = dropTarget;
    while (slot && !slot.classList.contains('drop-slot')) {
        slot = slot.parentElement;
    }

    if (slot && slot.classList.contains('drop-slot') && !slot.classList.contains('filled')) {
        const slotPartId = slot.dataset.part;
        const draggedPartId = dragTouchData.partId;

        if (draggedPartId === slotPartId) {
            const part = PARTS.find(p => p.id === draggedPartId);
            slot.classList.add('correct', 'filled');
            slot.innerHTML = `<img src="${part.image}" alt="${part.name}"> <span style="font-weight:700;">${part.name} ✅</span>`;
            dragTouchData.element.classList.add('placed');
            dragPlacedCount++;
            document.getElementById('dragScore').textContent = `⭐ Yerleştirilen: ${dragPlacedCount} / ${PARTS.length}`;
            playSound('correct');

            if (dragPlacedCount === PARTS.length) {
                setTimeout(() => showDragResult(), 600);
            }
        } else {
            slot.classList.add('wrong');
            playSound('wrong');
            setTimeout(() => slot.classList.remove('wrong'), 600);
        }
    }

    dragTouchData = null;
}

function showDragResult() {
    playSound('win');
    showConfetti();

    const area = document.getElementById('dragGameArea');
    area.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Tebrikler!</h2>
            <span class="stars">⭐⭐⭐</span>
            <p class="score-text">Tüm parçaları doğru yerlerine yerleştirdin!</p>
            <p class="score-text">Bilgisayarı başarıyla topladın! 🎉</p>
            <button class="btn-play-again primary" onclick="initDragDrop()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
