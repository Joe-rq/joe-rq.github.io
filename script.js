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

  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 导航当前区块高亮（纯增强，禁用 JS 不影响任何内容与链接）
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
