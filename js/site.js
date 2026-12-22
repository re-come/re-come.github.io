/* 株式会社Re.come — 共通の動き */
(function () {
  'use strict';
  window.__siteReady = true;
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- メニュー（スマホ：ピルが広がる） ---------- */
  var nav = document.querySelector('.pill-nav');
  var toggle = document.querySelector('.nav-toggle');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    var label = toggle.querySelector('span');
    if (label) label.textContent = open ? 'Close' : 'Menu';
  }
  if (nav && toggle) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
  }

  /* ---------- ページの切り替え（黄・黒・黄が重なって、ロゴで覆う） ---------- */
  if (!reduce) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var url;
      try { url = new URL(a.getAttribute('href'), location.href); } catch (_) { return; }
      if (url.origin !== location.origin) return;                                    // ほかのサイト・メール
      if (url.pathname === location.pathname && url.search === location.search) return; // 同じページの中の移動
      if (/\.[a-z0-9]+$/i.test(url.pathname) && !/\.html?$/i.test(url.pathname)) return; // 画像・PDF など
      e.preventDefault();
      try { sessionStorage.setItem('pt', '1'); } catch (_) {}
      root.classList.remove('pt-in');
      void root.offsetWidth;
      root.classList.add('pt-out');
      setTimeout(function () { location.href = url.href; }, 760);
    });
    // 「戻る」でページが保存から戻ったとき、覆いを外す
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) root.classList.remove('pt-out', 'pt-in');
    });
  }

  /* ---------- ふわっと出る ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 写真の帯（切れ目なく流すため、同じ写真を後ろにもう一組） ---------- */
  var track = document.querySelector('.strip-track');
  if (track) {
    Array.prototype.slice.call(track.children).forEach(function (f) {
      var c = f.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      var img = c.querySelector('img'); if (img) img.alt = '';
      track.appendChild(c);
    });
  }

  /* ---------- 下層の写真：タイムコードがスクロールで進む ---------- */
  var tcs = document.querySelectorAll('.vfx-tc');
  if (tcs.length) {
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      var fr = Math.floor((window.pageYOffset || 0) * .45);
      var t = '00:' + p2(Math.floor(fr / 1440) % 60) + ':' + p2(Math.floor(fr / 24) % 60) + ':' + p2(fr % 24);
      for (var i = 0; i < tcs.length; i++) tcs[i].textContent = t;
    };
    var tcWait = false;
    window.addEventListener('scroll', function () {
      if (!tcWait) { tcWait = true; requestAnimationFrame(function () { tcWait = false; tick(); }); }
    }, { passive: true });
    tick();
  }

  /* ---------- 数字：見えたら 0 から数え上がる ---------- */
  var nums = document.querySelectorAll('.stat .num');
  if (nums.length && 'IntersectionObserver' in window && !reduce) {
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        nio.unobserve(en.target);
        var el = en.target, goal = parseInt(el.textContent.replace(/[^0-9]/g, ''), 10), t0 = null;
        if (!goal) return;
        var last = el.textContent;
        function step(ts) {
          if (t0 === null) t0 = ts;
          var k = Math.min(1, (ts - t0) / 1400), e = 1 - Math.pow(1 - k, 4);
          el.textContent = k < 1 ? Math.round(goal * e).toLocaleString('en-US') : last;
          if (k < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    nums.forEach(function (el) { nio.observe(el); });
  }

  /* ---------- 冒頭：「.」がレンズになって映像の中へ ---------- */
  var hero = document.querySelector('.hero');
  var video = document.querySelector('.hero-video');
  if (!hero) return;

  if (!root.classList.contains('motion')) {
    if (video && !reduce) { video.autoplay = true; video.play && video.play().catch(function () {}); }
    return;
  }

  var stage = hero.querySelector('.hero-stage');
  var mark = hero.querySelector('.mark');
  var L = hero.querySelector('.mark-l');
  var R = hero.querySelector('.mark-r');
  var dot = hero.querySelector('.mark-point');
  var label = hero.querySelector('.hero-label');
  var lead = hero.querySelector('.hero-lead');
  var film = hero.querySelector('.hero-film');
  var vf = hero.querySelector('.vf');
  var tc = hero.querySelector('.vf-tc');
  var caps = hero.querySelectorAll('.cap');
  var steps = hero.querySelectorAll('.hero-steps li');
  var hint = hero.querySelector('.hero-hint');
  var hints = ['Scroll — レンズの中へ', 'Keep going — 映像の中へ', 'Three businesses — 3つの事業へ'];

  var base = null;      // 動かす前の点の位置
  var lastW = 0;
  var playing = false;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function measure() {
    mark.style.transform = ''; L.style.transform = ''; R.style.transform = '';
    var s = stage.getBoundingClientRect();
    var r = dot.getBoundingClientRect();
    base = { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, r: r.width / 2 };
    lastW = window.innerWidth;
  }

  function progress() {
    var rect = hero.getBoundingClientRect();
    var total = hero.offsetHeight - stage.offsetHeight;
    return total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
  }

  function render() {
    if (!base) measure();
    var p = progress();
    var W = stage.clientWidth, H = stage.clientHeight;

    // 文字が左右へ割れ、点が画面の真ん中へ寄っていく
    var a = ease(seg(p, .06, .46));
    var tx = (W / 2 - base.x) * a, ty = (H / 2 - base.y) * a;
    mark.style.transform = 'translate(' + tx + 'px,' + (ty) + 'px) translateY(' + (window.innerWidth < 768 ? -62 : -58) + '%)';
    L.style.transform = 'translateX(' + (-a * 70) + 'vw)';
    R.style.transform = 'translateX(' + (a * 70) + 'vw)';
    L.style.opacity = R.style.opacity = String(1 - seg(p, .1, .34));
    var f = 1 - seg(p, .02, .14);
    label.style.opacity = lead.style.opacity = String(f);

    // 点＝レンズ。中に映像が見え、画面いっぱいまで広がる
    var cx = base.x + tx, cy = base.y + ty;
    var full = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 4;
    var z = seg(p, .12, .5);
    var rad = base.r + (full - base.r) * Math.pow(z, 2.4);
    var show = seg(p, .05, .12);
    film.style.opacity = String(show);

    // 終わりぎわ：映像が角の丸い画面に縮んで、次の章へ
    var out = ease(seg(p, .86, 1));
    if (out > 0) {
      var ix = out * Math.min(W * .1, 120), iy = out * Math.min(H * .14, 140);
      film.style.clipPath = film.style.webkitClipPath = 'inset(' + iy + 'px ' + ix + 'px round ' + (out * 28) + 'px)';
    } else {
      film.style.clipPath = film.style.webkitClipPath = 'circle(' + rad + 'px at ' + cx + 'px ' + cy + 'px)';
    }

    // ファインダーの表示・言葉・タイムコード
    vf.style.opacity = String(seg(p, .5, .56) * (1 - seg(p, .88, .96)));
    var active = p < .55 ? -1 : p < .66 ? 0 : p < .77 ? 1 : p < .92 ? 2 : -1;
    for (var i = 0; i < caps.length; i++) caps[i].classList.toggle('is-on', i === active);
    var fr = Math.floor(p * 24 * 42);
    tc.textContent = '00:' + pad(Math.floor(fr / 1440) % 60) + ':' + pad(Math.floor(fr / 24) % 60) + ':' + pad(fr % 24);

    // 下の「いまどこ」表示
    var st = p < .42 ? 0 : p < .88 ? 1 : 2;
    for (var j = 0; j < steps.length; j++) steps[j].classList.toggle('is-on', j === st);
    if (hint) hint.textContent = hints[st];

    // 見えているときだけ映像を再生
    var want = show > 0 && p < 1;
    if (video && want !== playing) {
      playing = want;
      if (want) { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); } else video.pause();
    }
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; render(); }); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (window.innerWidth !== lastW) base = null; // スマホのアドレスバーの出入りでは測り直さない
    onScroll();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { base = null; render(); });
  window.addEventListener('load', function () { base = null; render(); });
  render();
})();
