// ========== OYUN 7: DOĞRU SIRAYA DİZ ==========

let seqSelected = [];
let seqCompleted = false;

// Doğru montaj sırası
const CORRECT_ORDER = ['motherboard', 'cpu', 'cpu_fan', 'hard_drive', 'power_supply', 'monitor', 'keyboard', 'mouse'];
const ORDER_EXPLANATIONS = {
    motherboard: '1️⃣ Önce anakart kasaya takılır - tüm parçalar bunun üzerine bağlanır.',
    cpu: '2️⃣ İşlemci anakartın üzerindeki sokete yerleştirilir.',
    cpu_fan: '3️⃣ İşlemci fanı, işlemcinin üstüne takılır ve soğutmayı sağlar.',
    hard_drive: '4️⃣ Sabit disk kasaya monte edilir ve anakarta bağlanır.',
    power_supply: '5️⃣ Güç kaynağı takılır ve tüm parçalara elektrik verir.',
    monitor: '6️⃣ Ekran (monitör) bilgisayara kablo ile bağlanır.',
    keyboard: '7️⃣ Klavye USB veya kablosuz olarak bağlanır.',
    mouse: '8️⃣ Fare en son bağlanır ve bilgisayar kullanıma hazır!'
};

function initSequence() {
    seqSelected = [];
    seqCompleted = false;

    const container = document.getElementById('sequenceContainer');
    const shuffledParts = shuffleArray([...PARTS]);

    container.innerHTML = `
        <div class="seq-instruction-card">
            <div class="seq-icon">🔧➡️🖥️</div>
            <p class="seq-instruction-text">Bilgisayarı kurmak için parçaları <strong>doğru sırayla</strong> seç!</p>
            <p class="seq-sub-text">İpucu: Önce hangi parça takılır? Sırayla tıkla!</p>
        </div>
        <div class="seq-timeline" id="seqTimeline">
            ${CORRECT_ORDER.map((_, i) => `
                <div class="seq-timeline-slot" id="seqSlot${i}">
                    <div class="seq-slot-number">${i + 1}</div>
                    <div class="seq-slot-content">?</div>
                </div>
            `).join('')}
        </div>
        <div class="seq-parts-grid" id="seqPartsGrid">
            ${shuffledParts.map(part => `
                <div class="seq-part-card" id="seqPart-${part.id}" onclick="selectSequencePart('${part.id}')">
                    <img src="${part.image}" alt="${part.name}">
                    <span>${part.name}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function selectSequencePart(partId) {
    if (seqCompleted) return;

    const currentIndex = seqSelected.length;
    const correctPartId = CORRECT_ORDER[currentIndex];
    const part = PARTS.find(p => p.id === partId);
    const partCard = document.getElementById('seqPart-' + partId);
    const slot = document.getElementById('seqSlot' + currentIndex);

    if (partId === correctPartId) {
        // DOĞRU
        seqSelected.push(partId);
        partCard.classList.add('seq-part-used');
        partCard.style.pointerEvents = 'none';

        slot.classList.add('seq-slot-filled');
        slot.innerHTML = `
            <div class="seq-slot-number">${currentIndex + 1}</div>
            <div class="seq-slot-content seq-slot-correct">
                <img src="${part.image}" alt="${part.name}">
                <span>${part.name} ✅</span>
            </div>
        `;
        playSound('correct');

        if (seqSelected.length === CORRECT_ORDER.length) {
            seqCompleted = true;
            setTimeout(() => showSequenceResult(), 800);
        }
    } else {
        // YANLIŞ
        partCard.classList.add('seq-part-wrong');
        playSound('wrong');
        setTimeout(() => partCard.classList.remove('seq-part-wrong'), 600);

        // İpucu göster
        const slot = document.getElementById('seqSlot' + currentIndex);
        const correctPart = PARTS.find(p => p.id === correctPartId);
        slot.querySelector('.seq-slot-content').textContent = `💡 ${correctPart.name} olmalıydı...`;
        slot.querySelector('.seq-slot-content').style.color = 'var(--accent-yellow)';
        setTimeout(() => {
            slot.querySelector('.seq-slot-content').textContent = '?';
            slot.querySelector('.seq-slot-content').style.color = '';
        }, 1500);
    }
}

function showSequenceResult() {
    playSound('win');
    showConfetti();

    const container = document.getElementById('sequenceContainer');

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Sıralama Tamam!</h2>
            <span class="stars">⭐⭐⭐</span>
            <p class="score-text">Tüm parçaları doğru sırayla yerleştirdin! 🎉</p>
            <div class="seq-explanation-list">
                ${CORRECT_ORDER.map(id => `
                    <div class="seq-explanation-item">
                        <img src="${PARTS.find(p => p.id === id).image}" alt="">
                        <span>${ORDER_EXPLANATIONS[id]}</span>
                    </div>
                `).join('')}
            </div>
            <div class="mt-20">
                <button class="btn-play-again primary" onclick="initSequence()">🔄 Tekrar Oyna</button>
                <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
            </div>
        </div>
    `;
}
