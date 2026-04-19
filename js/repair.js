// ========== OYUN 4: BİLGİSAYAR TAMİRCİSİ ==========

let repairLevel = 0;
let repairScore = 0;
let repairScenarios = [];

function initRepair() {
    repairLevel = 0;
    repairScore = 0;

    // Her parça için bir tamir senaryosu oluştur
    repairScenarios = shuffleArray(PARTS.map(part => ({
        correctPart: part,
        clue: part.repairClue,
        options: shuffleArray([...PARTS])
    })));

    renderRepairLevel();
}

function renderRepairLevel() {
    const container = document.getElementById('repairContainer');

    if (repairLevel >= repairScenarios.length) {
        showRepairResult();
        return;
    }

    const scenario = repairScenarios[repairLevel];

    container.innerHTML = `
        <div class="repair-scenario">
            <span class="computer-icon">🖥️💥</span>
            <div class="level-badge">Seviye ${repairLevel + 1} / ${repairScenarios.length}</div>
            <div class="problem-text">Bilgisayar Bozuldu!</div>
            <div class="clue-text">🔍 İpucu: ${scenario.clue}</div>
        </div>
        <div class="repair-options">
            ${scenario.options.map(part => `
                <div class="repair-option" onclick="selectRepairPart(this, '${part.id}', '${scenario.correctPart.id}')">
                    <img src="${part.image}" alt="${part.name}">
                    <span>${part.name}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function selectRepairPart(el, selectedId, correctId) {
    // Tüm seçenekleri devre dışı bırak
    document.querySelectorAll('.repair-option').forEach(opt => {
        opt.style.pointerEvents = 'none';
    });

    if (selectedId === correctId) {
        el.classList.add('correct');
        repairScore++;
        playSound('correct');

        // Tamir animasyonu
        const icon = document.querySelector('.computer-icon');
        if (icon) {
            icon.textContent = '🖥️✅';
            icon.style.animation = 'none';
        }

        const problemText = document.querySelector('.problem-text');
        if (problemText) {
            problemText.textContent = 'Tamir Edildi!';
            problemText.style.color = 'var(--accent-green)';
        }
    } else {
        el.classList.add('wrong');
        playSound('wrong');

        // Doğru cevabı göster
        setTimeout(() => {
            document.querySelectorAll('.repair-option').forEach(opt => {
                const img = opt.querySelector('img');
                if (img && img.alt === PARTS.find(p => p.id === correctId).name) {
                    opt.classList.add('correct');
                }
            });
        }, 400);
    }

    repairLevel++;
    setTimeout(() => renderRepairLevel(), 1800);
}

function showRepairResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(repairScore, repairScenarios.length);
    const container = document.getElementById('repairContainer');

    let badge = '';
    if (repairScore === repairScenarios.length) {
        badge = '<div class="badge">🏅 Usta Tamirci</div>';
    } else if (repairScore >= 3) {
        badge = '<div class="badge">🔧 Çırak Tamirci</div>';
    } else {
        badge = '<div class="badge">📚 Stajyer Tamirci</div>';
    }

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Tamir Tamamlandı!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${repairScore} / ${repairScenarios.length} bilgisayarı doğru tamir ettin</p>
            ${badge}
            <div class="mt-20">
                <button class="btn-play-again primary" onclick="initRepair()">🔄 Tekrar Oyna</button>
                <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
            </div>
        </div>
    `;
}
