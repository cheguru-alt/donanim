// ========== OYUN: DONANIM YILANI ==========

let snakeScore = 0;
let snakeGameActive = false;
let snakeTimer = null;
let snakeDir = 'right';
let snakeNextDir = 'right';
let snakeBody = [];
let snakeFood = null;
let snakeTargetPart = null;
let snakeGridSize = 10;
let snakeCellSize = 0;
let snakeCanvas = null;
let snakeCtx = null;
let snakeFoods = [];
let snakeSpeed = 300;
let snakeImages = {};
let snakeTargetEatCount = 0;
let snakeLives = 3;

// Tüm parça resimlerini önceden yükle
function preloadSnakeImages(callback) {
    let loaded = 0;
    const total = PARTS.length;
    snakeImages = {};

    PARTS.forEach(part => {
        const img = new Image();
        img.onload = () => {
            loaded++;
            snakeImages[part.id] = img;
            if (loaded >= total && callback) callback();
        };
        img.onerror = () => {
            loaded++;
            if (loaded >= total && callback) callback();
        };
        img.src = part.image;
    });
}

function initSnake() {
    snakeScore = 0;
    snakeGameActive = false;
    snakeDir = 'right';
    snakeNextDir = 'right';
    snakeBody = [{x: 4, y: 5}, {x: 3, y: 5}, {x: 2, y: 5}];
    snakeFoods = [];
    snakeSpeed = 400;
    snakeLives = 3;
    snakeTargetEatCount = 0;
    if (snakeTimer) clearInterval(snakeTimer);
    snakeTargetPart = PARTS[Math.floor(Math.random() * PARTS.length)];
    const container = document.getElementById('snakeContainer');
    container.innerHTML = `
        <div class="snake-stats">
            <div class="stat-box">✅ Puan: <span id="snakeScore">0</span></div>
            <div class="stat-box">❤️ Can: <span id="snakeLives">3</span></div>
        </div>
        <div class="snake-game-layout">
            <div class="snake-side-panel">
                <div class="snake-target-panel">
                    <h3>🎯 Hedef Parça</h3>
                    <img src="${snakeTargetPart.image}" alt="${snakeTargetPart.name}" class="snake-panel-img">
                    <strong>${snakeTargetPart.name}</strong>
                    <p>Bu parçayı ye! ✅</p>
                </div>
                <div class="snake-warning-panel">
                    <h4>⚠️ Dikkat!</h4>
                    <p>Yanlış parçaya dokunma!</p>
                    <p>Duvarlara çarpma!</p>
                </div>
            </div>
            <div class="snake-arena-wrapper">
                <canvas id="snakeCanvas" width="800" height="800"></canvas>
                <div class="snake-start-overlay" id="snakeOverlay">
                    <button class="btn-race-start" onclick="startSnakeGame()">🐍 Başlat!</button>
                    <p style="margin-top:10px;color:var(--text-secondary);">Yön tuşları veya WASD ile kontrol et</p>
                </div>
            </div>
        </div>
        <div class="snake-controls">
            <button class="snake-ctrl-btn" onclick="setSnakeDir('up')">⬆️</button>
            <div>
                <button class="snake-ctrl-btn" onclick="setSnakeDir('left')">⬅️</button>
                <button class="snake-ctrl-btn" onclick="setSnakeDir('down')">⬇️</button>
                <button class="snake-ctrl-btn" onclick="setSnakeDir('right')">➡️</button>
            </div>
        </div>
    `;
    snakeCanvas = document.getElementById('snakeCanvas');
    snakeCtx = snakeCanvas.getContext('2d');
    snakeCellSize = snakeCanvas.width / snakeGridSize;

    // Resimleri önceden yükle, sonra grid çiz
    preloadSnakeImages(() => {
        drawSnakeGrid();
    });

    document.addEventListener('keydown', handleSnakeKey);
}

