// ========== DONANIM VERİLERİ ==========
const PARTS = [
    {
        id: 'motherboard',
        name: 'Anakart',
        image: 'assets/images/motherboard.png',
        description: 'Tüm parçaların bağlandığı ana devre kartıdır. Bilgisayarın temel yapısıdır.',
        repairClue: 'Bilgisayardaki hiçbir parça birbiriyle iletişim kuramıyor. Tüm parçaların bağlandığı ana parça eksik!',
        quiz: 'Bilgisayardaki tüm parçaları birbirine bağlayan, üzerinde devreler bulunan büyük yeşil kart hangisidir?'
    },
    {
        id: 'cpu',
        name: 'İşlemci (CPU)',
        image: 'assets/images/cpu.png',
        description: 'Bilgisayarın beynidir. Tüm hesaplamaları ve işlemleri yapar.',
        repairClue: 'Bilgisayar hiçbir işlem yapamıyor, hiçbir programı çalıştıramıyor. Bilgisayarın beyni eksik!',
        quiz: 'Bilgisayarın beyni olarak adlandırılan, tüm hesaplamaları yapan küçük kare şeklindeki parça hangisidir?'
    },
    {
        id: 'cpu_fan',
        name: 'İşlemci Fanı',
        image: 'assets/images/cpu_fan.png',
        description: 'İşlemciyi soğutmak için kullanılır. İşlemcinin üstüne takılır ve ısıyı dağıtır.',
        repairClue: 'Bilgisayar çok ısınıyor ve kendini kapatıyor! İşlemciyi soğutacak parça eksik!',
        quiz: 'İşlemcinin üzerine takılan ve onu soğutmaya yarayan, pervaneli parça hangisidir?'
    },
    {
        id: 'hard_drive',
        name: 'Sabit Disk (HDD)',
        image: 'assets/images/hard_drive.png',
        description: 'Dosyaları, programları ve bilgileri kalıcı olarak saklar. Bilgisayarın hafızasıdır.',
        repairClue: 'Bilgisayarda hiçbir dosya ve program kayıtlı değil, hiçbir şey kaydedilemiyor. Bilgileri saklayan parça eksik!',
        quiz: 'Bilgisayardaki dosyaları, resimleri ve programları kalıcı olarak saklayan parça hangisidir?'
    },
    {
        id: 'power_supply',
        name: 'Güç Kaynağı (PSU)',
        image: 'assets/images/power_supply.png',
        description: 'Bilgisayara elektrik verir. Prizden gelen elektriği bilgisayar parçalarına dağıtır.',
        repairClue: 'Bilgisayar hiç açılmıyor! Güç düğmesine basıyoruz ama hiçbir şey olmuyor. Elektrik veren parça eksik!',
        quiz: 'Prizden gelen elektriği bilgisayarın tüm parçalarına dağıtan, kablolu büyük kutu hangisidir?'
    },
    {
        id: 'monitor',
        name: 'Ekran (Monitör)',
        image: 'assets/images/monitor.png',
        description: 'Bilgisayardaki görüntüleri gösteren parçadır. Yazıları, resimleri ve videoları ekranda görürüz.',
        repairClue: 'Bilgisayar açılıyor ama hiçbir görüntü yok! Hiçbir şey göremiyoruz. Görüntüyü gösteren parça eksik!',
        quiz: 'Bilgisayardaki yazıları, resimleri ve videoları gösteren, televizyona benzeyen parça hangisidir?'
    },
    {
        id: 'keyboard',
        name: 'Klavye',
        image: 'assets/images/keyboard.png',
        description: 'Harfleri, sayıları ve komutları yazmak için kullanılır. Üzerinde birçok tuş bulunur.',
        repairClue: 'Bilgisayara hiçbir şey yazamıyoruz! Harf ve sayı giremiyoruz. Yazmaya yarayan parça eksik!',
        quiz: 'Üzerinde harf ve sayı tuşları bulunan, bilgisayara yazı yazmamızı sağlayan parça hangisidir?'
    },
    {
        id: 'mouse',
        name: 'Fare (Mouse)',
        image: 'assets/images/mouse.png',
        description: 'Ekrandaki imleci hareket ettirmek ve tıklama yapmak için kullanılır. Sağ ve sol tuşu vardır.',
        repairClue: 'Ekranda ok işareti hareket etmiyor! Hiçbir yere tıklayamıyoruz. İmleci hareket ettiren parça eksik!',
        quiz: 'Ekrandaki ok işaretini hareket ettirmemizi ve tıklamamızı sağlayan, elimize sığan parça hangisidir?'
    }
];

