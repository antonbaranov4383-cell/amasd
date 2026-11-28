/**
 * Gifty Nifty — Мини-игры (Краш, Мины, Дуэль)
 */

const GamesModule = (function() {

  // ========== КРАШ (Комета) ==========
  const Crash = {
    canvas: null,
    ctx: null,
    state: 'idle', // idle, running, crashed
    multiplier: 1.00,
    crashPoint: 0,
    bet: 0,
    startTime: 0,
    animId: null,

    init() {
      this.canvas = document.getElementById('crash-canvas');
      this.ctx = this.canvas.getContext('2d');
      
      document.getElementById('crash-start').addEventListener('click', () => this.start());
      document.getElementById('crash-cashout').addEventListener('click', () => this.cashout());
      
      this.drawIdle();
      this.updatePlayers();
      setInterval(() => this.updatePlayers(), 5000);
    },

    updatePlayers() {
      const el = document.getElementById('crash-players');
      if (el) el.textContent = (Math.floor(Math.random() * 80) + 20) + ' играют';
    },

    drawIdle() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);
      
      // Сетка
      ctx.strokeStyle = 'rgba(90, 160, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = h - (h / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },

    start() {
      if (this.state === 'running') return;
      
      this.bet = parseInt(document.getElementById('crash-bet').value) || 50;
      
      if (this.bet < 10) { App.showToast('Минимальная ставка: 10 ✦'); return; }
      if (AppState.getBalance() < this.bet) { App.showToast('Недостаточно звёзд ✦'); return; }

      AppState.addBalance(-this.bet);
      
      this.state = 'running';
      this.multiplier = 1.00;
      this.crashPoint = 1 + Math.random() * Math.random() * 14; // 1.00 - 15.00
      this.startTime = performance.now();

      document.getElementById('crash-start').disabled = true;
      document.getElementById('crash-cashout').disabled = false;
      document.getElementById('crash-status').textContent = 'Летит... Забери вовремя!';

      this.animate();
    },

    animate() {
      if (this.state !== 'running') return;

      const elapsed = (performance.now() - this.startTime) / 1000;
      this.multiplier = Math.pow(1.07, elapsed * 5);

      if (this.multiplier >= this.crashPoint) {
        this.crash();
        return;
      }

      // Обновление UI
      document.getElementById('crash-multiplier').textContent = this.multiplier.toFixed(2) + 'x';
      document.getElementById('crash-multiplier').style.color = 
        this.multiplier > 5 ? '#ffc24b' : this.multiplier > 2 ? '#35c8f5' : '#eaf3ff';

      // Рисуем график
      this.drawGraph(elapsed);

      this.animId = requestAnimationFrame(() => this.animate());
    },

    drawGraph(elapsed) {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Сетка
      ctx.strokeStyle = 'rgba(90, 160, 255, 0.08)';
      for (let i = 0; i < 5; i++) {
        const y = h - (h / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Кривая
      ctx.beginPath();
      ctx.moveTo(0, h);
      
      const steps = Math.min(elapsed * 30, 200);
      for (let i = 0; i <= steps; i++) {
        const t = (i / 30);
        const m = Math.pow(1.07, t * 5);
        const x = (i / steps) * w * 0.8 + w * 0.1;
        const y = h - ((m - 1) / (this.crashPoint - 1)) * h * 0.8;
        ctx.lineTo(x, Math.max(10, y));
      }
      
      ctx.strokeStyle = '#35c8f5';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#35c8f5';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Комета (точка на конце)
      const lastX = w * 0.9;
      const lastY = h - ((this.multiplier - 1) / (this.crashPoint - 1)) * h * 0.8;
      
      ctx.beginPath();
      ctx.arc(lastX, Math.max(10, lastY), 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffc24b';
      ctx.shadowColor = '#ffc24b';
      ctx.shadowBlur = 15;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Хвост кометы
      ctx.beginPath();
      ctx.moveTo(lastX, Math.max(10, lastY));
      ctx.lineTo(lastX - 30, Math.max(20, lastY + 10));
      ctx.strokeStyle = 'rgba(255, 194, 75, 0.4)';
      ctx.lineWidth = 3;
      ctx.stroke();
    },

    cashout() {
      if (this.state !== 'running') return;
      
      const winnings = Math.floor(this.bet * this.multiplier);
      AppState.addBalance(winnings);
      App.showToast(`+${winnings} ✦ (${this.multiplier.toFixed(2)}x)!`);
      
      this.state = 'idle';
      cancelAnimationFrame(this.animId);
      document.getElementById('crash-start').disabled = false;
      document.getElementById('crash-cashout').disabled = true;
      document.getElementById('crash-status').textContent = `Забрал ${winnings} ✦!`;
      
      setTimeout(() => {
        document.getElementById('crash-status').textContent = 'Сделай ставку';
        this.drawIdle();
        document.getElementById('crash-multiplier').textContent = '1.00x';
      }, 2000);
    },

    crash() {
      this.state = 'crashed';
      cancelAnimationFrame(this.animId);
      
      document.getElementById('crash-multiplier').textContent = this.crashPoint.toFixed(2) + 'x';
      document.getElementById('crash-multiplier').style.color = '#ff4444';
      document.getElementById('crash-status').textContent = `💥 Взрыв на ${this.crashPoint.toFixed(2)}x`;
      document.getElementById('crash-start').disabled = false;
      document.getElementById('crash-cashout').disabled = true;

      // Тряска карточки
      const card = document.getElementById('game-crash-card');
      card.style.animation = 'shake 0.5s ease';
      setTimeout(() => card.style.animation = '', 500);

      App.showToast(`Взрыв! -${this.bet} ✦`);

      setTimeout(() => {
        document.getElementById('crash-status').textContent = 'Сделай ставку';
        document.getElementById('crash-multiplier').textContent = '1.00x';
        document.getElementById('crash-multiplier').style.color = '#35c8f5';
        this.drawIdle();
        this.state = 'idle';
      }, 2500);
    }
  };

  // ========== МИНЫ (Созвездие) ==========
  const Mines = {
    state: 'idle',
    bet: 0,
    mineCount: 5,
    field: [],
    revealed: 0,
    multiplier: 1.00,

    init() {
      document.getElementById('mines-start').addEventListener('click', () => this.start());
      document.getElementById('mines-cashout').addEventListener('click', () => this.cashout());
      this.renderField();
      this.updatePlayers();
      setInterval(() => this.updatePlayers(), 5000);
    },

    updatePlayers() {
      const el = document.getElementById('mines-players');
      if (el) el.textContent = (Math.floor(Math.random() * 60) + 15) + ' играют';
    },

    renderField() {
      const field = document.getElementById('mines-field');
      field.innerHTML = '';
      
      for (let i = 0; i < 25; i++) {
        const cell = document.createElement('div');
        cell.className = 'mine-cell';
        cell.dataset.idx = i;
        cell.textContent = '?';
        cell.addEventListener('click', () => this.revealCell(i));
        field.appendChild(cell);
      }
    },

    start() {
      if (this.state === 'playing') return;
      
      this.bet = parseInt(document.getElementById('mines-bet').value) || 50;
      this.mineCount = parseInt(document.getElementById('mines-count').value) || 5;
      
      if (this.bet < 10) { App.showToast('Минимальная ставка: 10 ✦'); return; }
      if (AppState.getBalance() < this.bet) { App.showToast('Недостаточно звёзд ✦'); return; }

      AppState.addBalance(-this.bet);
      
      this.state = 'playing';
      this.revealed = 0;
      this.multiplier = 1.00;

      // Генерация мин
      this.field = new Array(25).fill(false);
      let placed = 0;
      while (placed < this.mineCount) {
        const idx = Math.floor(Math.random() * 25);
        if (!this.field[idx]) {
          this.field[idx] = true;
          placed++;
        }
      }

      this.renderField();
      document.getElementById('mines-start').disabled = true;
      document.getElementById('mines-cashout').disabled = false;
      document.getElementById('mines-multiplier').textContent = '1.00x';
      document.getElementById('mines-status').textContent = 'Открывай звёзды!';
    },

    revealCell(idx) {
      if (this.state !== 'playing') return;
      
      const cells = document.querySelectorAll('.mine-cell');
      const cell = cells[idx];
      if (cell.classList.contains('revealed')) return;

      cell.classList.add('revealed');

      if (this.field[idx]) {
        // Мина!
        cell.classList.add('bomb');
        cell.textContent = '💣';
        this.gameOver();
      } else {
        // Звезда
        cell.classList.add('star');
        cell.textContent = '⭐';
        this.revealed++;
        
        // Расчёт множителя
        const safeTotal = 25 - this.mineCount;
        const safeRevealed = this.revealed;
        let mult = 1;
        for (let i = 0; i < safeRevealed; i++) {
          mult *= (25 - i) / (safeTotal - i);
        }
        this.multiplier = Math.max(1, mult * 0.97); // House edge 3%
        
        document.getElementById('mines-multiplier').textContent = this.multiplier.toFixed(2) + 'x';
        document.getElementById('mines-status').textContent = `Открыто: ${this.revealed}/${safeTotal}`;
      }
    },

    cashout() {
      if (this.state !== 'playing') return;
      if (this.revealed === 0) { App.showToast('Открой хотя бы одну звезду!'); return; }
      
      const winnings = Math.floor(this.bet * this.multiplier);
      AppState.addBalance(winnings);
      App.showToast(`+${winnings} ✦ (${this.multiplier.toFixed(2)}x)!`);
      
      this.endGame();
    },

    gameOver() {
      // Показать все мины
      const cells = document.querySelectorAll('.mine-cell');
      this.field.forEach((isMine, idx) => {
        if (isMine && !cells[idx].classList.contains('revealed')) {
          cells[idx].classList.add('revealed', 'bomb');
          cells[idx].textContent = '💣';
        }
      });

      App.showToast(`💣 Мина! -${this.bet} ✦`);
      document.getElementById('mines-status').textContent = 'Взрыв!';
      
      setTimeout(() => this.endGame(), 1500);
    },

    endGame() {
      this.state = 'idle';
      document.getElementById('mines-start').disabled = false;
      document.getElementById('mines-cashout').disabled = true;
      
      setTimeout(() => {
        this.renderField();
        document.getElementById('mines-multiplier').textContent = '1.00x';
        document.getElementById('mines-status').textContent = 'Выбери ставку';
      }, 1000);
    }
  };

  // ========== ДУЭЛЬ ==========
  const Duel = {
    state: 'idle',
    bet: 0,

    init() {
      document.getElementById('duel-start').addEventListener('click', () => this.start());
      this.updatePlayers();
      setInterval(() => this.updatePlayers(), 5000);
    },

    updatePlayers() {
      const el = document.getElementById('duel-players');
      if (el) el.textContent = (Math.floor(Math.random() * 40) + 10) + ' играют';
    },

    start() {
      if (this.state === 'running') return;
      
      this.bet = parseInt(document.getElementById('duel-bet').value) || 50;
      
      if (this.bet < 10) { App.showToast('Минимальная ставка: 10 ✦'); return; }
      if (AppState.getBalance() < this.bet) { App.showToast('Недостаточно звёзд ✦'); return; }

      AppState.addBalance(-this.bet);
      this.state = 'running';

      // Случайный бот
      const botName = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
      document.getElementById('duel-bot-name').textContent = botName;
      document.getElementById('duel-result').textContent = '⏳ Дуэль началась...';
      document.getElementById('duel-start').disabled = true;

      // Анимация рулетки
      const arena = document.getElementById('duel-arena');
      arena.style.animation = 'shake 0.3s ease infinite';

      // Результат через 3 секунды
      setTimeout(() => {
        arena.style.animation = '';
        const playerWins = Math.random() < 0.5;
        const result = document.getElementById('duel-result');

        if (playerWins) {
          const winnings = this.bet * 2;
          AppState.addBalance(winnings);
          result.innerHTML = `<span style="color:#35c8f5">🎉 Победа! +${winnings} ✦</span>`;
          App.showToast(`Победа в дуэли! +${winnings} ✦`);
        } else {
          result.innerHTML = `<span style="color:#ff4444">💀 Поражение! -${this.bet} ✦</span>`;
          App.showToast(`Поражение в дуэли... -${this.bet} ✦`);
        }

        this.state = 'idle';
        document.getElementById('duel-start').disabled = false;
      }, 3000);
    }
  };

  // Shake animation
  if (!document.getElementById('shake-style')) {
    const style = document.createElement('style');
    style.id = 'shake-style';
    style.textContent = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
      }
    `;
    document.head.appendChild(style);
  }

  function init() {
    Crash.init();
    Mines.init();
    Duel.init();
  }

  return { init };
})();
