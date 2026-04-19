// ========== OYUN: PARÇA KURTARMA ==========

let rescueScore = 0;
let rescueMissed = 0;
let rescueActive = false;
let rescueTimeLeft = 45;
let rescueTimer = null;
let rescueSpawnTimer = null;
let rescueRound = 0;

const RESCUE_CATEGORIES = [
    { label: 'İç Donanım', filter: p => ['motherboard','cpu','cpu_fan','hard_drive','power_supply'].includes(p.id), color: '#BA68C8' },
    { label: 'Dış Donanım', filter: p => ['monitor','keyboard','mouse'].includes(p.id), color: '#4FC3F7' },
    { label: 'Giriş Cihazı', filter: p => ['keyboard','mouse'].includes(p.id), color: '#66BB6A' },
    { label: 'Çıkış Cihazı', filter: p => ['monitor'].includes(p.id), color: '#FFA726' },
    { label: 'Soğutma Parçası', filter: p => ['cpu_fan'].includes(p.id), color: '#26C6DA' },
    { label: 'Depolama', filter: p => ['hard_drive'].includes(p.id), color: '#EC407A' }
];

function initRescue() {
    rescueScore = 0;
    rescueMissed = 0;
    rescueActive = false;
    rescueTimeLeft = 45;
    rescueRound = 0;
    if (rescueTimer) clearInterval(rescueTimer);
    if (rescueSpawnTimer) clearInterval(rescueSpawnTimer);
    
    const container = document.getElementById('rescueContainer');
    container.innerHTML = `
        <div class="rescue-stats">
            <div class="stat-box">⏱️ Süre: <span id="rescueTime">45</span>s</div>
            <div class="stat-box">✅ Kurtarılan: <span id="rescueScore">0</span></div>
            <div class="stat-box">❌ Kaybolan: <span id="rescueMissed">0</span></div>
        </div>
        <div class="rescue-category-display" id="rescueCatDisplay">
            🆘 Kurtarılacak: <strong id="rescueCatLabel">...</strong>
        </div>
        <div class="rescue-arena" id="rescueArena">
            <div class="rescue-drop-zone rescue-zone-yes" id="rescueZoneYes"
                ondrop="dropRescue(event, true)" ondragover="event.preventDefault()">
                ✅ Kurtar!
            </div>
            <div class="rescue-drop-zone rescue-zone-no" id="rescueZoneNo"
                ondrop="dropRescue(event, false)" ondragover="event.preventDefault()">
                ❌ Bu Değil
            </div>
            <div class="rescue-start-overlay" id="rescueOverlay">
                <button class="btn-race-start" onclick="startRescueGame()">🆘 Kurtarmaya Başla!</button>
            </div>
        </div>
    `;
}

let rescueCurrentCat = null;

function startRescueGame() {
    rescueActive = true;
    document.getElementById('rescueOverlay').style.display = 'none';
    changeRescueCategory();
    
    rescueTimer = setInterval(() => {
        rescueTimeLeft--;
        const el = document.getElementById('rescueTime');
        if (el) el.textContent = rescueTimeLeft;
        if (rescueTimeLeft <= 0) endRescueGame();
    }, 1000);
    
    rescueSpawnTimer = setInterval(spawnRescuePart, 2000);
    spawnRescuePart();
    
    // Her 12 saniyede kategori değiştir
    setInterval(() => {
        if (rescueActive) changeRescueCategory();
    }, 12000);
}

function changeRescueCategory() {
    rescueCurrentCat = RESCUE_CATEGORIES[Math.floor(Math.random() * RESCUE_CATEGORIES.length)];
    const label = document.getElementById('rescueCatLabel');
    if (label) {
        label.textContent = rescueCurrentCat.label;
        label.style.color = rescueCurrentCat.color;
    }
    const display = document.getElementById('rescueCatDisplay');
    if (display) {
        display.style.animation = 'none';
        display.offsetHeight;
        display.style.animation = 'correctPulse 0.6s ease';
    }
    playSound('click');
}

function spawnRescuePart() {
    if (!rescueActive) return;
    const arena = document.getElementById('rescueArena');
    if (!arena) return;
    
    const part = PARTS[Math.floor(Math.random() * PARTS.length)];
    const item = document.createElement('div');
    item.className = 'rescue-item';
    item.draggable = true;
    item.dataset.partId = part.id;
    item.style.left = (20 + Math.random() * 60) + '%';
    item.style.top = '10%';
    
    item.innerHTML = `<img src="${part.image}" alt="${part.name}" draggable="false"><span>${part.name}</span>`;
    
    item.ondragstart = (e) => {
        e.dataTransfer.setData('text/plain', part.id);
        item.style.opacity = '0.5';
    };
    item.ondragend = () => { item.style.opacity = '1'; };
    
    // Dokunmatik destek
    item.onclick = () => {
        if (!rescueActive || !rescueCurrentCat) return;
        const isMatch = rescueCurrentCat.filter(part);
        handleRescueDrop(item, part.id, isMatch);
    };
    
    arena.appendChild(item);
    
    // 6 saniye sonra kaybolsun
    setTimeout(() => {
        if (item.parentNode && !item.classList.contains('rescue-done')) {
            if (rescueCurrentCat && rescueCurrentCat.filter(part)) {
                rescueMissed++;
                const el = document.getElementById('rescueMissed');
                if (el) el.textContent = rescueMissed;
            }
            item.classList.add('rescue-fade');
            setTimeout(() => item.remove(), 500);
        }
    }, 6000);
}

function dropRescue(e, isYesZone) {
    e.preventDefault();
    const partId = e.dataTransfer.getData('text/plain');
    const part = PARTS.find(p => p.id === partId);
    if (!part || !rescueCurrentCat) return;
    
    const isMatch = rescueCurrentCat.filter(part);
    const correct = (isYesZone && isMatch) || (!isYesZone && !isMatch);
    
    const item = document.querySelector(`.rescue-item[data-part-id="${partId}"]`);
    if (item) handleRescueDrop(item, partId, correct);
}

function handleRescueDrop(item, partId, correct) {
    if (item.classList.contains('rescue-done')) return;
    item.classList.add('rescue-done');
    
    if (correct) {
        rescueScore++;
        item.classList.add('rescue-correct');
        playSound('correct');
        document.getElementById('rescueScore').textContent = rescueScore;
    } else {
        rescueMissed++;
        item.classList.add('rescue-wrong');
        playSound('wrong');
        document.getElementById('rescueMissed').textContent = rescueMissed;
    }
    setTimeout(() => item.remove(), 400);
}

function endRescueGame() {
    rescueActive = false;
    if (rescueTimer) clearInterval(rescueTimer);
    if (rescueSpawnTimer) clearInterval(rescueSpawnTimer);
    playSound('win'); showConfetti();
    
    const stars = getStars(rescueScore, Math.max(rescueScore + rescueMissed, 1));
    const container = document.getElementById('rescueContainer');
    let msg = rescueScore >= 12 ? 'Süper kurtarıcı! 🦸✨' : rescueScore >= 6 ? 'Çok iyi! 👏' : 'İyi deneme! 💪';
    
    container.innerHTML = `<div class="result-screen"><span class="trophy">🆘</span><h2>Parça Kurtarma Bitti!</h2><span class="stars">${stars}</span><p class="score-text">${rescueScore} parça kurtardın!</p><p class="score-text">${rescueMissed} parça kayboldu</p><p class="score-text">${msg}</p><button class="btn-play-again primary" onclick="initRescue()">🔄 Tekrar Oyna</button><button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button></div>`;
}