// ========== NAVİGASYON ==========
function showMenu() {
    document.querySelectorAll('.game-section').forEach(s => s.classList.remove('active'));
    document.getElementById('menu').classList.add('active');
    document.getElementById('btnHome').classList.add('hidden');
    window.scrollTo(0, 0);
}

function startGame(gameId) {
    document.querySelectorAll('.game-section').forEach(s => s.classList.remove('active'));
    document.getElementById(gameId).classList.add('active');
    document.getElementById('btnHome').classList.remove('hidden');
    window.scrollTo(0, 0);

    // Her oyunu başlat
    switch (gameId) {
        case 'drag-drop': initDragDrop(); break;
        case 'memory': initMemory(); break;
        case 'quiz': initQuiz(); break;
        case 'repair': initRepair(); break;
        case 'label': initLabel(); break;
        case 'whoami': initWhoami(); break;
        case 'race': initRace(); break;
        case 'puzzle': initPuzzle(); break;
        case 'matching': initMatching(); break;
        case 'coloring': initColoring(); break;
        case 'truefalse': initTrueFalse(); break;
        case 'reveal': initReveal(); break;
        case 'findspot': initFindSpot(); break;
        case 'classify': initClassify(); break;
        case 'wordcomplete': initWordComplete(); break;
        case 'market': initMarket(); break;
        case 'connect': initConnect(); break;
        case 'oddoneout': initOddOneOut(); break;
        case 'infocard': initInfoCard(); break;
        case 'balloon': initBalloon(); break;
        case 'wordsearch': initWordSearch(); break;
        case 'assembly': initAssembly(); break;
        case 'magnet': initMagnet(); break;
        case 'hwmap': initHwMap(); break;
        case 'builder': initBuilder(); break;
        case 'chat': initChat(); break;
        case 'spinwheel': initSpinWheel(); break;
        case 'snake': initSnake(); break;
    }
}

// ========== SES EFEKTLERİ (Web Audio API) ==========
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getAudioCtx() {
    if (!audioCtx) {
        audioCtx = new AudioCtx();
    }
    return audioCtx;
}

function playSound(type) {
    try {
        const ctx = getAudioCtx();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        switch (type) {
            case 'correct':
                oscillator.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
                oscillator.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
                oscillator.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
                gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
                oscillator.start(ctx.currentTime);
                oscillator.stop(ctx.currentTime + 0.4);
                break;
            case 'wrong':
                oscillator.frequency.setValueAtTime(300, ctx.currentTime);
                oscillator.frequency.setValueAtTime(200, ctx.currentTime + 0.15);
                oscillator.type = 'sawtooth';
                gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
                oscillator.start(ctx.currentTime);
                oscillator.stop(ctx.currentTime + 0.3);
                break;
            case 'flip':
                oscillator.frequency.setValueAtTime(800, ctx.currentTime);
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
                oscillator.start(ctx.currentTime);
                oscillator.stop(ctx.currentTime + 0.1);
                break;
            case 'win':
                const notes = [523.25, 587.33, 659.25, 783.99, 1046.50];
                notes.forEach((freq, i) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
                    osc.type = 'sine';
                    gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.12);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.12 + 0.2);
                    osc.start(ctx.currentTime + i * 0.12);
                    osc.stop(ctx.currentTime + i * 0.12 + 0.2);
                });
                break;
            case 'click':
                oscillator.frequency.setValueAtTime(600, ctx.currentTime);
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
                oscillator.start(ctx.currentTime);
                oscillator.stop(ctx.currentTime + 0.05);
                break;
        }
    } catch (e) {
        // Ses çalmazsa sessizce devam et
    }
}

// ========== KONFETİ ANİMASYONU ==========
function showConfetti() {
    const container = document.getElementById('confettiContainer');
    const colors = ['#FF6B6B', '#4FC3F7', '#66BB6A', '#FFA726', '#BA68C8', '#FFEE58', '#FF7043', '#26C6DA'];

    for (let i = 0; i < 60; i++) {
        const piece = document.createElement('div');
        piece.classList.add('confetti-piece');
        piece.style.left = Math.random() * 100 + '%';
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
        piece.style.animationDelay = Math.random() * 0.8 + 's';
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.width = (Math.random() * 10 + 6) + 'px';
        piece.style.height = (Math.random() * 10 + 6) + 'px';
        container.appendChild(piece);
    }

    setTimeout(() => { container.innerHTML = ''; }, 4000);
}

// ========== YILDIZ HESAPLAMA ==========
function getStars(score, total) {
    const pct = score / total;
    if (pct >= 0.9) return '⭐⭐⭐';
    if (pct >= 0.6) return '⭐⭐';
    return '⭐';
}

// ========== DİZİ KARISTIRMA ==========
function shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}
