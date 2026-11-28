/**
 * Gifty Nifty — Звёздный фон (Canvas)
 * 3 слоя звёзд с параллаксом, падающие звёзды, туманности
 */

(function() {
  const canvas = document.getElementById('stars-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height, dpr;
  let mouseX = 0, mouseY = 0;
  let stars = [];
  let shootingStars = [];
  let nebulae = [];
  let animId;
  let isVisible = true;

  // Reduced motion check
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initStars() {
    stars = [];
    const count = Math.min(250, Math.floor(width * height / 5000));
    
    for (let i = 0; i < count; i++) {
      const layer = Math.random() < 0.3 ? 0 : Math.random() < 0.6 ? 1 : 2;
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: [0.5, 1.2, 2][layer] + Math.random() * 0.5,
        layer: layer,
        speed: [0.02, 0.05, 0.1][layer],
        twinkleSpeed: 0.5 + Math.random() * 2,
        twinkleOffset: Math.random() * Math.PI * 2,
        alpha: 0.3 + Math.random() * 0.7
      });
    }
  }

  function initNebulae() {
    nebulae = [
      { x: width * 0.2, y: height * 0.3, radius: 200, color: 'rgba(47, 123, 255, 0.03)', dx: 0.1, dy: 0.05 },
      { x: width * 0.7, y: height * 0.6, radius: 250, color: 'rgba(124, 92, 255, 0.025)', dx: -0.08, dy: 0.06 },
      { x: width * 0.5, y: height * 0.8, radius: 180, color: 'rgba(53, 200, 245, 0.02)', dx: 0.06, dy: -0.04 }
    ];
  }

  function spawnShootingStar() {
    if (shootingStars.length >= 2) return;
    
    const startX = Math.random() * width;
    const startY = Math.random() * height * 0.5;
    const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.5;
    const speed = 4 + Math.random() * 4;
    
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.008 + Math.random() * 0.008,
      length: 40 + Math.random() * 60
    });
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);

    // Туманности
    for (const n of nebulae) {
      n.x += n.dx;
      n.y += n.dy;
      if (n.x < -n.radius || n.x > width + n.radius) n.dx *= -1;
      if (n.y < -n.radius || n.y > height + n.radius) n.dy *= -1;
      
      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius);
      grad.addColorStop(0, n.color);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(n.x - n.radius, n.y - n.radius, n.radius * 2, n.radius * 2);
    }

    // Звёзды с параллаксом
    const parallaxX = (mouseX - width / 2) / width;
    const parallaxY = (mouseY - height / 2) / height;

    for (const star of stars) {
      const px = star.x + parallaxX * star.speed * 50;
      const py = star.y + parallaxY * star.speed * 50;
      
      const twinkle = Math.sin(time * 0.001 * star.twinkleSpeed + star.twinkleOffset);
      const alpha = star.alpha * (0.6 + twinkle * 0.4);
      
      ctx.beginPath();
      ctx.arc(px, py, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(234, 243, 255, ${alpha})`;
      ctx.fill();
    }

    // Падающие звёзды
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.decay;

      if (s.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }

      const tailX = s.x - s.vx * s.length * 0.3;
      const tailY = s.y - s.vy * s.length * 0.3;

      const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
      grad.addColorStop(0, `rgba(53, 200, 245, 0)`);
      grad.addColorStop(1, `rgba(234, 243, 255, ${s.life})`);

      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(s.x, s.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Голова звезды
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${s.life})`;
      ctx.fill();
    }

    // Горизонт (силуэт города)
    drawCityline();

    animId = requestAnimationFrame(draw);
  }

  function drawCityline() {
    ctx.fillStyle = 'rgba(5, 11, 26, 0.95)';
    ctx.beginPath();
    ctx.moveTo(0, height);

    const buildingCount = Math.floor(width / 30);
    let x = 0;
    for (let i = 0; i < buildingCount; i++) {
      const bw = 15 + Math.random() * 25;
      const bh = 10 + Math.random() * 40;
      ctx.lineTo(x, height - bh);
      ctx.lineTo(x + bw, height - bh);
      x += bw + Math.random() * 5;
    }

    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.globalAlpha = 0.06;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Падающие звёзды — случайный интервал
  let nextShootingStar = 0;
  function checkShootingStar(time) {
    if (time > nextShootingStar) {
      spawnShootingStar();
      nextShootingStar = time + 4000 + Math.random() * 5000;
    }
    requestAnimationFrame(checkShootingStar);
  }

  // Event listeners
  window.addEventListener('resize', () => {
    resize();
    initStars();
    initNebulae();
  });

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isVisible = false;
      cancelAnimationFrame(animId);
    } else {
      isVisible = true;
      animId = requestAnimationFrame(draw);
    }
  });

  // Init
  resize();
  initStars();
  initNebulae();
  animId = requestAnimationFrame(draw);
  requestAnimationFrame(checkShootingStar);
})();
