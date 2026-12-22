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

  // 动态效果暂停开关（轨道装置 + 跑马灯），纯渐进增强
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

  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 导航当前区块高亮
  if ('IntersectionObserver' in window) {
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[data-nav]'));
    var targets = links
      .map(function (a) { return document.getElementById(a.getAttribute('data-nav')); })
      .filter(Boolean);

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('data-nav') === entry.target.id);
          });
        }
      });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });

    targets.forEach(function (t) { observer.observe(t); });
  }
})();
