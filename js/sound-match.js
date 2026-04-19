// ========== OYUN 6: SESİ DİNLE, PARÇAYI BUL ==========

let soundCurrentQ = 0;
let soundScore = 0;
let soundQuestions = [];

// Her donanım parçası için özel ses üretimi
const PART_SOUNDS = {
    motherboard: { type: 'sine', freqs: [200, 250, 300, 350, 400], duration: 0.12, desc: 'Devre sinyali sesi' },
    cpu: { type: 'square', freqs: [800, 1000, 1200, 1000, 800], duration: 0.08, desc: 'İşlemci hesaplama sesi' },
    cpu_fan: { type: 'sawtooth', freqs: [150, 160, 170, 180, 190, 200, 210], duration: 0.15, desc: 'Fan dönme sesi' },
    hard_drive: { type: 'triangle', freqs: [300, 100, 350, 100, 400, 100], duration: 0.1, desc: 'Disk tıkırtı sesi' },
    power_supply: { type: 'sine', freqs: [60, 60, 60, 60, 120, 120], duration: 0.2, desc: 'Elektrik uğultusu' },
    monitor: { type: 'sine', freqs: [440, 500, 560, 630, 700], duration: 0.1, desc: 'Ekran açılma sesi' },
    keyboard: { type: 'square', freqs: [1200, 1000, 1200, 1000, 1200, 1000], duration: 0.05, desc: 'Tuş tıkırtı sesi' },
    mouse: { type: 'triangle', freqs: [600, 800, 600], duration: 0.06, desc: 'Fare tıklama sesi' }
};

function initSoundMatch() {
    soundCurrentQ = 0;
    soundScore = 0;

    soundQuestions = shuffleArray(PARTS.map(part => {
        const wrongParts = shuffleArray(PARTS.filter(p => p.id !== part.id)).slice(0, 2);
        const options = shuffleArray([part, ...wrongParts]);
        return {
            correctPart: part,
            options: options,
            soundData: PART_SOUNDS[part.id]
        };
    }));

    renderSoundQuestion();
}

function playPartSound(partId) {
    try {
        const ctx = getAudioCtx();
        const soundData = PART_SOUNDS[partId];
        if (!soundData) return;

        soundData.freqs.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = soundData.type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * soundData.duration);
            gain.gain.setValueAtTime(0.2, ctx.currentTime + i * soundData.duration);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * soundData.duration + soundData.duration);
            osc.start(ctx.currentTime + i * soundData.duration);
            osc.stop(ctx.currentTime + i * soundData.duration + soundData.duration + 0.05);
        });
    } catch (e) {
        // Ses çalmazsa sessizce devam et
    }
}

function renderSoundQuestion() {
    const container = document.getElementById('soundMatchContainer');

    if (soundCurrentQ >= soundQuestions.length) {
        showSoundResult();
        return;
    }

    const q = soundQuestions[soundCurrentQ];

    container.innerHTML = `
        <div class="quiz-progress">
            ${soundQuestions.map((_, i) => {
        let cls = 'dot';
        if (i === soundCurrentQ) cls += ' active';
        else if (i < soundCurrentQ) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="sound-listen-card">
            <div class="question-number">Soru ${soundCurrentQ + 1} / ${soundQuestions.length}</div>
            <p class="sound-description">🔊 Aşağıdaki sesi dinle ve hangi parçaya ait olduğunu bul!</p>
            <p class="sound-hint">💡 İpucu: ${q.soundData.desc}</p>
            <button class="btn-play-sound" onclick="playPartSound('${q.correctPart.id}')">
                <span class="sound-icon">🔊</span>
                <span>Sesi Dinle</span>
            </button>
        </div>
        <div class="quiz-options">
            ${q.options.map(opt => `
                <div class="quiz-option" onclick="selectSoundAnswer(this, '${opt.id}', '${q.correctPart.id}')">
                    <img src="${opt.image}" alt="${opt.name}">
                    <span>${opt.name}</span>
                </div>
            `).join('')}
        </div>
    `;

    // Otomatik olarak sesi çal
    setTimeout(() => playPartSound(q.correctPart.id), 500);
}

function selectSoundAnswer(el, selectedId, correctId) {
    document.querySelectorAll('#soundMatchContainer .quiz-option').forEach(opt => opt.classList.add('disabled'));

    const dots = document.querySelectorAll('#soundMatchContainer .quiz-progress .dot');
    if (dots[soundCurrentQ]) {
        dots[soundCurrentQ].classList.remove('active');
    }

    if (selectedId === correctId) {
        el.classList.add('correct');
        soundScore++;
        playSound('correct');
        if (dots[soundCurrentQ]) dots[soundCurrentQ].classList.add('correct-dot');
    } else {
        el.classList.add('wrong');
        playSound('wrong');
        if (dots[soundCurrentQ]) dots[soundCurrentQ].classList.add('wrong-dot');

        setTimeout(() => {
            document.querySelectorAll('#soundMatchContainer .quiz-option').forEach(opt => {
                const img = opt.querySelector('img');
                if (img && img.alt === PARTS.find(p => p.id === correctId).name) {
                    opt.classList.add('correct');
                }
            });
        }, 400);
    }

    soundCurrentQ++;
    setTimeout(() => renderSoundQuestion(), 1500);
}

function showSoundResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(soundScore, soundQuestions.length);
    const container = document.getElementById('soundMatchContainer');

    let message = '';
    if (soundScore === soundQuestions.length) {
        message = 'Kulakların çok keskin! Tüm sesleri doğru tanıdın! 🎵';
    } else if (soundScore >= 3) {
        message = 'Çok iyi! Sesleri tanımada başarılısın! 👂';
    } else {
        message = 'İyi deneme! Sesleri öğrenmeye devam et! 🔊';
    }

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Ses Oyunu Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${soundScore} / ${soundQuestions.length} doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initSoundMatch()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
