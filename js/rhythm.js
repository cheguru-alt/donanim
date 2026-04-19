// ========== OYUN: RİTİM DONANIM ==========

let rhythmScore = 0;
let rhythmMissed = 0;
let rhythmActive = false;
let rhythmTimeLeft = 60;
let rhythmTimer = null;
let rhythmSpawnTimer = null;
let rhythmTargetPart = null;
let rhythmLaneCount = 4;

function initRhythm() {
    rhythmScore = 0;
    rhythmMissed = 0;
    rhythmActive = false;
    rhythmTimeLeft = 60;

    if (rhythmTimer) clearInterval(rhythmTimer);
    if (rhythmSpawnTimer) clearInterval(rhythmSpawnTimer);

    // Rastgele hedef parça
    rhythmTargetPart = PARTS[Math.floor(Math.random() * PARTS.length)];

    const container = document.getElementById('rhythmContainer');
    container.innerHTML = `
        <div class="rhythm-target-card">
            <img src="${rhythmTargetPart.image}" alt="${rhythmTargetPart.name}" class="rhythm-target-img">
            <div>🎵 Hedef: <strong>${rhythmTargetPart.name}</strong> — Çizgiye gelince tıkla!</div>
        </div>
        <div class="rhythm-stats">
            <div class="stat-box">⏱️ Süre: <span id="rhythmTime">60</span>s</div>
            <div class="stat-box">✅ Doğru: <span id="rhythmCorrect">0</span></div>
            <div class="stat-box">❌ Kaçan: <span id="rhythmMissed">0</span></div>
        </div>
        <div class="rhythm-arena" id="rhythmArena">
            <div class="rhythm-lanes">
                ${Array.from({length: rhythmLaneCount}, (_, i) => `
                    <div class="rhythm-lane" id="rhythmLane${i}"></div>
                `).join('')}
            </div>
            <div class="rhythm-hit-line"></div>
            <div class="rhythm-start-overlay" id="rhythmOverlay">
                <button class="btn-race-start" onclick="startRhythmGame()">🎵 Başlat!</button>
            </div>
        </div>
    `;
}

function startRhythmGame() {
    rhythmActive = true;
    document.getElementById('rhythmOverlay').style.display = 'none';

    rhythmTimer = setInterval(() => {
        rhythmTimeLeft--;
        const el = document.getElementById('rhythmTime');
        if (el) el.textContent = rhythmTimeLeft;
        if (rhythmTimeLeft <= 0) endRhythmGame();
    }, 1000);

    // Her 15 saniyede hedefi değiştir
    setInterval(() => {
        if (!rhythmActive) return;
        rhythmTargetPart = PARTS[Math.floor(Math.random() * PARTS.length)];
        const card = document.querySelector('.rhythm-target-card');
        if (card) {
            card.innerHTML = `
                <img src="${rhythmTargetPart.image}" alt="${rhythmTargetPart.name}" class="rhythm-target-img">
                <div>🎵 Hedef: <strong>${rhythmTargetPart.name}</strong> — Çizgiye gelince tıkla!</div>
            `;
            card.style.animation = 'none';
            card.offsetHeight;
            card.style.animation = 'correctPulse 0.6s ease';
        }
    }, 15000);

    rhythmSpawnTimer = setInterval(spawnRhythmNote, 1200);
}

function spawnRhythmNote() {
    if (!rhythmActive) return;

    const lane = Math.floor(Math.random() * rhythmLaneCount);
    const laneEl = document.getElementById('rhythmLane' + lane);
    if (!laneEl) return;

    // %40 hedef, %60 diğer
    let part;
    if (Math.random() < 0.4) {
        part = rhythmTargetPart;
    } else {
        part = PARTS[Math.floor(Math.random() * PARTS.length)];
    }

    const isTarget = part.id === rhythmTargetPart.id;

    const note = document.createElement('div');
    note.className = 'rhythm-note';
    note.dataset.isTarget = isTarget;

    note.innerHTML = `<img src="${part.image}" alt="${part.name}" draggable="false">`;
    note.onclick = () => hitRhythmNote(note, isTarget);

    const arena = document.getElementById('rhythmArena');
    if (!arena) return;
    
    // Pozisyonu lane'e göre ayarla
    const laneWidth = 100 / rhythmLaneCount;
    note.style.left = (lane * laneWidth + laneWidth / 2 - 5) + '%';
    arena.appendChild(note);

    // Düşme animasyonu
    const duration = 4000;
    const arenaHeight = arena.offsetHeight;
    let startTime = null;

    function animateNote(ts) {
        if (!startTime) startTime = ts;
        const elapsed = ts - startTime;
        const progress = elapsed / duration;

        if (progress >= 1 || !rhythmActive) {
            if (note.parentNode && !note.classList.contains('rhythm-hit')) {
                if (isTarget) {
                    rhythmMissed++;
                    const el = document.getElementById('rhythmMissed');
                    if (el) el.textContent = rhythmMissed;
                }
                note.remove();
            }
            return;
        }

        note.style.top = (progress * arenaHeight) + 'px';

        // Hit zone check - %75-%90 arası
        if (progress > 0.75 && progress < 0.90) {
            note.classList.add('rhythm-in-zone');
        } else {
            note.classList.remove('rhythm-in-zone');
        }

        requestAnimationFrame(animateNote);
    }

    requestAnimationFrame(animateNote);
}

function hitRhythmNote(note, isTarget) {
    if (note.classList.contains('rhythm-hit')) return;
    note.classList.add('rhythm-hit');

    const inZone = note.classList.contains('rhythm-in-zone');

    if (isTarget && inZone) {
        rhythmScore += 2;
        note.classList.add('rhythm-perfect');
        playSound('correct');
    } else if (isTarget) {
        rhythmScore += 1;
        note.classList.add('rhythm-good');
        playSound('click');
    } else {
        rhythmScore = Math.max(0, rhythmScore - 1);
        note.classList.add('rhythm-miss');
        playSound('wrong');
    }

    const el = document.getElementById('rhythmCorrect');
    if (el) el.textContent = rhythmScore;

    setTimeout(() => note.remove(), 300);
}

function endRhythmGame() {
    rhythmActive = false;
    if (rhythmTimer) clearInterval(rhythmTimer);
    if (rhythmSpawnTimer) clearInterval(rhythmSpawnTimer);

    const arena = document.getElementById('rhythmArena');
    if (arena) arena.querySelectorAll('.rhythm-note').forEach(n => n.remove());

    playSound('win');
    showConfetti();

    const stars = getStars(rhythmScore, 20);
    const container = document.getElementById('rhythmContainer');

    let message = '';
    if (rhythmScore >= 20) message = 'Ritim ustası! Mükemmel zamanlamaydı! 🎶';
    else if (rhythmScore >= 10) message = 'Çok iyi! Ritmin harika! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🎵</span>
            <h2>Ritim Donanım Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${rhythmScore} puan topladın!</p>
            <p class="score-text">${rhythmMissed} hedef kaçırdın</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initRhythm()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
