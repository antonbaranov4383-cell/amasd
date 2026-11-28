/**
 * Gifty Nifty — Главное приложение
 * State, UI, бонус, инвентарь, LIVE-лента, FAQ, топ
 */

// ========== STATE ==========
const AppState = (function() {
  const STORAGE_KEY = 'gifty_nifty_state';
  
  let state = {
    balance: 1000,
    inventory: [],
    lastBonus: 0,
    lastFreeCase: 0,
    sound: false,
    disclaimerShown: false
  };

  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed };
      }
    } catch (e) {}
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function get(key) { return state[key]; }
  function set(key, value) { state[key] = value; save(); }

  function getBalance() { return state.balance; }
  
  function addBalance(amount) {
    state.balance = Math.max(0, state.balance + amount);
    save();
    updateBalanceDisplay();
  }

  function addToInventory(item) {
    state.inventory.push({ ...item, addedAt: Date.now() });
    save();
    App.updateInventoryUI();
  }

  function removeFromInventory(itemId) {
    const idx = state.inventory.findIndex(i => i.id === itemId);
    if (idx !== -1) {
      state.inventory.splice(idx, 1);
      save();
      App.updateInventoryUI();
    }
  }

  function updateBalanceDisplay() {
    const el = document.getElementById('balance-display');
    if (el) {
      animateNumber(el, state.balance);
    }
  }

  function animateNumber(el, target) {
    const current = parseInt(el.textContent.replace(/\s/g, '')) || 0;
    const diff = target - current;
    const steps = 20;
    let step = 0;

    function tick() {
      step++;
      const value = Math.round(current + (diff * step / steps));
      el.textContent = value.toLocaleString('ru-RU');
      if (step < steps) requestAnimationFrame(tick);
    }
    tick();
  }

  return { load, save, get, set, getBalance, addBalance, addToInventory, removeFromInventory, updateBalanceDisplay };
})();

