// ========== OYUN: MONTAJ SİMÜLATÖRÜ ==========

let assemblyStep = 0;
let assemblyScore = 0;
let assemblyErrors = 0;

const ASSEMBLY_STEPS = [
    {
        step: 1,
        instruction: 'İlk olarak anakartı kasanın içine yerleştir.',
        correctPart: 'motherboard',
        hint: 'Tüm parçaların bağlanacağı ana devre kartını koymalıyız.',
        position: 'Kasanın tabanına vidalar ile sabitleyin.'
    },
    {
        step: 2,
        instruction: 'Şimdi işlemciyi anakarta tak.',
        correctPart: 'cpu',
        hint: 'Bilgisayarın beyni anakart üzerindeki sokete oturmalı.',
        position: 'Anakart üzerindeki kare soketin kapağını aç ve işlemciyi yerleştir.'
    },
    {
        step: 3,
        instruction: 'İşlemci fanını işlemcinin üstüne monte et.',
        correctPart: 'cpu_fan',
        hint: 'İşlemci çok ısınır, onu soğutacak parçayı takmalıyız.',
        position: 'İşlemcinin üstüne macun sürüp fanı klipsleri ile sabitle.'
    },
    {
        step: 4,
        instruction: 'Sabit diski kasaya yerleştir ve kabloyu bağla.',
        correctPart: 'hard_drive',
        hint: 'Dosyalarımızı saklayacak parçayı takma zamanı.',
        position: 'Kasadaki disk yuvasına yerleştir ve SATA kablosunu tak.'
    },
    {
        step: 5,
        instruction: 'Güç kaynağını kasaya yerleştir.',
        correctPart: 'power_supply',
        hint: 'Tüm parçalara elektrik verecek parçayı takmalıyız.',
        position: 'Kasanın arkasına yerleştir ve kabloları parçalara bağla.'
    },
    {
        step: 6,
        instruction: 'Ekranı (monitörü) HDMI kablosu ile bağla.',
        correctPart: 'monitor',
        hint: 'Görüntüyü görebilmemiz için bir ekrana ihtiyacımız var.',
        position: 'HDMI kablosunu anakart veya ekran kartının çıkışına tak.'
    },
    {
        step: 7,
        instruction: 'Klavyeyi USB portuna bağla.',
        correctPart: 'keyboard',
        hint: 'Yazı yazmak için bir giriş cihazına ihtiyacımız var.',
        position: 'USB kablosunu bilgisayarın USB portuna tak.'
    },
    {
        step: 8,
        instruction: 'Son olarak fareyi USB portuna bağla.',
        correctPart: 'mouse',
        hint: 'Ekranda tıklama yapabilmemiz için son parçayı bağla.',
        position: 'USB kablosunu boş bir USB portuna tak.'
    }
];

function initAssembly() {
    assemblyStep = 0;
    assemblyScore = 0;
    assemblyErrors = 0;
    renderAssemblyStep();
}

function renderAssemblyStep() {
    const container = document.getElementById('assemblyContainer');

    if (assemblyStep >= ASSEMBLY_STEPS.length) {
        showAssemblyResult();
        return;
    }

    const step = ASSEMBLY_STEPS[assemblyStep];
    const availableParts = shuffleArray(PARTS.filter(p =>
        !ASSEMBLY_STEPS.slice(0, assemblyStep).map(s => s.correctPart).includes(p.id)
    ));

    // Tamamlanan adımlar
    const completedSteps = ASSEMBLY_STEPS.slice(0, assemblyStep);

    container.innerHTML = `
        <div class="assembly-progress-bar">
            <div class="assembly-progress-fill" style="width: ${(assemblyStep / ASSEMBLY_STEPS.length) * 100}%"></div>
        </div>
        <div class="assembly-status">
            Adım ${assemblyStep + 1} / ${ASSEMBLY_STEPS.length} | ⭐ Puan: ${assemblyScore}
        </div>
        <div class="assembly-completed">
            ${completedSteps.map(s => {
                const part = PARTS.find(p => p.id === s.correctPart);
                return `<div class="assembly-done-item">
                    <img src="${part.image}" alt="${part.name}">
                    <span>✅</span>
                </div>`;
            }).join('')}
        </div>
        <div class="assembly-instruction-card">
            <div class="assembly-step-badge">ADIM ${step.step}</div>
            <h3 class="assembly-instruction-text">${step.instruction}</h3>
            <p class="assembly-hint-text">💡 İpucu: ${step.hint}</p>
            <p class="assembly-position-text">📍 ${step.position}</p>
        </div>
        <div class="assembly-parts-grid">
            ${availableParts.map(part => `
                <div class="assembly-part-option" id="asmPart_${part.id}" onclick="selectAssemblyPart('${part.id}')">
                    <img src="${part.image}" alt="${part.name}">
                    <span>${part.name}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function selectAssemblyPart(partId) {
    const step = ASSEMBLY_STEPS[assemblyStep];
    const allOptions = document.querySelectorAll('.assembly-part-option');

    if (partId === step.correctPart) {
        assemblyScore++;
        const el = document.getElementById('asmPart_' + partId);
        el.classList.add('assembly-part-correct');
        allOptions.forEach(o => o.style.pointerEvents = 'none');
        playSound('correct');

        assemblyStep++;
        setTimeout(() => renderAssemblyStep(), 1200);
    } else {
        assemblyErrors++;
        const el = document.getElementById('asmPart_' + partId);
        el.classList.add('assembly-part-wrong');
        playSound('wrong');
        setTimeout(() => {
            el.classList.remove('assembly-part-wrong');
        }, 600);
    }
}

function showAssemblyResult() {
    playSound('win');
    showConfetti();

    const stars = getStars(assemblyScore, ASSEMBLY_STEPS.length);
    const container = document.getElementById('assemblyContainer');

    let message = '';
    if (assemblyErrors === 0) message = 'Mükemmel montaj! Hiç hata yapmadın! 🌟';
    else if (assemblyErrors <= 3) message = 'Çok iyi! Bilgisayarı kurdun! 👏';
    else message = 'İyi deneme! Tekrar dene! 💪';

    container.innerHTML = `
        <div class="result-screen">
            <span class="trophy">🖥️</span>
            <h2>Montaj Tamamlandı!</h2>
            <span class="stars">${stars}</span>
            <p class="score-text">${assemblyScore} / ${ASSEMBLY_STEPS.length} adım doğru</p>
            <p class="score-text">Hata sayısı: ${assemblyErrors}</p>
            <p class="score-text">${message}</p>
            <div class="assembly-final-computer">
                <div class="assembly-final-parts">
                    ${PARTS.map(p => `<img src="${p.image}" alt="${p.name}" title="${p.name}">`).join('')}
                </div>
                <p>Bilgisayarın hazır! 🎉</p>
            </div>
            <button class="btn-play-again primary" onclick="initAssembly()">🔄 Tekrar Oyna</button>
            <button class="btn-play-again secondary" onclick="showMenu()">🏠 Ana Menü</button>
        </div>
    `;
}
