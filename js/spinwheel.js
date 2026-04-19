// ========== OYUN: DONANIM ÇARKI ==========

let spinScore = 0;
let spinTotal = 0;
let spinRound = 0;
let spinMaxRounds = 10;
let spinIsSpinning = false;
let spinCurrentAngle = 0;

const SPIN_COLORS = ['#FF6B6B', '#4FC3F7', '#66BB6A', '#FFA726', '#BA68C8', '#26C6DA', '#EC407A', '#FFEE58'];

function initSpinWheel() {
    spinScore = 0;
    spinTotal = 0;
    spinRound = 0;
    spinIsSpinning = false;
    spinCurrentAngle = 0;
    renderSpinWheel();
}

function renderSpinWheel() {
    const container = document.getElementById('spinContainer');
    container.innerHTML = `
        <div class="spin-stats">
            <div class="stat-box">🎯 Tur: <span id="spinRound">0</span> / ${spinMaxRounds}</div>
            <div class="stat-box">✅ Puan: <span id="spinScore">0</span></div>
        </div>
        <div class="spin-wheel-area">
            <div class="spin-pointer">▼</div>
            <canvas id="spinCanvas" width="350" height="350"></canvas>
            <button class="spin-btn" id="spinBtn" onclick="spinTheWheel()">🎰 Çarkı Çevir!</button>
        </div>
        <div class="spin-question-area" id="spinQuestionArea"></div>
    `;
    drawSpinWheel();
}

function drawSpinWheel() {
    const canvas = document.getElementById('spinCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2, cy = canvas.height / 2, r = cx - 10;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(spinCurrentAngle * Math.PI / 180);
    ctx.translate(-cx, -cy);
    const sliceAngle = (2 * Math.PI) / PARTS.length;
    PARTS.forEach((part, i) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, i * sliceAngle, (i + 1) * sliceAngle);
        ctx.closePath();
        ctx.fillStyle = SPIN_COLORS[i % SPIN_COLORS.length];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(i * sliceAngle + sliceAngle / 2);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 12px Nunito';
        ctx.textAlign = 'center';
        ctx.fillText(part.name, r * 0.6, 5);
        ctx.restore();
    });
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, 2 * Math.PI);
    ctx.fillStyle = '#1a1a2e';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
}

function spinTheWheel() {
    if (spinIsSpinning || spinRound >= spinMaxRounds) return;
    spinIsSpinning = true;
    document.getElementById('spinBtn').disabled = true;
    document.getElementById('spinQuestionArea').innerHTML = '';
    const extraSpins = 5 * 360;
    const randomAngle = Math.floor(Math.random() * 360);
    const targetAngle = spinCurrentAngle + extraSpins + randomAngle;
    const duration = 3000, startAngle = spinCurrentAngle, startTime = performance.now();
    function animateSpin(ts) {
        const elapsed = ts - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        spinCurrentAngle = startAngle + (targetAngle - startAngle) * eased;
        drawSpinWheel();
        if (progress < 1) { requestAnimationFrame(animateSpin); }
        else {
            spinCurrentAngle = targetAngle % 360;
            spinIsSpinning = false;
            const sliceAngle = 360 / PARTS.length;
            const normalizedAngle = (360 - (spinCurrentAngle % 360) + 270) % 360;
            const partIndex = Math.floor(normalizedAngle / sliceAngle) % PARTS.length;
            playSound('click');
            showSpinQuestion(PARTS[partIndex]);
        }
    }
    requestAnimationFrame(animateSpin);
}

function showSpinQuestion(part) {
    spinRound++;
    spinTotal++;
    document.getElementById('spinRound').textContent = spinRound;
    const questionArea = document.getElementById('spinQuestionArea');
    const internal = ['motherboard', 'cpu', 'cpu_fan', 'hard_drive', 'power_supply'];
    const taskType = Math.floor(Math.random() * 3);
    if (taskType === 0) {
        const wrong = shuffleArray(PARTS.filter(p => p.id !== part.id)).slice(0, 3);
        const options = shuffleArray([part, ...wrong]);
        questionArea.innerHTML = `<div class="spin-q-card"><div class="spin-q-img"><img src="${part.image}" alt="${part.name}"></div><p class="spin-q-text">Bu parçanın adı nedir?</p><div class="spin-q-options">${options.map(o => `<button class="spin-q-btn" onclick="answerSpin(this, ${o.id === part.id})">${o.name}</button>`).join('')}</div></div>`;
    } else if (taskType === 1) {
        const wrongDescs = shuffleArray(PARTS.filter(p => p.id !== part.id)).slice(0, 3).map(p => ({text: p.description, c: false}));
        const allOpts = shuffleArray([{text: part.description, c: true}, ...wrongDescs]);
        questionArea.innerHTML = `<div class="spin-q-card"><div class="spin-q-img"><img src="${part.image}" alt="${part.name}"></div><p class="spin-q-text">"${part.name}" ne iş yapar?</p><div class="spin-q-options">${allOpts.map(o => `<button class="spin-q-btn spin-q-btn-long" onclick="answerSpin(this, ${o.c})">${o.text}</button>`).join('')}</div></div>`;
    } else {
        const isInternal = internal.includes(part.id);
        questionArea.innerHTML = `<div class="spin-q-card"><div class="spin-q-img"><img src="${part.image}" alt="${part.name}"></div><p class="spin-q-text">"${part.name}" iç donanım mı, dış donanım mı?</p><div class="spin-q-options"><button class="spin-q-btn" onclick="answerSpin(this, ${isInternal})">İç Donanım</button><button class="spin-q-btn" onclick="answerSpin(this, ${!isInternal})">Dış Donanım</button></div></div>`;
    }
}

function answerSpin(el, isCorrect) {
    document.querySelectorAll('.spin-q-btn').forEach(b => b.disabled = true);
    if (isCorrect) {
        spinScore++;
        el.classList.add('spin-q-correct');
        playSound('correct');
        document.getElementById('spinScore').textContent = spinScore;
    } else {
        el.classList.add('spin-q-wrong');
        playSound('wrong');
    }
    if (spinRound >= spinMaxRounds) {
        setTimeout(showSpinResult, 1500);
    } else {
        setTimeout(() => {
            document.getElementById('spinBtn').disabled = false;
            document.getElementById('spinQuestionArea').innerHTML = '<p style="text-align:center;color:var(--text-secondary);margin-top:20px;">Çarkı tekrar çevir! 🎰</p>';
        }, 1500);
    }
}

function showSpinResult() {
    playSound('win'); showConfetti();
    const stars = getStars(spinScore, spinTotal);
    const container = document.getElementById('spinContainer');
    let msg = spinScore >= spinTotal * 0.9 ? 'Şanslı ve bilgili! 🎰✨' : spinScore >= spinTotal * 0.6 ? 'Çok iyi! 👏' : 'İyi deneme! 💪';
    container.innerHTML = `<div class="result-screen"><span class="trophy">🎰</span><h2>Donanım Çarkı Bitti!</h2><span class="stars">${stars}</span><p class="score-text">${spinScore} / ${spinTotal} doğru</p><p class="score-text">${msg}</p><button class="btn-play-again primary" onclick="initSpinWheel()">🔄 Tekrar Oyna</button><button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button></div>`;
}