// ========== APP ==========
const App = (function() {

  function init() {
    AppState.load();
    
    // Дисклеймер
    if (!AppState.get('disclaimerShown')) {
      document.getElementById('disclaimer-modal').classList.add('active');
    }
    
    document.getElementById('disclaimer-accept').addEventListener('click', () => {
      document.getElementById('disclaimer-modal').classList.remove('active');
      AppState.set('disclaimerShown', true);
    });

    // Баланс
    AppState.updateBalanceDisplay();

    // Навигация
    setupNav();
    
    // Бонус
    setupBonus();
    
    // Инвентарь
    setupInventory();
    
    // LIVE-лента
    LiveFeed.init();
    
    // Топ
    renderTop();
    
    // FAQ
    setupFAQ();
    
    // Апгрейд
    setupUpgrade();
    
    // Модули
    CasesModule.init();
    GamesModule.init();
    
    // Футер год
    document.getElementById('footer-year').textContent = new Date().getFullYear();

    // Баланс клик → пополнение
    document.getElementById('balance-pill').addEventListener('click', () => {
      document.getElementById('deposit-modal').classList.add('active');
    });

    // Модалка пополнения
    document.getElementById('deposit-modal-close').addEventListener('click', () => {
      document.getElementById('deposit-modal').classList.remove('active');
    });
    document.getElementById('deposit-modal').addEventListener('click', (e) => {
      if (e.target.id === 'deposit-modal') {
        document.getElementById('deposit-modal').classList.remove('active');
      }
    });
    document.getElementById('deposit-bonus-btn').addEventListener('click', () => {
      document.getElementById('deposit-modal').classList.remove('active');
      openBonusModal();
    });

    // Esc закрывает модалки
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(m => {
          m.classList.remove('active');
        });
        document.getElementById('mobile-menu').classList.remove('active');
        document.getElementById('inventory-panel').classList.remove('active');
      }
    });

    // Обновление таймера бонуса
    updateBonusTimer();
    setInterval(updateBonusTimer, 1000);
  }

  function setupNav() {
    const burger = document.getElementById('burger');
    const mobileMenu = document.getElementById('mobile-menu');
    
    burger.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
    });

    // Закрытие при клике на ссылку
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
      });
    });
  }

  // ========== БОНУС ==========
  function setupBonus() {
    document.getElementById('btn-bonus').addEventListener('click', openBonusModal);
    
    document.getElementById('bonus-modal-close').addEventListener('click', () => {
      document.getElementById('bonus-modal').classList.remove('active');
    });
    document.getElementById('bonus-modal').addEventListener('click', (e) => {
      if (e.target.id === 'bonus-modal') {
        document.getElementById('bonus-modal').classList.remove('active');
      }
    });

    document.getElementById('bonus-spin').addEventListener('click', spinBonusWheel);
  }

  function openBonusModal() {
    const modal = document.getElementById('bonus-modal');
    const lastBonus = AppState.get('lastBonus') || 0;
    const canClaim = Date.now() - lastBonus >= 24 * 60 * 60 * 1000;
    
    const spinBtn = document.getElementById('bonus-spin');
    const timerText = document.getElementById('bonus-timer-text');
    
    if (canClaim) {
      spinBtn.disabled = false;
      spinBtn.textContent = 'Крутить! 🎁';
      timerText.textContent = '';
    } else {
      spinBtn.disabled = true;
      spinBtn.textContent = 'Подожди...';
      timerText.textContent = 'Следующий бонус через: ' + formatTimeLeft(lastBonus + 24*60*60*1000 - Date.now());
    }

    drawBonusWheel(0);
    modal.classList.add('active');
  }

  function drawBonusWheel(rotation) {
    const canvas = document.getElementById('bonus-wheel');
    const ctx = canvas.getContext('2d');
    const cx = 140, cy = 140, r = 120;
    
    const sectors = [50, 100, 150, 200, 300, 500];
    const colors = ['#2f7bff', '#35c8f5', '#7c5cff', '#2f7bff', '#35c8f5', '#ffc24b'];
    
    ctx.clearRect(0, 0, 280, 280);
    
    const sectorAngle = (Math.PI * 2) / sectors.length;
    
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    
    for (let i = 0; i < sectors.length; i++) {
      const startAngle = i * sectorAngle;
      const endAngle = (i + 1) * sectorAngle;
      
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Текст
      ctx.save();
      ctx.rotate(startAngle + sectorAngle / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px Inter';
      ctx.fillText(sectors[i] + ' ✦', r * 0.65, 5);
      ctx.restore();
    }
    
    // Центр
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#0a1428';
    ctx.fill();
    ctx.strokeStyle = '#35c8f5';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  }

  let isSpinningBonus = false;
  function spinBonusWheel() {
    if (isSpinningBonus) return;
    
    const lastBonus = AppState.get('lastBonus') || 0;
    if (Date.now() - lastBonus < 24 * 60 * 60 * 1000) {
      showToast('Бонус доступен раз в 24 часа ⏰');
      return;
    }

    isSpinningBonus = true;
    const sectors = [50, 100, 150, 200, 300, 500];
    const winIdx = Math.floor(Math.random() * sectors.length);
    const sectorAngle = (Math.PI * 2) / sectors.length;
    
    // Целевой угол (указатель сверху = -PI/2)
    const targetAngle = -(winIdx * sectorAngle + sectorAngle / 2) - Math.PI / 2;
    const totalRotation = targetAngle + Math.PI * 2 * 5; // 5 полных оборотов
    
    const startTime = performance.now();
    const duration = 4000;

    function animate(time) {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      
      const currentRotation = totalRotation * eased;
      drawBonusWheel(currentRotation);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        isSpinningBonus = false;
        const won = sectors[winIdx];
        AppState.addBalance(won);
        AppState.set('lastBonus', Date.now());
        showToast(`+${won} ✦ бонус! 🎉`);
        
        document.getElementById('bonus-spin').disabled = true;
        document.getElementById('bonus-spin').textContent = 'Получено! ✨';
        document.getElementById('bonus-timer-text').textContent = 'Следующий бонус через 24 часа';
      }
    }

    requestAnimationFrame(animate);
  }

  function updateBonusTimer() {
    const lastBonus = AppState.get('lastBonus') || 0;
    const timerEl = document.getElementById('bonus-timer');
    const canClaim = Date.now() - lastBonus >= 24 * 60 * 60 * 1000;
    
    if (canClaim) {
      timerEl.textContent = '🎁';
      timerEl.style.animation = 'pulse 2s infinite';
    } else {
      const left = lastBonus + 24*60*60*1000 - Date.now();
      const hours = Math.floor(left / 3600000);
      const mins = Math.floor((left % 3600000) / 60000);
      timerEl.textContent = `${hours}h${mins}m`;
      timerEl.style.animation = '';
    }
  }

  function formatTimeLeft(ms) {
    if (ms <= 0) return 'Доступно!';
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${h}ч ${m}м ${s}с`;
  }

  // ========== ИНВЕНТАРЬ ==========
  function setupInventory() {
    document.getElementById('btn-inventory-toggle').addEventListener('click', () => {
      document.getElementById('inventory-panel').classList.toggle('active');
    });
    document.getElementById('inventory-close').addEventListener('click', () => {
      document.getElementById('inventory-panel').classList.remove('active');
    });
    
    updateInventoryUI();
  }

  function updateInventoryUI() {
    const grid = document.getElementById('inventory-grid');
    if (!grid) return;
    
    const inventory = AppState.get('inventory') || [];
    
    if (inventory.length === 0) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:20px">Инвентарь пуст. Открой кейс!</p>';
      return;
    }

    grid.innerHTML = inventory.map((item, idx) => `
      <div class="inventory-item" style="border-color:${RARITY_COLORS[item.rarity]}" data-idx="${idx}" title="Продать за ${item.price} ✦">
        <span class="inv-emoji">${item.emoji}</span>
        <span class="inv-name">${item.name}</span>
        <span class="inv-price">${item.price} ✦</span>
      </div>
    `).join('');

    grid.querySelectorAll('.inventory-item').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.idx);
        const item = inventory[idx];
        if (confirm(`Продать "${item.name}" за ${item.price} ✦?`)) {
          AppState.addBalance(item.price);
          AppState.removeFromInventory(item.id);
          showToast(`+${item.price} ✦ продано!`);
        }
      });
    });
  }

  // ========== LIVE ЛЕНТА ==========
  const LiveFeed = {
    items: [],

    init() {
      // Начальные элементы
      for (let i = 0; i < 15; i++) {
        this.addRandomItem();
      }
      this.render();
      
      // Добавление новых каждые 2-4 сек
      this.scheduleNext();
    },

    addRandomItem() {
      const nick = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
      const item = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      this.items.push({ nick, item });
      if (this.items.length > 30) this.items.shift();
    },

    addItem(item) {
      const nick = 'Ты';
      this.items.push({ nick, item });
      if (this.items.length > 30) this.items.shift();
      this.render();
    },

    render() {
      const el = document.getElementById('live-scroll');
      if (!el) return;
      
      // Дублируем для бесшовной прокрутки
      const html = this.items.map(({ nick, item }) => `
        <span class="live-item">
          <span style="color:${RARITY_COLORS[item.rarity]}">${item.emoji}</span>
          <span>${nick}</span>
          <span class="item-name" style="color:${RARITY_COLORS[item.rarity]}">${item.name}</span>
        </span>
      `).join('');
      
      el.innerHTML = html + html;
    },

    scheduleNext() {
      const delay = 2000 + Math.random() * 2000;
      setTimeout(() => {
        this.addRandomItem();
        this.render();
        this.scheduleNext();
      }, delay);
    }
  };

  // ========== ТОП ==========
  function renderTop() {
    const el = document.getElementById('top-table');
    if (!el) return;

    const medals = ['🥇', '🥈', '🥉'];
    
    el.innerHTML = TOP_PLAYERS.map((p, i) => `
      <div class="top-row ${i < 3 ? 'top-' + (i+1) : ''}">
        <span class="top-rank">${medals[i] || (i+1)}</span>
        <span class="top-name">${p.name}</span>
        <span class="top-profit">+${p.profit.toLocaleString('ru-RU')} ✦</span>
        <span class="top-fav">${p.favCase}</span>
      </div>
    `).join('');
  }

  // ========== FAQ ==========
  function setupFAQ() {
    document.querySelectorAll('.faq-question').forEach(btn => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        
        // Закрыть все
        document.querySelectorAll('.faq-question').forEach(b => {
          b.setAttribute('aria-expanded', 'false');
          b.nextElementSibling.style.maxHeight = '0';
        });
        
        // Открыть текущий (если был закрыт)
        if (!expanded) {
          btn.setAttribute('aria-expanded', 'true');
          const answer = btn.nextElementSibling;
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    });
  }

  // ========== АПГРЕЙД ==========
  function setupUpgrade() {
    const sourceSlot = document.getElementById('upgrade-source-slot');
    const targetsEl = document.getElementById('upgrade-targets');
    const goBtn = document.getElementById('upgrade-go');
    
    let selectedSource = null;
    let selectedTarget = null;

    // Заполнение целей
    const upgradeTargets = ITEMS.filter(i => i.price >= 50).sort((a, b) => a.price - b.price);
    
    targetsEl.innerHTML = upgradeTargets.map(item => `
      <div class="upgrade-target-item" data-id="${item.id}">
        <span>${item.emoji}</span>
        <span>${item.name}</span>
        <span style="color:var(--gold);margin-left:auto">${item.price} ✦</span>
      </div>
    `).join('');

    targetsEl.querySelectorAll('.upgrade-target-item').forEach(el => {
      el.addEventListener('click', () => {
        targetsEl.querySelectorAll('.upgrade-target-item').forEach(e => e.classList.remove('selected'));
        el.classList.add('selected');
        selectedTarget = upgradeTargets.find(i => i.id === el.dataset.id);
        updateUpgradeUI();
      });
    });

    // Клик по слоту источника — выбор из инвентаря
    sourceSlot.addEventListener('click', () => {
      const inventory = AppState.get('inventory') || [];
      if (inventory.length === 0) {
        showToast('Инвентарь пуст! Открой кейс.');
        return;
      }
      
      // Простой выбор — первый предмет
      selectedSource = inventory[0];
      sourceSlot.innerHTML = `<span style="font-size:32px">${selectedSource.emoji}</span><br><span style="font-size:12px">${selectedSource.name}</span><br><span style="font-size:11px;color:var(--gold)">${selectedSource.price} ✦</span>`;
      sourceSlot.classList.add('has-item');
      updateUpgradeUI();
    });

    function updateUpgradeUI() {
      if (selectedSource && selectedTarget) {
        const chance = Math.min(90, Math.max(5, Math.floor((selectedSource.price / selectedTarget.price) * 100)));
        document.getElementById('upgrade-chance').textContent = chance + '%';
        
        // SVG дуга
        const arc = document.getElementById('upgrade-arc');
        const dashoffset = 314 - (314 * chance / 100);
        arc.style.strokeDashoffset = dashoffset;
        
        // Показываем цель
        const targetSlot = document.getElementById('upgrade-target-slot');
        targetSlot.innerHTML = `<span style="font-size:32px">${selectedTarget.emoji}</span><br><span style="font-size:12px">${selectedTarget.name}</span><br><span style="font-size:11px;color:var(--gold)">${selectedTarget.price} ✦</span>`;
        targetSlot.classList.add('has-item');
        
        goBtn.disabled = false;
      }
    }

    goBtn.addEventListener('click', () => {
      if (!selectedSource || !selectedTarget) return;
      
      const chance = Math.min(90, Math.max(5, Math.floor((selectedSource.price / selectedTarget.price) * 100)));
      const roll = Math.random() * 100;
      
      goBtn.disabled = true;
      
      // Анимация круга
      const arc = document.getElementById('upgrade-arc');
      arc.style.transition = 'stroke-dashoffset 3s ease-out';
      arc.style.strokeDashoffset = '0';
      
      setTimeout(() => {
        arc.style.transition = 'none';
        
        if (roll <= chance) {
          // Успех
          AppState.removeFromInventory(selectedSource.id);
          AppState.addToInventory(selectedTarget);
          showToast(`🎉 Успех! ${selectedTarget.emoji} ${selectedTarget.name}`);
        } else {
          // Неудача
          AppState.removeFromInventory(selectedSource.id);
          showToast(`💔 Неудача... ${selectedSource.name} потерян`);
        }
        
        // Сброс
        selectedSource = null;
        selectedTarget = null;
        sourceSlot.innerHTML = '<span class="upgrade-empty">Выбери из инвентаря</span>';
        sourceSlot.classList.remove('has-item');
        document.getElementById('upgrade-target-slot').innerHTML = '<span class="upgrade-empty">Выбери цель</span>';
        document.getElementById('upgrade-target-slot').classList.remove('has-item');
        document.getElementById('upgrade-chance').textContent = '0%';
        arc.style.strokeDashoffset = '314';
        targetsEl.querySelectorAll('.upgrade-target-item').forEach(e => e.classList.remove('selected'));
        goBtn.disabled = true;
        
      }, 3000);
    });
  }

  // ========== ТОСТЫ ==========
  function showToast(message) {
    const container = document.getElementById('toasts-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3000);
  }

  // ========== PULSE ANIMATION ==========
  if (!document.getElementById('pulse-style')) {
    const style = document.createElement('style');
    style.id = 'pulse-style';
    style.textContent = `
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.2); }
      }
    `;
    document.head.appendChild(style);
  }

  return { init, showToast, updateInventoryUI, LiveFeed };
})();

// Запуск
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