function handleSnakeKey(e) {
    if (!snakeGameActive) return;
    switch(e.key) {
        case 'ArrowUp': case 'w': case 'W': setSnakeDir('up'); e.preventDefault(); break;
        case 'ArrowDown': case 's': case 'S': setSnakeDir('down'); e.preventDefault(); break;
        case 'ArrowLeft': case 'a': case 'A': setSnakeDir('left'); e.preventDefault(); break;
        case 'ArrowRight': case 'd': case 'D': setSnakeDir('right'); e.preventDefault(); break;
    }
}

function setSnakeDir(dir) {
    if (!snakeGameActive) return;
    const opposites = {up: 'down', down: 'up', left: 'right', right: 'left'};
    if (opposites[dir] !== snakeDir) snakeNextDir = dir;
}

function startSnakeGame() {
    snakeGameActive = true;
    document.getElementById('snakeOverlay').style.display = 'none';
    // İlk yem her zaman hedef parça olsun
    spawnSnakeFood(true);
    spawnSnakeFood(false);
    spawnSnakeFood(false);
    snakeTimer = setInterval(snakeGameLoop, snakeSpeed);
}

// Köşe pozisyonları (yem çıkmasın)
const SNAKE_CORNERS = [
    {x: 0, y: 0}, {x: 0, y: 1}, {x: 1, y: 0},
    {x: 9, y: 0}, {x: 8, y: 0}, {x: 9, y: 1},
    {x: 0, y: 9}, {x: 0, y: 8}, {x: 1, y: 9},
    {x: 9, y: 9}, {x: 8, y: 9}, {x: 9, y: 8}
];

function isCornerPos(x, y) {
    return SNAKE_CORNERS.some(c => c.x === x && c.y === y);
}

function spawnSnakeFood(forceTarget, farFromHead) {
    const head = snakeBody.length > 0 ? snakeBody[0] : {x: 5, y: 5};
    let pos;
    let attempts = 0;
    do {
        pos = {x: Math.floor(Math.random() * snakeGridSize), y: Math.floor(Math.random() * snakeGridSize)};
        attempts++;
        // Uzaklık kontrolü - en az 4 kare uzakta olsun
        const dist = Math.abs(pos.x - head.x) + Math.abs(pos.y - head.y);
        if (farFromHead && dist < 4 && attempts < 80) continue;
    } while (attempts < 100 && (
        snakeBody.some(s => s.x === pos.x && s.y === pos.y) ||
        snakeFoods.some(f => f.x === pos.x && f.y === pos.y) ||
        isCornerPos(pos.x, pos.y)
    ));
    
    // Sahada hiç hedef parça yoksa zorla hedef koy
    const hasTarget = snakeFoods.some(f => f.isTarget);
    
    let part;
    if (forceTarget || !hasTarget) {
        part = snakeTargetPart;
    } else if (Math.random() < 0.4) {
        part = snakeTargetPart;
    } else {
        part = PARTS.filter(p => p.id !== snakeTargetPart.id)[Math.floor(Math.random() * (PARTS.length - 1))];
    }
    snakeFoods.push({x: pos.x, y: pos.y, part: part, isTarget: part.id === snakeTargetPart.id});
}

function changeSnakeTarget() {
    // Farklı bir hedef seç
    let newTarget;
    do {
        newTarget = PARTS[Math.floor(Math.random() * PARTS.length)];
    } while (newTarget.id === snakeTargetPart.id);
    snakeTargetPart = newTarget;
    
    // Sol paneli güncelle
    const panel = document.querySelector('.snake-target-panel');
    if (panel) {
        panel.innerHTML = `
            <h3>🎯 Yeni Hedef!</h3>
            <img src="${snakeTargetPart.image}" alt="${snakeTargetPart.name}" class="snake-panel-img">
            <strong>${snakeTargetPart.name}</strong>
            <p>Bu parçayı ye! ✅</p>
        `;
        panel.style.animation = 'none';
        panel.offsetHeight;
        panel.style.animation = 'correctPulse 0.8s ease 3';
    }
    
    // Mevcut yemekleri temizle ve baştan uzak 2 yem oluştur
    snakeFoods = [];
    spawnSnakeFood(true, true);
    spawnSnakeFood(false, true);
    
    playSound('click');
}

