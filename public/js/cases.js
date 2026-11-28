/**
 * Gifty Nifty — Кейсы и рулетка
 */

const CasesModule = (function() {
  let currentCase = null;
  let isSpinning = false;

  function init() {
    renderCasesGrid();
    setupCaseModal();
    setupRouletteModal();
  }

  function renderCasesGrid() {
    const grid = document.getElementById('cases-grid');
    if (!grid) return;

    grid.innerHTML = CASES.map(c => `
      <div class="case-card" data-case="${c.id}" tabindex="0" role="button" aria-label="Кейс ${c.name} — ${c.price === 0 ? 'Бесплатно' : c.price + ' ✦'}">
        <span class="case-emoji">${c.emoji}</span>
        <div class="case-name">${c.name}</div>
        <div class="case-price">${c.price === 0 ? 'Бесплатно ✦' : c.price + ' ✦'}</div>
      </div>
    `).join('');

    grid.querySelectorAll('.case-card').forEach(card => {
      card.addEventListener('click', () => openCaseModal(card.dataset.case));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCaseModal(card.dataset.case);
        }
      });
    });
  }

  function openCaseModal(caseId) {
    currentCase = CASES.find(c => c.id === caseId);
    if (!currentCase) return;

    const modal = document.getElementById('case-modal');
    const header = document.getElementById('case-modal-header');
    const items = document.getElementById('case-modal-items');
    const btn = document.getElementById('btn-open-case');

    header.innerHTML = `
      <span style="font-size:48px">${currentCase.emoji}</span>
      <h3 style="margin-top:8px">${currentCase.name}</h3>
    `;

    items.innerHTML = currentCase.items.map(ci => {
      const item = ITEMS.find(i => i.id === ci.itemId);
      return `
        <div class="case-item-card" style="border-color:${RARITY_COLORS[item.rarity]}30">
          <span class="item-emoji">${item.emoji}</span>
          <div style="color:${RARITY_COLORS[item.rarity]};font-weight:600">${item.name}</div>
          <div class="item-chance">${ci.chance}%</div>
        </div>
      `;
    }).join('');

    const priceText = currentCase.price === 0 ? 'Открыть бесплатно ✦' : `Открыть за ${currentCase.price} ✦`;
    btn.textContent = priceText;
    btn.onclick = () => startOpening();

    modal.classList.add('active');
  }

  function setupCaseModal() {
    const modal = document.getElementById('case-modal');
    const close = document.getElementById('case-modal-close');
    
    close.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }

  function setupRouletteModal() {
    const modal = document.getElementById('roulette-modal');
    modal.addEventListener('click', (e) => {
      if (e.target === modal && !isSpinning) modal.classList.remove('active');
    });
  }

  function startOpening() {
    if (isSpinning) return;

    // Проверка бесплатного кейса
    if (currentCase.free) {
      const lastFree = AppState.get('lastFreeCase') || 0;
      if (Date.now() - lastFree < 24 * 60 * 60 * 1000) {
        App.showToast('Бесплатный кейс доступен раз в 24 часа ⏰');
        return;
      }
    }

    // Проверка баланса
    if (!currentCase.free && AppState.getBalance() < currentCase.price) {
      App.showToast('Недостаточно звёзд ✦');
      return;
    }

    // Списание
    if (!currentCase.free) {
      AppState.addBalance(-currentCase.price);
    } else {
      AppState.set('lastFreeCase', Date.now());
    }

    // Закрытие модалки кейса
    document.getElementById('case-modal').classList.remove('active');

    // Определение выигрыша
    const wonItem = rollItem(currentCase);
    
    // Запуск рулетки
    isSpinning = true;
    showRoulette(wonItem);
  }

  function rollItem(caseData) {
    const roll = Math.random() * 100;
    let cumulative = 0;
    
    for (const ci of caseData.items) {
      cumulative += ci.chance;
      if (roll <= cumulative) {
        return ITEMS.find(i => i.id === ci.itemId);
      }
    }
    
    return ITEMS.find(i => i.id === caseData.items[0].itemId);
  }

  function showRoulette(wonItem) {
    const modal = document.getElementById('roulette-modal');
    const strip = document.getElementById('roulette-strip');
    const result = document.getElementById('roulette-result');
    const actions = document.getElementById('roulette-actions');

    result.innerHTML = '';
    actions.innerHTML = '';
    modal.classList.add('active');

    // Генерация ~40 карточек для рулетки
    const totalCards = 40;
    const winIndex = 35; // Позиция выигрыша
    const cards = [];

    for (let i = 0; i < totalCards; i++) {
      if (i === winIndex) {
        cards.push(wonItem);
      } else {
        // Случайный предмет из кейса
        const ri = Math.floor(Math.random() * currentCase.items.length);
        const item = ITEMS.find(it => it.id === currentCase.items[ri].itemId);
        cards.push(item);
      }
    }

    strip.innerHTML = cards.map((item, idx) => `
      <div class="roulette-item" data-idx="${idx}" style="border-color:${RARITY_COLORS[item.rarity]}40">
        <span class="item-emoji">${item.emoji}</span>
        <span style="font-size:10px;color:${RARITY_COLORS[item.rarity]}">${item.name.substring(0, 10)}</span>
      </div>
    `).join('');

    // Расчёт позиции
    const cardWidth = 98; // 90px + 8px gap
    const container = document.getElementById('roulette-container');
    const containerWidth = container.offsetWidth;
    const targetOffset = (winIndex * cardWidth) - (containerWidth / 2) + (cardWidth / 2);
    
    // Случайное смещение внутри карточки
    const randomOffset = (Math.random() - 0.5) * 40;
    const finalOffset = targetOffset + randomOffset;

    // Анимация
    strip.style.transition = 'none';
    strip.style.transform = `translateY(-50%) translateX(0px)`;
    
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        strip.style.transition = 'transform 6s cubic-bezier(.12,.8,.12,1)';
        strip.style.transform = `translateY(-50%) translateX(-${finalOffset}px)`;
      });
    });

    // Звук тиканья (WebAudio)
    if (AppState.get('sound')) {
      playTickSound(6000);
    }

    // Результат через 6.5 секунд
    setTimeout(() => {
      isSpinning = false;
      
      // Подсветка победителя
      const winCard = strip.querySelector(`[data-idx="${winIndex}"]`);
      if (winCard) winCard.classList.add('winner');

      // Добавление в инвентарь
      AppState.addToInventory(wonItem);
      
      // Показ результата
      result.innerHTML = `
        <h3 style="color:${RARITY_COLORS[wonItem.rarity]}">${wonItem.emoji} ${wonItem.name}</h3>
        <p>${RARITY_NAMES[wonItem.rarity]} • Стоимость: ${wonItem.price} ✦</p>
      `;

      actions.innerHTML = `
        <button class="btn-primary" id="sell-item">Продать за ${wonItem.price} ✦</button>
        <button class="btn-secondary" id="keep-item">Оставить</button>
      `;

      document.getElementById('sell-item').onclick = () => {
        AppState.addBalance(wonItem.price);
        AppState.removeFromInventory(wonItem.id);
        App.showToast(`+${wonItem.price} ✦ продано!`);
        modal.classList.remove('active');
      };

      document.getElementById('keep-item').onclick = () => {
        App.showToast('Предмет в инвентаре 🎒');
        modal.classList.remove('active');
      };

      // Конфетти
      spawnConfetti(wonItem.rarity);

      // LIVE-лента
      LiveFeed.addItem(wonItem);

    }, 6500);
  }

  function playTickSound(duration) {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const tickInterval = 80;
      let elapsed = 0;
      
      function tick() {
        if (elapsed >= duration) return;
        
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = 800 + Math.random() * 400;
        gain.gain.value = 0.03;
        osc.start();
        osc.stop(audioCtx.currentTime + 0.02);
        
        elapsed += tickInterval;
        setTimeout(tick, tickInterval * (1 + elapsed / duration));
      }
      
      tick();
    } catch (e) {}
  }

  function spawnConfetti(rarity) {
    const container = document.querySelector('.roulette-modal');
    if (!container) return;
    
    const colors = {
      common: ['#8fa3c8'],
      rare: ['#35c8f5', '#5dd8f7'],
      epic: ['#7c5cff', '#9b7fff'],
      legend: ['#ffc24b', '#ffd77a'],
      mythic: ['#ff5c8a', '#ff85a8']
    };

    const confettiColors = colors[rarity] || ['#35c8f5'];
    
    for (let i = 0; i < 60; i++) {
      const particle = document.createElement('div');
      particle.style.cssText = `
        position: absolute;
        width: ${4 + Math.random() * 6}px;
        height: ${4 + Math.random() * 6}px;
        background: ${confettiColors[Math.floor(Math.random() * confettiColors.length)]};
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        top: 50%;
        left: 50%;
        pointer-events: none;
        z-index: 100;
        animation: confetti-fall ${1 + Math.random() * 2}s ease-out forwards;
        --tx: ${(Math.random() - 0.5) * 300}px;
        --ty: ${-100 - Math.random() * 200}px;
        --r: ${Math.random() * 720}deg;
      `;
      container.appendChild(particle);
      
      setTimeout(() => particle.remove(), 3000);
    }

    // Добавляем keyframes если ещё нет
    if (!document.getElementById('confetti-style')) {
      const style = document.createElement('style');
      style.id = 'confetti-style';
      style.textContent = `
        @keyframes confetti-fall {
          0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate(var(--tx), var(--ty)) rotate(var(--r)); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  return { init, openCaseModal };
})();
