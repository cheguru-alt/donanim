// ========== OYUN: DONANIM SİRKİ ==========

let circusScore = 0;
let circusMissed = 0;
let circusActive = false;
let circusTimeLeft = 60;
let circusTimer = null;
let circusSpawnTimer = null;
let circusTargetPart = null;
let circusPlatformX = 50;

function initCircus() {
    circusScore = 0;
    circusMissed = 0;
    circusActive = false;
    circusTimeLeft = 60;
    circusPlatformX = 50;
    if (circusTimer) clearInterval(circusTimer);
    if (circusSpawnTimer) clearInterval(circusSpawnTimer);
    circusTargetPart = PARTS[Math.floor(Math.random() * PARTS.length)];
    const container = document.getElementById('circusContainer');
    container.innerHTML = `
        <div class="circus-target-card">
            <img src="${circusTargetPart.image}" alt="${circusTargetPart.name}" class="circus-target-img">
            <span>🎪 Sadece <strong>${circusTargetPart.name}</strong> yakala!</span>
        </div>
        <div class="circus-stats">
            <div class="stat-box">⏱️ Süre: <span id="circusTime">60</span>s</div>
            <div class="stat-box">✅ Doğru: <span id="circusCorrect">0</span></div>
            <div class="stat-box">❌ Kaçan: <span id="circusMissed">0</span></div>
        </div>
        <div class="circus-arena" id="circusArena">
            <div class="circus-platform" id="circusPlatform">🎪</div>
            <div class="circus-start-overlay" id="circusOverlay">
                <button class="btn-race-start" onclick="startCircusGame()">🎪 Başlat!</button>
                <p style="margin-top:10px;color:var(--text-secondary);">← → tuşları veya fareyle kontrol et</p>
            </div>
        </div>
        <div class="circus-controls">
            <button class="snake-ctrl-btn" onclick="moveCircusPlatform(-10)">⬅️</button>
            <button class="snake-ctrl-btn" onclick="moveCircusPlatform(10)">➡️</button>
        </div>
    `;
    document.addEventListener('keydown', handleCircusKey);
    document.addEventListener('mousemove', handleCircusMouse);
}

function handleCircusKey(e) {
    if (!circusActive) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') moveCircusPlatform(-5);
    if (e.key === 'ArrowRight' || e.key === 'd') moveCircusPlatform(5);
}

function handleCircusMouse(e) {
    if (!circusActive) return;
    const arena = document.getElementById('circusArena');
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    circusPlatformX = Math.max(5, Math.min(95, relX));
    const platform = document.getElementById('circusPlatform');
    if (platform) platform.style.left = circusPlatformX + '%';
}

function moveCircusPlatform(delta) {
    circusPlatformX = Math.max(5, Math.min(95, circusPlatformX + delta));
    const platform = document.getElementById('circusPlatform');
    if (platform) platform.style.left = circusPlatformX + '%';
}

function startCircusGame() {
    circusActive = true;
    document.getElementById('circusOverlay').style.display = 'none';
    circusTimer = setInterval(() => {
        circusTimeLeft--;
        const el = document.getElementById('circusTime');
        if (el) el.textContent = circusTimeLeft;
        if (circusTimeLeft <= 0) endCircusGame();
    }, 1000);
    // Her 15sn hedefi değiştir
    setInterval(() => {
        if (!circusActive) return;
        circusTargetPart = PARTS[Math.floor(Math.random() * PARTS.length)];
        const card = document.querySelector('.circus-target-card');
        if (card) {
            card.innerHTML = `<img src="${circusTargetPart.image}" alt="${circusTargetPart.name}" class="circus-target-img"><span>🎪 Sadece <strong>${circusTargetPart.name}</strong> yakala!</span>`;
            card.style.animation = 'none'; card.offsetHeight;
            card.style.animation = 'correctPulse 0.6s ease';
        }
    }, 15000);
    circusSpawnTimer = setInterval(spawnCircusItem, 1200);
}

function spawnCircusItem() {
    if (!circusActive) return;
    const arena = document.getElementById('circusArena');
    if (!arena) return;
    let part;
    if (Math.random() < 0.4) part = circusTargetPart;
    else part = PARTS[Math.floor(Math.random() * PARTS.length)];
    const isTarget = part.id === circusTargetPart.id;
    const item = document.createElement('div');
    item.className = 'circus-falling-item';
    item.style.left = (Math.random() * 80 + 10) + '%';
    item.innerHTML = `<img src="${part.image}" alt="${part.name}" draggable="false"><span>${part.name}</span>`;
    arena.appendChild(item);
    const duration = 3500 + Math.random() * 1500;
    const arenaHeight = arena.offsetHeight;
    let startTime = null;
    function animateItem(ts) {
        if (!startTime) startTime = ts;
        const progress = (ts - startTime) / duration;
        if (progress >= 1 || !circusActive) {
            if (item.parentNode && !item.classList.contains('circus-caught')) {
                if (isTarget) {
                    circusMissed++;
                    const el = document.getElementById('circusMissed');
                    if (el) el.textContent = circusMissed;
                }
                item.remove();
            }
            return;
        }
        const topPx = progress * arenaHeight;
        item.style.top = topPx + 'px';
        // Platform ile çarpışma kontrolü
        if (progress > 0.8) {
            const itemLeft = parseFloat(item.style.left);
            const diff = Math.abs(itemLeft - circusPlatformX);
            if (diff < 10) {
                item.classList.add('circus-caught');
                if (isTarget) {
                    circusScore++;
                    item.classList.add('circus-correct');
                    playSound('correct');
                    document.getElementById('circusCorrect').textContent = circusScore;
                } else {
                    circusMissed++;
                    item.classList.add('circus-wrong');
                    playSound('wrong');
                    document.getElementById('circusMissed').textContent = circusMissed;
                }
                setTimeout(() => item.remove(), 300);
                return;
            }
        }
        requestAnimationFrame(animateItem);
    }
    requestAnimationFrame(animateItem);
}

function endCircusGame() {
    circusActive = false;
    if (circusTimer) clearInterval(circusTimer);
    if (circusSpawnTimer) clearInterval(circusSpawnTimer);
    document.removeEventListener('keydown', handleCircusKey);
    document.removeEventListener('mousemove', handleCircusMouse);
    playSound('win'); showConfetti();
    const stars = getStars(circusScore, 15);
    const container = document.getElementById('circusContainer');
    let msg = circusScore >= 15 ? 'Sirk yıldızı! 🎪✨' : circusScore >= 8 ? 'Çok iyi! 👏' : 'İyi deneme! 💪';
    container.innerHTML = `<div class="result-screen"><span class="trophy">🎪</span><h2>Donanım Sirki Bitti!</h2><span class="stars">${stars}</span><p class="score-text">${circusScore} doğru yakaladın!</p><p class="score-text">${circusMissed} kaçırdın</p><p class="score-text">${msg}</p><button class="btn-play-again primary" onclick="initCircus()">🔄 Tekrar Oyna</button><button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button></div>`;
}