function snakeGameLoop() {
    if (!snakeGameActive) return;
    snakeDir = snakeNextDir;
    const head = {...snakeBody[0]};
    switch(snakeDir) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }
    // Duvar kontrolü
    if (head.x < 0 || head.x >= snakeGridSize || head.y < 0 || head.y >= snakeGridSize) {
        snakeLoseLife(); return;
    }
    // Kendine çarpma
    if (snakeBody.some(s => s.x === head.x && s.y === head.y)) {
        snakeLoseLife(); return;
    }
    snakeBody.unshift(head);
    // Yemek kontrolü
    const foodIdx = snakeFoods.findIndex(f => f.x === head.x && f.y === head.y);
    if (foodIdx !== -1) {
        const food = snakeFoods[foodIdx];
        snakeFoods.splice(foodIdx, 1);
        if (food.isTarget) {
            snakeScore++;
            playSound('correct');
            document.getElementById('snakeScore').textContent = snakeScore;
            snakeTargetEatCount++;
            // Her 2 doğru yemede hedef parçayı değiştir
            if (snakeTargetEatCount >= 2) {
                snakeTargetEatCount = 0;
                changeSnakeTarget();
            }
        } else {
            playSound('wrong');
            snakeLoseLife(); return;
        }
        spawnSnakeFood(false, false);
    } else {
        snakeBody.pop();
    }
    drawSnakeGrid();
}

function snakeLoseLife() {
    snakeLives--;
    const livesEl = document.getElementById('snakeLives');
    if (livesEl) livesEl.textContent = snakeLives;
    
    if (snakeLives <= 0) {
        endSnakeGame();
        return;
    }
    
    // Yılanı başlangıç pozisyonuna resetle
    snakeBody = [{x: 4, y: 5}, {x: 3, y: 5}, {x: 2, y: 5}];
    snakeDir = 'right';
    snakeNextDir = 'right';
    
    // Kısa duraklama
    snakeGameActive = false;
    clearInterval(snakeTimer);
    
    // Yemekleri yeniden oluştur
    snakeFoods = [];
    spawnSnakeFood(true, true);
    spawnSnakeFood(false, true);
    
    drawSnakeGrid();
    
    // 1 saniye sonra devam
    setTimeout(() => {
        snakeGameActive = true;
        snakeTimer = setInterval(snakeGameLoop, snakeSpeed);
    }, 1000);
}

