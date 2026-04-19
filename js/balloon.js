// ========== OYUN: BALON PATLATMA ==========

let balloonScore = 0;
let balloonMissed = 0;
let balloonTotal = 0;
let balloonTarget = '';
let balloonTargetLabel = '';
let balloonInterval = null;
let balloonGameActive = false;
let balloonTimeLeft = 60;
let balloonTimerInterval = null;

const BALLOON_CHALLENGES = [
    { label: 'İç Donanım', filter: (p) => ['motherboard', 'cpu', 'cpu_fan', 'hard_drive', 'power_supply'].includes(p.id) },
    { label: 'Dış Donanım', filter: (p) => ['monitor', 'keyboard', 'mouse'].includes(p.id) },
    { label: 'Soğutma Parçası', filter: (p) => ['cpu_fan'].includes(p.id) },
    { label: 'Veri Depolayan', filter: (p) => ['hard_drive'].includes(p.id) },
    { label: 'Elektrik Veren', filter: (p) => ['power_supply'].includes(p.id) },
    { label: 'Giriş Cihazı', filter: (p) => ['keyboard', 'mouse'].includes(p.id) }
];

function initBalloon() {
    balloonScore = 0;
    balloonMissed = 0;
    balloonTotal = 0;
    balloonGameActive = false;
    balloonTimeLeft = 60;

    if (balloonInterval) clearInterval(balloonInterval);
    if (balloonTimerInterval) clearInterval(balloonTimerInterval);

    // Rastgele hedef seç
    const challenge = BALLOON_CHALLENGES[Math.floor(Math.random() * BALLOON_CHALLENGES.length)];
    balloonTarget = challenge.filter;
    balloonTargetLabel = challenge.label;

    renderBalloonStart();
}

function renderBalloonStart() {
    const container = document.getElementById('balloonContainer');
    container.innerHTML = `
        <div class="balloon-target-card">
            🎯 Hedef: <strong>"${balloonTargetLabel}"</strong> olan balonları patlat!
        </div>
        <div class="balloon-info-bar">
            <div class="stat-box">⏱️ Süre: <span id="balloonTimer">60</span>s</div>
            <div class="stat-box">✅ Doğru: <span id="balloonCorrect">0</span></div>
            <div class="stat-box">❌ Yanlış: <span id="balloonWrong">0</span></div>
        </div>
        <div class="balloon-arena" id="balloonArena">
            <div class="balloon-start-overlay" id="balloonOverlay">
                <button class="btn-race-start" onclick="startBalloonGame()">
                    🎈 Oyunu Başlat!
                </button>
            </div>
        </div>
    `;
}

function startBalloonGame() {
    balloonGameActive = true;
    document.getElementById('balloonOverlay').style.display = 'none';

    // Balonları oluştur
    balloonInterval = setInterval(spawnBalloon, 1000);

    // Zamanlayıcı
    balloonTimerInterval = setInterval(() => {
        balloonTimeLeft--;
        const timerEl = document.getElementById('balloonTimer');
        if (timerEl) timerEl.textContent = balloonTimeLeft;

        if (balloonTimeLeft <= 0) {
            endBalloonGame();
        }
    }, 1000);
}

function spawnBalloon() {
    if (!balloonGameActive) return;

    const arena = document.getElementById('balloonArena');
    if (!arena) return;

    const part = PARTS[Math.floor(Math.random() * PARTS.length)];
    const isTarget = balloonTarget(part);

    const colors = ['#FF6B6B', '#4FC3F7', '#66BB6A', '#FFA726', '#BA68C8', '#FFEE58', '#FF7043', '#26C6DA', '#EC407A'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    const balloon = document.createElement('div');
    balloon.className = 'balloon-item';
    balloon.style.left = (Math.random() * 80 + 5) + '%';
    balloon.style.setProperty('--balloon-color', color);
    balloon.dataset.isTarget = isTarget;
    balloon.dataset.partId = part.id;

    balloon.innerHTML = `
        <div class="balloon-body" style="background: radial-gradient(circle at 30% 30%, ${color}cc, ${color}88);">
            <img class="balloon-img" src="${part.image}" alt="${part.name}" draggable="false">
        </div>
        <div class="balloon-string"></div>
    `;

    balloon.onclick = () => popBalloon(balloon, isTarget);
    arena.appendChild(balloon);

    balloonTotal++;

    // Balon yukarı çıksın ve sonra kaybolsun
    setTimeout(() => {
        if (balloon.parentElement && !balloon.classList.contains('balloon-popped')) {
            balloon.remove();
        }
    }, 7000);
}

function popBalloon(balloon, isTarget) {
    if (balloon.classList.contains('balloon-popped')) return;
    balloon.classList.add('balloon-popped');

    if (isTarget) {
        balloonScore++;
        balloon.classList.add('balloon-correct-pop');
        playSound('correct');
        const correctEl = document.getElementById('balloonCorrect');
        if (correctEl) correctEl.textContent = balloonScore;

        // Patlama efekti
        createBalloonParticles(balloon);
    } else {
        balloonMissed++;
        balloon.classList.add('balloon-wrong-pop');
        playSound('wrong');
        const wrongEl = document.getElementById('balloonWrong');
        if (wrongEl) wrongEl.textContent = balloonMissed;
    }

    setTimeout(() => balloon.remove(), 300);
}

function createBalloonParticles(balloon) {
    const rect = balloon.getBoundingClientRect();
    const arena = document.getElementById('balloonArena');
    const arenaRect = arena.getBoundingClientRect();

    for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        particle.className = 'balloon-particle';
        particle.style.left = (rect.left - arenaRect.left + rect.width / 2) + 'px';
        particle.style.top = (rect.top - arenaRect.top + rect.height / 2) + 'px';
        particle.style.setProperty('--dx', (Math.random() - 0.5) * 100 + 'px');
        particle.style.setProperty('--dy', (Math.random() - 0.5) * 100 + 'px');
        particle.style.background = balloon.style.getPropertyValue('--balloon-color') || '#FF6B6B';
        arena.appendChild(particle);
        setTimeout(() => particle.remove(), 600);
    }
}

function endBalloonGame() {
    balloonGameActive = false;
    if (balloonInterval) clearInterval(balloonInterval);
    if (balloonTimerInterval) clearInterval(balloonTimerInterval);

    // Arena'daki balonları temizle
    const arena = document.getElementById('balloonArena');
    if (arena) {
        arena.querySelectorAll('.balloon-item').forEach(b => b.remove());
    }

    showBalloonResult();
}

function showBalloonResult() {
    playSound('win');
    showConfetti();

    const total = balloonScore + balloonMissed;
    const stars = total > 0 ? getStars(balloonScore, Math.max(total, 1)) : '⭐';
    const container = document.getElementById('balloonContainer');

    let message = '';
    if (balloonMissed === 0 && balloonScore > 0) message = 'Mükemmel! Hiç hata yapmadın! 🌟';
    else if (balloonScore > balloonMissed) message = 'Çok iyi! Hedefi biliyorsun! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🎈</span>
            <h2>Balon Patlatma Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">✅ ${balloonScore} doğru | ❌ ${balloonMissed} yanlış</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initBalloon()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
