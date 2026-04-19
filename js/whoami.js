// ========== OYUN 8: KİM BU PARÇA? (FLASHCARD) ==========

let whoamiCurrentCard = 0;
let whoamiScore = 0;
let whoamiCards = [];

// Her parça için çoklu ipuçları
const WHOAMI_CLUES = {
    motherboard: [
        'Ben üzerinde devreler bulunan, büyük ve yeşil bir kartım.',
        'Bilgisayardaki tüm parçalar benim üzerime takılır.',
        'Ben olmasam hiçbir parça birbiriyle konuşamaz!',
        'Ben bilgisayarın ana parçasıyım. Tüm yollar bana çıkar!'
    ],
    cpu: [
        'Ben küçük ve kare şeklindeyim.',
        'Bilgisayarın "beyni" olarak biliniyorum.',
        'Tüm hesaplamaları ve işlemleri ben yaparım.',
        'Anakartın ortasındaki özel bir sokete takılırım.'
    ],
    cpu_fan: [
        'Benim pervanelerim vardır ve dönerim.',
        'Görevim bir parçayı serin tutmaktır.',
        'Ben olmasam bilgisayar çok ısınır ve kapanır!',
        'İşlemcinin tam üstüne takılırım.'
    ],
    hard_drive: [
        'Ben bilgileri kalıcı olarak saklarım.',
        'Fotoğraflar, videolar ve programlar bende tutulur.',
        'Bilgisayar kapansa bile bendeki bilgiler silinmez.',
        'Ben bilgisayarın "hafızası" gibiyim.'
    ],
    power_supply: [
        'Ben büyük bir kutu gibiyim ve benden kablolar çıkar.',
        'Prizden gelen elektriği ben alırım.',
        'Aldığım elektriği bilgisayarın tüm parçalarına dağıtırım.',
        'Ben olmasam bilgisayar hiç açılmaz!'
    ],
    monitor: [
        'Ben televizyona benziyorum ama bilgisayar için kullanılırım.',
        'Yazıları, resimleri ve videoları ben gösteririm.',
        'Bilgisayarda ne olduğunu bensiz göremezsin!',
        'Ben bilgisayarın ekranıyım, her şeyi ben yansıtırım.'
    ],
    keyboard: [
        'Üzerimde birçok tuş vardır.',
        'Harfler, sayılar ve özel işaretler benim üzerimde bulunur.',
        'Bilgisayara yazı yazmak istersen beni kullanırsın.',
        'Parmakların benim tuşlarıma basarak yazı yazar!'
    ],
    mouse: [
        'Ben küçük bir parçayım ve eline sığarım.',
        'Beni masada hareket ettirirsin.',
        'Ekrandaki ok işaretini ben hareket ettiririm.',
        'Sağ ve sol tuşum var, tıklayarak seçim yaparsın!'
    ]
};

function initWhoami() {
    whoamiCurrentCard = 0;
    whoamiScore = 0;

    whoamiCards = shuffleArray(PARTS.map(part => ({
        part: part,
        clues: WHOAMI_CLUES[part.id],
        currentClue: 0
    })));

    renderWhoamiCard();
}

function renderWhoamiCard() {
    const container = document.getElementById('whoamiContainer');

    if (whoamiCurrentCard >= whoamiCards.length) {
        showWhoamiResult();
        return;
    }

    const card = whoamiCards[whoamiCurrentCard];
    const wrongParts = shuffleArray(PARTS.filter(p => p.id !== card.part.id)).slice(0, 2);
    const options = shuffleArray([card.part, ...wrongParts]);

    container.innerHTML = `
        <div class="quiz-progress">
            ${whoamiCards.map((_, i) => {
        let cls = 'dot';
        if (i === whoamiCurrentCard) cls += ' active';
        else if (i < whoamiCurrentCard) cls += ' correct-dot';
        return `<div class="${cls}"></div>`;
    }).join('')}
        </div>
        <div class="whoami-card">
            <div class="whoami-mystery-icon">❓🖥️❓</div>
            <div class="question-number">Kart ${whoamiCurrentCard + 1} / ${whoamiCards.length}</div>
            <div class="whoami-speech-bubble">
                <p class="whoami-clue" id="whoamiClue">"${card.clues[0]}"</p>
            </div>
            <div class="whoami-clue-nav">
                <span class="whoami-clue-count" id="whoamiClueCount">İpucu 1 / ${card.clues.length}</span>
                <button class="btn-next-clue" id="btnNextClue" onclick="showNextClue()">
                    💡 Daha Fazla İpucu
                </button>
            </div>
        </div>
        <div class="whoami-question">Bu parça hangisi?</div>
        <div class="quiz-options">
            ${options.map(opt => `
                <div class="quiz-option" onclick="selectWhoamiAnswer(this, '${opt.id}', '${card.part.id}')">
                    <img src="${opt.image}" alt="${opt.name}">
                    <span>${opt.name}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function showNextClue() {
    const card = whoamiCards[whoamiCurrentCard];
    card.currentClue++;

    if (card.currentClue >= card.clues.length) {
        card.currentClue = card.clues.length - 1;
        document.getElementById('btnNextClue').textContent = '🚫 İpucu Kalmadı';
        document.getElementById('btnNextClue').disabled = true;
        return;
    }

    document.getElementById('whoamiClue').textContent = `"${card.clues[card.currentClue]}"`;
    document.getElementById('whoamiClueCount').textContent = `İpucu ${card.currentClue + 1} / ${card.clues.length}`;
    playSound('click');

    if (card.currentClue >= card.clues.length - 1) {
        document.getElementById('btnNextClue').textContent = '🚫 İpucu Kalmadı';
        document.getElementById('btnNextClue').disabled = true;
    }
}

function selectWhoamiAnswer(el, selectedId, correctId) {
    document.querySelectorAll('#whoamiContainer .quiz-option').forEach(opt => opt.classList.add('disabled'));

    const dots = document.querySelectorAll('#whoamiContainer .quiz-progress .dot');
    if (dots[whoamiCurrentCard]) {
        dots[whoamiCurrentCard].classList.remove('active');
    }

    if (selectedId === correctId) {
        el.classList.add('correct');
        whoamiScore++;
        playSound('correct');
        if (dots[whoamiCurrentCard]) dots[whoamiCurrentCard].classList.add('correct-dot');
    } else {
        el.classList.add('wrong');
        playSound('wrong');
        if (dots[whoamiCurrentCard]) dots[whoamiCurrentCard].classList.add('wrong-dot');

        setTimeout(() => {
            document.querySelectorAll('#whoamiContainer .quiz-option').forEach(opt => {
                const img = opt.querySelector('img');
                if (img && img.alt === PARTS.find(p => p.id === correctId).name) {
                    opt.classList.add('correct');
                }
            });
        }, 400);
    }

    whoamiCurrentCard++;
    setTimeout(() => renderWhoamiCard(), 1500);
}

function showWhoamiResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(whoamiScore, whoamiCards.length);
    const container = document.getElementById('whoamiContainer');

    let message = '';
    if (whoamiScore === whoamiCards.length) {
        message = 'Mükemmel! Tüm parçaları ipuçlarından tanıdın! 🧠';
    } else if (whoamiScore >= 3) {
        message = 'Çok iyi! İpuçlarını dikkatli okumuşsun! 👏';
    } else {
        message = 'İyi deneme! İpuçlarını tekrar okuyarak daha iyi olabilirsin! 💪';
    }

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🏆</span>
            <h2>Kim Bu Parça Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${whoamiScore} / ${whoamiCards.length} doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initWhoami()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
