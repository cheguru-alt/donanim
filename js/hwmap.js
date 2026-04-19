// ========== OYUN: DONANIM HARİTASI ==========

let hwmapScore = 0;
let hwmapTotal = 0;
let hwmapPlaced = 0;

const HWMAP_SLOTS = [
    { partId: 'motherboard', label: 'Anakart Yuvası', x: 50, y: 50, w: 60, h: 70 },
    { partId: 'cpu', label: 'İşlemci Yuvası', x: 40, y: 35, w: 15, h: 15 },
    { partId: 'cpu_fan', label: 'Fan Yuvası', x: 40, y: 20, w: 15, h: 15 },
    { partId: 'hard_drive', label: 'Disk Yuvası', x: 80, y: 65, w: 18, h: 20 },
    { partId: 'power_supply', label: 'Güç Yuvası', x: 80, y: 15, w: 20, h: 25 },
    { partId: 'monitor', label: 'Ekran Bağlantısı', x: 15, y: 30, w: 20, h: 25 },
    { partId: 'keyboard', label: 'Klavye Bağlantısı', x: 15, y: 65, w: 20, h: 15 },
    { partId: 'mouse', label: 'Fare Bağlantısı', x: 15, y: 82, w: 15, h: 12 }
];

function initHwMap() {
    hwmapScore = 0;
    hwmapPlaced = 0;
    hwmapTotal = HWMAP_SLOTS.length;
    renderHwMap();
}

function renderHwMap() {
    const container = document.getElementById('hwmapContainer');
    const slots = HWMAP_SLOTS;
    const parts = shuffleArray([...PARTS]);

    container.innerHTML = `
        <div class="hwmap-score">
            <div class="stat-box">⭐ Yerleştirilen: <span id="hwmapPlaced">0</span> / ${hwmapTotal}</div>
        </div>
        <div class="hwmap-layout">
            <div class="hwmap-board" id="hwmapBoard">
                <div class="hwmap-case-outline">
                    <div class="hwmap-case-label">🖥️ Bilgisayar Kasası</div>
                    ${slots.map(slot => `
                        <div class="hwmap-slot" id="hwmapSlot_${slot.partId}"
                            data-part-id="${slot.partId}"
                            ondrop="dropHwMap(event)" ondragover="dragoverHwMap(event)" ondragleave="dragleaveHwMap(event)">
                            <span class="hwmap-slot-label">${slot.label}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="hwmap-parts" id="hwmapParts">
                <h3>📦 Parçalar</h3>
                ${parts.map(p => `
                    <div class="hwmap-part-item" draggable="true" 
                        id="hwmapPart_${p.id}" data-part-id="${p.id}"
                        ondragstart="dragstartHwMap(event)">
                        <img src="${p.image}" alt="${p.name}">
                        <span>${p.name}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function dragstartHwMap(e) {
    e.dataTransfer.setData('text/plain', e.currentTarget.dataset.partId);
    e.currentTarget.style.opacity = '0.5';
    setTimeout(() => { e.currentTarget.style.opacity = '0.5'; }, 0);
}

function dragoverHwMap(e) {
    e.preventDefault();
    e.currentTarget.classList.add('hwmap-slot-hover');
}

function dragleaveHwMap(e) {
    e.currentTarget.classList.remove('hwmap-slot-hover');
}

function dropHwMap(e) {
    e.preventDefault();
    const slot = e.currentTarget;
    slot.classList.remove('hwmap-slot-hover');

    const draggedId = e.dataTransfer.getData('text/plain');
    const slotId = slot.dataset.partId;

    if (slot.classList.contains('hwmap-slot-filled')) return;

    if (draggedId === slotId) {
        // Doğru
        const part = PARTS.find(p => p.id === draggedId);
        slot.classList.add('hwmap-slot-filled', 'hwmap-slot-correct');
        slot.innerHTML = `
            <img src="${part.image}" alt="${part.name}" class="hwmap-placed-img">
            <span class="hwmap-placed-name">${part.name}</span>
        `;
        hwmapScore++;
        hwmapPlaced++;
        document.getElementById('hwmapPlaced').textContent = hwmapPlaced;
        playSound('correct');

        // Parçayı listeden kaldır
        const partEl = document.getElementById('hwmapPart_' + draggedId);
        if (partEl) {
            partEl.classList.add('hwmap-part-placed');
            partEl.draggable = false;
        }

        if (hwmapPlaced >= hwmapTotal) {
            setTimeout(showHwMapResult, 800);
        }
    } else {
        // Yanlış
        slot.classList.add('hwmap-slot-wrong');
        playSound('wrong');
        setTimeout(() => slot.classList.remove('hwmap-slot-wrong'), 600);

        const partEl = document.getElementById('hwmapPart_' + draggedId);
        if (partEl) partEl.style.opacity = '1';
    }
}

function showHwMapResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(hwmapScore, hwmapTotal);
    const container = document.getElementById('hwmapContainer');

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🗺️</span>
            <h2>Donanım Haritası Tamamlandı!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${hwmapScore} / ${hwmapTotal} doğru yerleştirdin!</p>
            <p class="score-text">Harika! Tüm parçaları doğru yere koydun! 🌟</p>
            <button class="btn-play-again primary" onclick="initHwMap()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
