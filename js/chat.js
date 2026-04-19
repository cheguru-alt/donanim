// ========== OYUN: DONANIM SOHBETİ ==========

let chatScore = 0;
let chatCurrentQ = 0;
let chatQuestions = [];

const CHAT_SCENARIOS = [
    {
        speaker: 'cpu',
        message: 'Yardım edin! Çok ısınıyorum, eriyeceğim! 🥵 Beni soğutacak biri var mı?',
        answer: 'cpu_fan',
        options: ['cpu_fan', 'hard_drive', 'keyboard', 'monitor']
    },
    {
        speaker: 'motherboard',
        message: 'Tüm parçalar bana bağlı ama hiçbirine elektrik gidemiyor! ⚡ Kim bana enerji verebilir?',
        answer: 'power_supply',
        options: ['power_supply', 'mouse', 'cpu_fan', 'hard_drive']
    },
    {
        speaker: 'hard_drive',
        message: 'İçimde çok değerli dosyalar var ama bunları kimse göremiyyor! 😢 Kim beni gösterebilir?',
        answer: 'monitor',
        options: ['monitor', 'cpu_fan', 'keyboard', 'power_supply']
    },
    {
        speaker: 'monitor',
        message: 'Güzel resimler gösteriyorum ama kullanıcı hiçbir şey yazamıyor! ✍️ Kim yardım edebilir?',
        answer: 'keyboard',
        options: ['keyboard', 'cpu_fan', 'hard_drive', 'power_supply']
    },
    {
        speaker: 'keyboard',
        message: 'Harf yazıyorum ama kullanıcı ekranda hiçbir yere tıklayamıyor! 🖱️ Kim imleci hareket ettirebilir?',
        answer: 'mouse',
        options: ['mouse', 'cpu', 'hard_drive', 'monitor']
    },
    {
        speaker: 'cpu',
        message: 'Ben hesaplamalar yapıyorum ama sonuçları kaydedecek yer yok! 💾 Kim benim verilerimi saklayabilir?',
        answer: 'hard_drive',
        options: ['hard_drive', 'cpu_fan', 'monitor', 'keyboard']
    },
    {
        speaker: 'power_supply',
        message: 'Ben herkese elektrik veriyorum ama biri tüm parçaları birbirine bağlamalı! 🔗 Kim bu görevi yapabilir?',
        answer: 'motherboard',
        options: ['motherboard', 'mouse', 'cpu_fan', 'monitor']
    },
    {
        speaker: 'monitor',
        message: 'Görüntü göstermek istiyorum ama bilgileri kimin işleyeceğini bilmiyorum! 🧠 Kim hesaplama yapabilir?',
        answer: 'cpu',
        options: ['cpu', 'keyboard', 'hard_drive', 'cpu_fan']
    }
];

function initChat() {
    chatScore = 0;
    chatCurrentQ = 0;
    chatQuestions = shuffleArray([...CHAT_SCENARIOS]);
    renderChatQuestion();
}

function renderChatQuestion() {
    const container = document.getElementById('chatContainer');

    if (chatCurrentQ >= chatQuestions.length) {
        showChatResult();
        return;
    }

    const q = chatQuestions[chatCurrentQ];
    const speaker = PARTS.find(p => p.id === q.speaker);
    const options = shuffleArray(q.options);

    container.innerHTML = `
        <div class="quiz-progress">
            ${chatQuestions.map((_, i) => {
                let cls = 'dot';
                if (i === chatCurrentQ) cls += ' active';
                else if (i < chatCurrentQ) cls += ' correct-dot';
                return `<div class="${cls}"></div>`;
            }).join('')}
        </div>
        <div class="chat-bubble-area">
            <div class="chat-speaker">
                <img src="${speaker.image}" alt="${speaker.name}" class="chat-speaker-img">
                <strong>${speaker.name}</strong>
            </div>
            <div class="chat-bubble">
                <p>${q.message}</p>
            </div>
        </div>
        <div class="chat-question">Kim yardım edebilir? 🤔</div>
        <div class="chat-options">
            ${options.map(optId => {
                const p = PARTS.find(pp => pp.id === optId);
                return `
                    <div class="chat-option" onclick="answerChat(this, '${optId}', '${q.answer}')">
                        <img src="${p.image}" alt="${p.name}">
                        <span>${p.name}</span>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function answerChat(el, selected, correct) {
    const options = document.querySelectorAll('.chat-option');
    options.forEach(o => o.style.pointerEvents = 'none');

    if (selected === correct) {
        chatScore++;
        el.classList.add('chat-option-correct');
        playSound('correct');

        // Konuşma balonu ekle
        const bubbleArea = document.querySelector('.chat-bubble-area');
        const helper = PARTS.find(p => p.id === correct);
        const responseBubble = document.createElement('div');
        responseBubble.className = 'chat-response-bubble';
        responseBubble.innerHTML = `
            <div class="chat-speaker chat-speaker-right">
                <img src="${helper.image}" alt="${helper.name}" class="chat-speaker-img">
                <strong>${helper.name}</strong>
            </div>
            <div class="chat-bubble chat-bubble-right">
                <p>Merak etme, ben buradayım! Sana yardım edeceğim! 💪😊</p>
            </div>
        `;
        bubbleArea.appendChild(responseBubble);
    } else {
        el.classList.add('chat-option-wrong');
        playSound('wrong');

        // Doğru cevabı göster
        setTimeout(() => {
            options.forEach(o => {
                if (o.querySelector('span').textContent === PARTS.find(pp => pp.id === correct).name) {
                    o.classList.add('chat-option-correct');
                }
            });
        }, 400);
    }

    chatCurrentQ++;
    setTimeout(() => renderChatQuestion(), 2000);
}

function showChatResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(chatScore, chatQuestions.length);
    const container = document.getElementById('chatContainer');

    let message = '';
    if (chatScore >= chatQuestions.length * 0.9) message = 'Süper! Tüm parçaların ne yaptığını biliyorsun! 🌟';
    else if (chatScore >= chatQuestions.length * 0.6) message = 'Çok iyi! Parçalar arası ilişkileri öğreniyorsun! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">💬</span>
            <h2>Donanım Sohbeti Bitti!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${chatScore} / ${chatQuestions.length} doğru</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initChat()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
