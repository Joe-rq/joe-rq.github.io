(function () {
  var btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });
  }

  // 动态效果暂停开关（信号校准画布 + 跑马灯），纯渐进增强
  var motionBtn = document.getElementById('motion-toggle');
  if (motionBtn) {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      document.body.classList.add('motion-paused');
      motionBtn.textContent = '恢复动态';
      motionBtn.setAttribute('aria-pressed', 'true');
    }
    motionBtn.addEventListener('click', function () {
      var paused = document.body.classList.toggle('motion-paused');
      motionBtn.textContent = paused ? '恢复动态' : '暂停动态';
      motionBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    });
  }

  initCalibScope();
  initLightbox();

  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 导航当前区块高亮：按滚动位置计算，滚回首屏/方法论区时清除高亮
  (function initNavSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[data-nav]'));
    if (!links.length) return;
    var targets = links
      .map(function (a) { return { a: a, el: document.getElementById(a.getAttribute('data-nav')) }; })
      .filter(function (x) { return x.el; });
    var ticking = false;

    function update() {
      ticking = false;
      var lineY = 110; // 吸顶头 64px 下方留出判定余量
      var activeId = null;
      for (var i = 0; i < targets.length; i++) {
        var r = targets[i].el.getBoundingClientRect();
        if (r.top <= lineY) activeId = targets[i].el.id;
      }
      var lastEl = targets[targets.length - 1].el;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80 ||
          lastEl.getBoundingClientRect().top <= window.innerHeight * 0.5) {
        activeId = lastEl.id;
      }
      targets.forEach(function (t) {
        var on = t.el.id === activeId;
        t.a.classList.toggle('active', on);
        if (on) t.a.setAttribute('aria-current', 'location');
        else t.a.removeAttribute('aria-current');
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  })();
})();

// 实验图点击全屏放大查看（原生 dialog，支持 Esc / 点遮罩 / 按钮关闭）
function initLightbox() {
  var dialog = document.getElementById('img-dialog');
  if (!dialog || !dialog.showModal) return;
  var imgEl = document.getElementById('lightbox-img');
  var capEl = document.getElementById('lightbox-cap');
  var linkEl = document.getElementById('lightbox-link');
  var closeBtn = dialog.querySelector('.lightbox-close');

  Array.prototype.forEach.call(document.querySelectorAll('a.visual-img'), function (trigger) {
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      var innerImg = trigger.querySelector('img');
      var src = innerImg ? innerImg.getAttribute('src') : '';
      imgEl.src = src;
      imgEl.alt = innerImg ? innerImg.alt : '';
      var capText = document.getElementById('lightbox-cap-text');
      if (capText) capText.textContent = trigger.getAttribute('data-caption') || '';
      linkEl.href = trigger.getAttribute('data-repo') || trigger.getAttribute('href');
      dialog.showModal();
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });
}

