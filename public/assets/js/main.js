/* ちゃいるどりいむ MayMay — site script (no dependencies) */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll reveal (.cd-reveal → .is-in) ---------- */
  root.classList.add('cd-js');
  var reveals = document.querySelectorAll('.cd-reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Mobile menu ---------- */
  var menu = document.getElementById('m-menu');
  var openers = document.querySelectorAll('[data-menu-open]');
  var lastFocus = null;
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('is-locked', open);
    openers.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (open) {
      lastFocus = document.activeElement;
      var close = menu.querySelector('[data-menu-close]');
      if (close) close.focus();
    } else if (lastFocus) {
      lastFocus.focus();
    }
  }
  openers.forEach(function (b) { b.addEventListener('click', function () { setMenu(true); }); });
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('[data-menu-close]') || e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ---------- Tabs (survey) : [role=tablist] with aria-controls ---------- */
  document.querySelectorAll('[role=tablist][data-tabs]').forEach(function (list) {
    list.addEventListener('click', function (e) {
      var tab = e.target.closest('[role=tab]');
      if (!tab) return;
      list.querySelectorAll('[role=tab]').forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    });
  });

  /* ---------- Category filter (blog list) : [data-filter] buttons, [data-cat] items ---------- */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var target = document.querySelector(group.getAttribute('data-filter-group'));
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn || !target) return;
      var cat = btn.getAttribute('data-filter');
      group.querySelectorAll('[data-filter]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      target.querySelectorAll('[data-cat]').forEach(function (item) {
        item.hidden = cat !== 'all' && item.getAttribute('data-cat') !== cat;
      });
    });
  });

  /* ---------- Swipe hint dots (top page support cards) ---------- */
  document.querySelectorAll('.tp-scroll').forEach(function (track) {
    var hint = track.nextElementSibling;
    if (!hint || !hint.classList.contains('tp-hint')) return;
    var dots = hint.querySelectorAll('i');
    track.addEventListener('scroll', function () {
      var first = track.firstElementChild;
      if (!first) return;
      var i = Math.round(track.scrollLeft / (first.offsetWidth + 14));
      dots.forEach(function (d, n) { d.classList.toggle('is-active', n === i); });
    }, { passive: true });
  });

  /* ---------- 折りたたみ（details）へのページ内リンク：開いてから移動 ---------- */
  function openDetailsFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  window.addEventListener('hashchange', openDetailsFromHash);
  openDetailsFromHash();
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === location.hash) openDetailsFromHash();
  });

  /* ---------- Instagram 公式埋め込み：data-ig-posts に投稿URL（空白区切り）があれば差し替え ---------- */
  document.querySelectorAll('[data-ig-posts]').forEach(function (box) {
    var urls = box.getAttribute('data-ig-posts').split(/\s+/).filter(Boolean);
    if (!urls.length) return;
    box.innerHTML = urls.map(function (u) {
      return '<blockquote class="instagram-media" data-instgrm-permalink="' + u + '" data-instgrm-version="14"><a href="' + u + '" target="_blank" rel="noopener">Instagram で見る</a></blockquote>';
    }).join('');
    box.classList.add('is-embed');
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.instagram.com/embed.js';
    document.body.appendChild(s);
  });

  /* ---------- Page-top button ---------- */
  var top = document.querySelector('.cd-pagetop');
  if (top) {
    var onScroll = function () { top.classList.toggle('is-shown', window.scrollY > 600); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Forms: no backend yet ---------- */
  document.querySelectorAll('form[data-placeholder-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      alert('送信機能は準備中です。お手数ですがお電話（06-6390-3715）でお問い合わせください。');
    });
  });
})();