function drawSnakeGrid() {
    const ctx = snakeCtx, cs = snakeCellSize, gs = snakeGridSize;
    if (!ctx) return;
    ctx.clearRect(0, 0, snakeCanvas.width, snakeCanvas.height);

    // Arka plan - kareli desen
    for (let x = 0; x < gs; x++) {
        for (let y = 0; y < gs; y++) {
            ctx.fillStyle = (x + y) % 2 === 0 ? '#1a1a3e' : '#22224e';
            ctx.fillRect(x * cs, y * cs, cs, cs);
        }
    }

    // Yemekler - gerçek resimlerle çiz
    snakeFoods.forEach(f => {
        const padding = 3;
        const imgSize = cs - padding * 2;

        // Arka plan rengi (doğru=yeşil, yanlış=kırmızı)
        if (f.isTarget) {
            ctx.fillStyle = 'rgba(102, 187, 106, 0.35)';
        } else {
            ctx.fillStyle = 'rgba(239, 83, 80, 0.35)';
        }
        ctx.fillRect(f.x * cs, f.y * cs, cs, cs);

        // Kenarlık
        ctx.strokeStyle = f.isTarget ? '#66BB6A' : '#EF5350';
        ctx.lineWidth = 2;
        ctx.strokeRect(f.x * cs + 1, f.y * cs + 1, cs - 2, cs - 2);

        // Parça resmini çiz
        const img = snakeImages[f.part.id];
        if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, f.x * cs + padding, f.y * cs + padding, imgSize, imgSize);
        } else {
            // Resim yüklenmediyse parça adının ilk harfini göster
            ctx.fillStyle = '#fff';
            ctx.font = `bold ${cs * 0.45}px Nunito`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(f.part.name.charAt(0), f.x * cs + cs / 2, f.y * cs + cs / 2);
        }
    });

    // Yılan gövdesi
    snakeBody.forEach((seg, i) => {
        const isHead = i === 0;
        
        if (isHead) {
            // Kafa - gradient ile
            const grad = ctx.createRadialGradient(
                seg.x * cs + cs/2, seg.y * cs + cs/2, 2,
                seg.x * cs + cs/2, seg.y * cs + cs/2, cs/2
            );
            grad.addColorStop(0, '#81C784');
            grad.addColorStop(1, '#388E3C');
            ctx.fillStyle = grad;
        } else {
            // Gövde
            ctx.fillStyle = i % 2 === 0 ? '#4CAF50' : '#43A047';
        }

        ctx.beginPath();
        ctx.roundRect(seg.x * cs + 2, seg.y * cs + 2, cs - 4, cs - 4, 5);
        ctx.fill();

        // Kafa göz efekti
        if (isHead) {
            ctx.fillStyle = '#fff';
            const eyeSize = cs * 0.12;
            let eyeX1, eyeY1, eyeX2, eyeY2;
            
            switch(snakeDir) {
                case 'right':
                    eyeX1 = seg.x * cs + cs * 0.65; eyeY1 = seg.y * cs + cs * 0.3;
                    eyeX2 = seg.x * cs + cs * 0.65; eyeY2 = seg.y * cs + cs * 0.7;
                    break;
                case 'left':
                    eyeX1 = seg.x * cs + cs * 0.35; eyeY1 = seg.y * cs + cs * 0.3;
                    eyeX2 = seg.x * cs + cs * 0.35; eyeY2 = seg.y * cs + cs * 0.7;
                    break;
                case 'up':
                    eyeX1 = seg.x * cs + cs * 0.3; eyeY1 = seg.y * cs + cs * 0.35;
                    eyeX2 = seg.x * cs + cs * 0.7; eyeY2 = seg.y * cs + cs * 0.35;
                    break;
                case 'down':
                    eyeX1 = seg.x * cs + cs * 0.3; eyeY1 = seg.y * cs + cs * 0.65;
                    eyeX2 = seg.x * cs + cs * 0.7; eyeY2 = seg.y * cs + cs * 0.65;
                    break;
            }
            
            // Beyaz gözler
            ctx.beginPath();
            ctx.arc(eyeX1, eyeY1, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(eyeX2, eyeY2, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Siyah göz bebekleri
            ctx.fillStyle = '#1a1a2e';
            ctx.beginPath();
            ctx.arc(eyeX1, eyeY1, eyeSize * 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(eyeX2, eyeY2, eyeSize * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

function endSnakeGame() {
    snakeGameActive = false;
    if (snakeTimer) clearInterval(snakeTimer);
    document.removeEventListener('keydown', handleSnakeKey);
    playSound('win');
    showConfetti();
    const stars = getStars(snakeScore, 10);
    const container = document.getElementById('snakeContainer');
    let msg = snakeScore >= 10 ? 'Yılan ustası! 🐍✨' : snakeScore >= 5 ? 'Çok iyi! 👏' : 'İyi deneme! 💪';
    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🐍</span>
            <h2>Donanım Yılanı Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${snakeScore} doğru parça yedin!</p>
            <p class="score-text">${msg}</p>
            <button class="btn-play-again primary" onclick="initSnake()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
