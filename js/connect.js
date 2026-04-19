// ========== OYUN: PARÇA NEREYE GİDER? ==========

let connectScore = 0;
let connectTotal = 0;
let connectSelected = null;
let connectPaired = [];

const CONNECT_DATA = [
    { partId: 'cpu', slotName: 'CPU Soketi', slotDesc: 'İşlemcinin takıldığı kare yuva' },
    { partId: 'cpu_fan', slotName: 'Fan Başlığı', slotDesc: 'İşlemci fanının üzerine oturduğu yer' },
    { partId: 'hard_drive', slotName: 'SATA Yuvası', slotDesc: 'Sabit diskin bağlandığı veri kablosu yuvası' },
    { partId: 'power_supply', slotName: 'Güç Girişi', slotDesc: 'Güç kaynağının kasaya takıldığı bölüm' },
    { partId: 'keyboard', slotName: 'USB Portu', slotDesc: 'Klavyenin bağlandığı dikdörtgen yuva' },
    { partId: 'mouse', slotName: 'USB Portu 2', slotDesc: 'Farenin bağlandığı ikinci USB yuvası' },
    { partId: 'monitor', slotName: 'HDMI / VGA Portu', slotDesc: 'Ekranın bağlandığı görüntü çıkışı' },
    { partId: 'motherboard', slotName: 'Kasa İçi', slotDesc: 'Anakartın vida ile sabitlendiği alan' }
];

function initConnect() {
    connectScore = 0;
    connectTotal = CONNECT_DATA.length;
    connectSelected = null;
    connectPaired = [];
    renderConnect();
}

function renderConnect() {
    const container = document.getElementById('connectContainer');

    if (connectPaired.length >= connectTotal) {
        showConnectResult();
        return;
    }

    const parts = shuffleArray(CONNECT_DATA.filter(d => !connectPaired.includes(d.partId)));
    const slots = shuffleArray(CONNECT_DATA.filter(d => !connectPaired.includes(d.partId)));

    container.innerHTML = `
        <div class="connect-score-bar">
            🔌 Bağlanan: ${connectPaired.length} / ${connectTotal} | ⭐ Puan: ${connectScore}
        </div>
        <p class="connect-instruction">Önce bir parçaya tıkla, sonra doğru yuvasına tıkla!</p>
        <div class="connect-game-area">
            <div class="connect-column">
                <h4>🔧 Parçalar</h4>
                ${parts.map(d => {
                    const part = PARTS.find(p => p.id === d.partId);
                    return `
                        <div class="connect-item connect-part" id="connectPart_${d.partId}" 
                             onclick="selectConnectPart('${d.partId}')">
                            <img src="${part.image}" alt="${part.name}">
                            <span>${part.name}</span>
                        </div>
                    `;
                }).join('')}
            </div>
            <div class="connect-column">
                <h4>🔌 Yuvalar</h4>
                ${slots.map(d => `
                    <div class="connect-item connect-slot" id="connectSlot_${d.partId}"
                         onclick="selectConnectSlot('${d.partId}')">
                        <span class="connect-slot-icon">📍</span>
                        <div>
                            <strong>${d.slotName}</strong>
                            <small>${d.slotDesc}</small>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function selectConnectPart(partId) {
    // Önceki seçimi temizle
    document.querySelectorAll('.connect-part').forEach(el => el.classList.remove('connect-selected'));
    connectSelected = partId;
    document.getElementById('connectPart_' + partId).classList.add('connect-selected');
    playSound('click');
}

function selectConnectSlot(slotPartId) {
    if (!connectSelected) return;

    const partEl = document.getElementById('connectPart_' + connectSelected);
    const slotEl = document.getElementById('connectSlot_' + slotPartId);

    if (connectSelected === slotPartId) {
        // Doğru eşleşme
        connectScore++;
        connectPaired.push(connectSelected);
        partEl.classList.add('connect-correct');
        slotEl.classList.add('connect-correct');
        partEl.style.pointerEvents = 'none';
        slotEl.style.pointerEvents = 'none';
        playSound('correct');

        connectSelected = null;

        setTimeout(() => renderConnect(), 1000);
    } else {
        // Yanlış eşleşme
        slotEl.classList.add('connect-wrong');
        playSound('wrong');
        connectSelected = null;
        document.querySelectorAll('.connect-part').forEach(el => el.classList.remove('connect-selected'));
        setTimeout(() => {
            slotEl.classList.remove('connect-wrong');
        }, 600);
    }
}

function showConnectResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(connectScore, connectTotal);
    const container = document.getElementById('connectContainer');

    let message = '';
    if (connectScore >= connectTotal * 0.9) message = 'Harika! Tüm bağlantıları doğru yaptın! 🌟';
    else if (connectScore >= connectTotal * 0.6) message = 'İyi iş! Bağlantıları öğreniyorsun! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🔌</span>
            <h2>Bağlantılar Tamamlandı!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${connectScore} / ${connectTotal} doğru bağlantı</p>
            <p class="score-text">${message}</p>
            <button class="btn-play-again primary" onclick="initConnect()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