// 首屏「信号校准」示波器动画：原始噪声波穿过校准门后收敛为稳定基线与置信包络
function initCalibScope() {
  var canvas = document.getElementById('calib-canvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var simTime = 1.8;
  var rafId = null;
  var lastTs = 0;
  var inView = true;

  function isPaused() {
    return document.body.classList.contains('motion-paused');
  }

  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || 320;
    var h = canvas.clientHeight || 260;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    var dark = isDark();
    var w = canvas.clientWidth || 320;
    var h = canvas.clientHeight || 260;
    var t = simTime;
    var cy = h * 0.54;
    var gx1 = w * 0.29, gx2 = w * 0.50;

    ctx.clearRect(0, 0, w, h);

    // 示波器刻度网格
    ctx.strokeStyle = dark ? 'rgba(240,238,230,0.06)' : 'rgba(20,38,43,0.065)';
    ctx.lineWidth = 1;
    for (var y = 42; y < h - 24; y += 30) {
      ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(w - 12, y); ctx.stroke();
    }
    for (var x = 28; x < w - 12; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 36); ctx.lineTo(x, h - 26); ctx.stroke();
    }

    // 校准门光带与边界虚线
    var grad = ctx.createLinearGradient(gx1, 0, gx2, 0);
    grad.addColorStop(0, 'rgba(105,200,189,0.04)');
    grad.addColorStop(0.5, dark ? 'rgba(105,200,189,0.14)' : 'rgba(105,200,189,0.20)');
    grad.addColorStop(1, 'rgba(105,200,189,0.04)');
    ctx.fillStyle = grad;
    ctx.fillRect(gx1, 34, gx2 - gx1, h - 64);

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = dark ? 'rgba(105,200,189,0.45)' : 'rgba(44,124,114,0.5)';
    [gx1, gx2].forEach(function (vx) {
      ctx.beginPath(); ctx.moveTo(vx, 34); ctx.lineTo(vx, h - 30); ctx.stroke();
    });
    ctx.setLineDash([]);

    function ampAt(x) {
      var p = Math.max(0, Math.min(1, (x - gx1) / (gx2 - gx1)));
      var s = p * p * (3 - 2 * p);
      return (1 - s) * (h * 0.25) + s * (h * 0.026);
    }
    function waveY(x) {
      var noise = Math.sin(x * 0.11 + t * 2.6) * 0.45 + Math.sin(x * 0.27 - t * 4.1) * 0.3 + Math.sin(x * 0.53 + t * 6.3) * 0.25;
      var clean = Math.sin(x * 0.022 + t * 1.5) * 0.8;
      var p = Math.max(0, Math.min(1, (x - gx1) / (gx2 - gx1)));
      var s = p * p * (3 - 2 * p);
      return cy + ((1 - s) * noise + s * clean) * ampAt(x);
    }

    // 校准后置信包络带
    ctx.fillStyle = dark ? 'rgba(105,200,189,0.14)' : 'rgba(44,124,114,0.12)';
    ctx.beginPath();
    for (var ex = gx2; ex <= w - 12; ex += 2) ctx.lineTo(ex, waveY(ex) - h * 0.034);
    for (var ex2 = w - 12; ex2 >= gx2; ex2 -= 2) ctx.lineTo(ex2, waveY(ex2) + h * 0.034);
    ctx.closePath();
    ctx.fill();

    // 零位参考虚线
    ctx.strokeStyle = dark ? 'rgba(240,238,230,0.18)' : 'rgba(20,38,43,0.2)';
    ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.moveTo(12, cy); ctx.lineTo(w - 12, cy); ctx.stroke();
    ctx.setLineDash([]);

    // 主信号曲线：一条路径 + 渐变描边（由 240+ 次 stroke 降为 1 次）
    var noiseCol = dark ? '#f09276' : '#c95337';
    var cleanCol = dark ? '#69c8bd' : '#2c7c72';
    var lineGrad = ctx.createLinearGradient(12, 0, w - 12, 0);
    var pSplit = (gx1 + (gx2 - gx1) * 0.4 - 12) / (w - 24);
    lineGrad.addColorStop(0, noiseCol);
    lineGrad.addColorStop(Math.max(0.01, pSplit - 0.06), noiseCol);
    lineGrad.addColorStop(Math.min(0.99, pSplit + 0.06), cleanCol);
    lineGrad.addColorStop(1, cleanCol);
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (var px = 12; px <= w - 12; px += 2) {
      var py = waveY(px);
      if (px === 12) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 收敛侧扫描光点与光晕
    var sx = gx2 + 6 + ((t * 64) % Math.max(10, (w - 12) - (gx2 + 6)));
    ctx.fillStyle = dark ? 'rgba(105,200,189,0.16)' : 'rgba(44,124,114,0.14)';
    ctx.beginPath(); ctx.arc(sx, waveY(sx), 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = cleanCol;
    ctx.beginPath(); ctx.arc(sx, waveY(sx), 4.2, 0, Math.PI * 2); ctx.fill();

    // 顶部标注（自适应对齐）
    ctx.font = '600 11px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = noiseCol;
    ctx.fillText('原始输出', 13, 21);

    ctx.textAlign = 'center';
    ctx.fillStyle = dark ? '#69c8bd' : '#2c7c72';
    ctx.fillText('校准门', (gx1 + gx2) / 2, 21);

    ctx.textAlign = 'right';
    ctx.fillText('收敛结论 · 置信包络', w - 13, 21);

    // 底部时间轴刻度与口径说明
    ctx.strokeStyle = dark ? 'rgba(240,238,230,0.25)' : 'rgba(20,38,43,0.25)';
    ctx.beginPath(); ctx.moveTo(12, h - 28); ctx.lineTo(w - 12, h - 28); ctx.stroke();
    for (var tx = 16; tx < w - 12; tx += 18) {
      var tall = (Math.round((tx - 16) / 18) % 3 === 0) ? 5 : 2.5;
      ctx.beginPath(); ctx.moveTo(tx, h - 28); ctx.lineTo(tx, h - 28 + tall); ctx.stroke();
    }

    ctx.font = '10.5px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = dark ? 'rgba(240,238,230,0.72)' : 'rgba(20,38,43,0.7)';
    ctx.fillText('视觉隐喻示意 · 非实测曲线', 13, h - 10);
    ctx.textAlign = 'right';
    ctx.fillText(w > 300 ? 'CALIBRATE → CONVERGE' : 'CALIBRATE', w - 13, h - 10);
  }

  function tick(ts) {
    if (isPaused() || !inView) {
      rafId = null;
      lastTs = 0;
      draw();
      return;
    }
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    simTime += dt;
    draw();
    rafId = requestAnimationFrame(tick);
  }

  function syncRunState() {
    if (isPaused()) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      lastTs = 0;
      draw();
    } else if (!rafId && inView) {
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  resize();
  syncRunState();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        inView = entry.isIntersecting;
        if (!inView && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
          lastTs = 0;
        } else if (inView) {
          syncRunState();
        }
      });
    }, { threshold: 0.02 }).observe(canvas);
  }

  if (window.ResizeObserver) {
    new ResizeObserver(function () { resize(); }).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  // 监听暂停开关与主题切换，使静态帧也能即时响应
  new MutationObserver(function () { syncRunState(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
