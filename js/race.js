// ========== OYUN 9: DONANIM YARIŞI ==========

let raceScore = 0;
let raceMissed = 0;
let raceTimer = null;
let raceSpawnTimer = null;
let raceTargetTimer = null;
let raceTimeLeft = 90;
let raceActive = false;
let raceItems = [];
let raceTargetPart = null;
let raceTargetIndex = 0;
let raceShuffledParts = [];

function initRace() {
    raceScore = 0;
    raceMissed = 0;
    raceTimeLeft = 90;
    raceActive = false;
    raceItems = [];
    raceTargetIndex = 0;

    // Parçaları karıştır
    raceShuffledParts = shuffleArray([...PARTS]);
    raceTargetPart = raceShuffledParts[0];

    const container = document.getElementById('raceContainer');

    container.innerHTML = `
        <div class="race-info-bar">
            <div class="stat-box">⏱️ Süre: <span id="raceTime">90</span>s</div>
            <div class="stat-box">✅ Puan: <span id="raceScore">0</span></div>
            <div class="stat-box">❌ Kaçan: <span id="raceMissed">0</span></div>
        </div>
        <div class="race-target-card" id="raceTargetCard">
            <span>🎯 Hedef: Sadece</span>
            <strong id="raceTargetName">${raceTargetPart.name}</strong>
            <span>parçasına tıkla!</span>
        </div>
        <div class="race-arena" id="raceArena">
            <div class="race-start-overlay" id="raceStartOverlay">
                <button class="btn-race-start" onclick="startRace()">
                    🏁 Yarışı Başlat!
                </button>
            </div>
        </div>
    `;
}

function startRace() {
    raceActive = true;
    document.getElementById('raceStartOverlay').style.display = 'none';

    // Zamanlayıcı
    raceTimer = setInterval(() => {
        raceTimeLeft--;
        document.getElementById('raceTime').textContent = raceTimeLeft;

        if (raceTimeLeft <= 10) {
            document.getElementById('raceTime').style.color = 'var(--accent-red)';
        }

        if (raceTimeLeft <= 0) {
            endRace();
        }
    }, 1000);

    // Her 15 saniyede hedef parçayı değiştir
    raceTargetTimer = setInterval(() => {
        changeRaceTarget();
    }, 15000);

    // Parçaları spawn et
    spawnRaceItem();
    raceSpawnTimer = setInterval(spawnRaceItem, 1500);
}

function changeRaceTarget() {
    if (!raceActive) return;

    raceTargetIndex++;
    if (raceTargetIndex >= raceShuffledParts.length) {
        raceTargetIndex = 0;
        raceShuffledParts = shuffleArray([...PARTS]);
    }

    raceTargetPart = raceShuffledParts[raceTargetIndex];

    // Hedef kartını güncelle ve animasyon ver
    const targetName = document.getElementById('raceTargetName');
    const targetCard = document.getElementById('raceTargetCard');

    if (targetName && targetCard) {
        targetCard.style.animation = 'none';
        targetCard.offsetHeight; // reflow
        targetCard.style.animation = 'correctPulse 0.8s ease';
        targetName.textContent = raceTargetPart.name;
    }

    playSound('click');
}

function spawnRaceItem() {
    if (!raceActive) return;

    const arena = document.getElementById('raceArena');
    if (!arena) return;

    // Rastgele bir parça seç (hedef parça daha sık gelsin)
    let part;
    if (Math.random() < 0.4) {
        part = raceTargetPart;
    } else {
        part = PARTS[Math.floor(Math.random() * PARTS.length)];
    }

    const item = document.createElement('div');
    item.className = 'race-item';
    item.dataset.partId = part.id;

    // Rastgele başlangıç pozisyonu
    const startLeft = Math.random() * 80 + 5;
    item.style.left = startLeft + '%';
    item.style.top = '-80px';

    item.innerHTML = `
        <img src="${part.image}" alt="${part.name}">
        <span>${part.name}</span>
    `;

    item.onclick = function () {
        if (!raceActive) return;
        clickRaceItem(this, part.id);
    };

    arena.appendChild(item);

    // Düşme animasyonu
    const duration = 3000 + Math.random() * 2000;
    const arenaHeight = arena.offsetHeight;

    let startTime = null;
    function animateItem(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = elapsed / duration;

        if (progress >= 1 || !raceActive) {
            if (item.parentNode && !item.classList.contains('race-item-clicked')) {
                // Hedef parçayı kaçırdıysan
                if (part.id === raceTargetPart.id) {
                    raceMissed++;
                    const missedEl = document.getElementById('raceMissed');
                    if (missedEl) missedEl.textContent = raceMissed;
                }
                item.remove();
            }
            return;
        }

        item.style.top = (progress * (arenaHeight + 80) - 80) + 'px';
        requestAnimationFrame(animateItem);
    }

    requestAnimationFrame(animateItem);

    raceItems.push(item);
}

function clickRaceItem(el, partId) {
    if (el.classList.contains('race-item-clicked')) return;
    el.classList.add('race-item-clicked');

    if (partId === raceTargetPart.id) {
        // DOĞRU parçaya tıkladı
        raceScore++;
        document.getElementById('raceScore').textContent = raceScore;
        el.classList.add('race-item-correct');
        playSound('correct');
    } else {
        // YANLIŞ parçaya tıkladı
        raceScore = Math.max(0, raceScore - 1);
        document.getElementById('raceScore').textContent = raceScore;
        el.classList.add('race-item-wrong');
        playSound('wrong');
    }

    setTimeout(() => el.remove(), 300);
}

function endRace() {
    raceActive = false;
    clearInterval(raceTimer);
    clearInterval(raceSpawnTimer);
    clearInterval(raceTargetTimer);

    // Kalan itemleri temizle
    document.querySelectorAll('.race-item').forEach(item => item.remove());

    playSound('win');
    showConfetti();

    const stars = getStars(raceScore, 15);
    const container = document.getElementById('raceContainer');

    let message = '';
    if (raceScore >= 15) message = 'Süper hızlısın! Reflekslerin harika! ⚡';
    else if (raceScore >= 10) message = 'Çok iyi! Parçaları iyi tanıyorsun! 👏';
    else if (raceScore >= 5) message = 'İyi iş çıkardın! Biraz daha pratik yap! 💪';
    else message = 'İyi deneme! Tekrar dene, daha iyi olacaksın! 🌟';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Yarış Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${raceScore} puan topladın!</p>
            <p class="score-text">${raceMissed} hedef parçayı kaçırdın</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initRace()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
