/* ==========================================================================
   AI Final - app behaviour
   sidebar drawer · content search · progress · MCQs · english mode
   ========================================================================== */
(function () {
  'use strict';

  var LS_MARKS = 'aifinal.v1.marks';
  var LS_EN = 'aifinal.v1.en';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- storage ---------------- */
  function readJSON(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------------- sidebar ---------------- */
  var sidebar = $('#sidebar'), scrim = $('#scrim'), menuBtn = $('#menuBtn');

  function setDrawer(open) {
    if (!sidebar) return;
    sidebar.classList.toggle('open', open);
    document.body.classList.toggle('drawer-open', open);
    if (scrim) scrim.classList.toggle('on', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open && window.innerWidth < 981 ? 'hidden' : '';
  }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    setDrawer(!sidebar.classList.contains('open'));
  });
  if (scrim) scrim.addEventListener('click', function () { setDrawer(false); });
  $$('#sidebar a').forEach(function (a) {
    a.addEventListener('click', function () { if (window.innerWidth < 981) setDrawer(false); });
  });

  /* ---------------- search ---------------- */
  var searchWrap = $('#searchWrap'), searchInput = $('#searchInput'),
      searchResults = $('#searchResults'), searchBtn = $('#searchBtn');

  function norm(s) {
    return (s || '')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')      // tashkeel + tatweel
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLowerCase();
  }
  function esc(s) {
    return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function markHits(text, tokens) {
    var out = esc(text);
    tokens.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  var INDEX = (window.SITE_INDEX || []).map(function (item) {
    return {
      f: item.f, t: item.t, id: item.id, page: item.page,
      ntxt: norm(item.t), nbody: norm(item.txt), txt: item.txt
    };
  });

  function runSearch(q) {
    var tokens = norm(q).split(/\s+/).filter(function (t) { return t.length > 0; });
    if (!tokens.length) { searchResults.innerHTML = ''; return; }

    var hits = [];
    INDEX.forEach(function (item) {
      var score = 0, ok = true;
      tokens.forEach(function (t) {
        var inTitle = item.ntxt.indexOf(t) > -1;
        var bodyCount = item.nbody.split(t).length - 1;
        if (!inTitle && bodyCount === 0) { ok = false; return; }
        score += bodyCount + (inTitle ? 6 : 0);
      });
      if (!ok) return;
      hits.push({ item: item, score: score });
    });

    hits.sort(function (a, b) { return b.score - a.score; });
    hits = hits.slice(0, 14);

    if (!hits.length) {
      searchResults.innerHTML = '<div class="sr-empty">مفيش نتايج لـ «' + esc(q) + '». جرّب كلمة أقصر، أو بالإنجليزي زي <b>Belady</b> أو <b>LRU</b>.</div>';
      return;
    }

    var groups = {};
    hits.forEach(function (h) {
      (groups[h.item.page] = groups[h.item.page] || []).push(h);
    });

    var html = '';
    Object.keys(groups).forEach(function (page) {
      html += '<div class="sr-group"><h4><span class="dot"></span>' + esc(page) + '</h4>';
      groups[page].forEach(function (h) {
        var body = h.item.txt;
        var pos = -1;
        var low = norm(body);
        tokens.forEach(function (t) {
          var p = low.indexOf(t);
          if (p > -1 && (pos === -1 || p < pos)) pos = p;
        });
        var start = Math.max(0, pos - 60);
        var snip = (start > 0 ? '…' : '') + body.slice(start, start + 165) +
                   (body.length > start + 165 ? '…' : '');
        html += '<a class="sr-item" href="' + h.item.f + '#' + h.item.id + '">' +
                '<b>' + esc(h.item.t) + '</b>' +
                '<span>' + markHits(snip, tokens) + '</span></a>';
      });
      html += '</div>';
    });
    searchResults.innerHTML = html;
  }

  function openSearch(open) {
    if (!searchWrap) return;
    searchWrap.classList.toggle('open', open);
    if (open) {
      searchInput.focus();
      searchInput.select();
    }
  }
  if (searchBtn) searchBtn.addEventListener('click', function () {
    openSearch(!searchWrap.classList.contains('open'));
  });
  if (searchInput) {
    var tmr;
    searchInput.addEventListener('input', function () {
      clearTimeout(tmr);
      var v = searchInput.value;
      tmr = setTimeout(function () { runSearch(v); }, 90);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { openSearch(false); setDrawer(false); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openSearch(true); }
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' &&
        document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault(); openSearch(true);
    }
  });
  document.addEventListener('click', function (e) {
    if (!searchWrap || !searchWrap.classList.contains('open')) return;
    if (searchWrap.contains(e.target) || (searchBtn && searchBtn.contains(e.target))) return;
    openSearch(false);
  });

  /* ---------------- progress marks ---------------- */
  var marks = readJSON(LS_MARKS, {});
  var ALL = window.SITE_SECTIONS || [];

  function paintProgress() {
    var done = ALL.filter(function (id) { return !!marks[id]; }).length;
    var pct = ALL.length ? Math.round(done / ALL.length * 100) : 0;
    $$('.prog-pill').forEach(function (el) {
      var num = el.querySelector('.pv');
      if (num) num.textContent = pct + '%';
      var ring = el.querySelector('.ring');
      if (ring) ring.style.setProperty('--p', pct);
    });
    $$('[data-pagebar]').forEach(function (bar) {
      var pageIds = ALL.filter(function (id) { return id.indexOf(bar.getAttribute('data-pagebar') + '#') === 0; });
      var d = pageIds.filter(function (id) { return !!marks[id]; }).length;
      var p = pageIds.length ? Math.round(d / pageIds.length * 100) : 0;
      bar.querySelector('i').style.width = p + '%';
      var lbl = bar.parentNode.querySelector('[data-pagelabel]');
      if (lbl) lbl.textContent = p + '%';
    });
  }

  $$('.mark').forEach(function (btn) {
    var id = btn.getAttribute('data-mark');
    btn.setAttribute('aria-pressed', marks[id] ? 'true' : 'false');
    var sec = btn.closest('.sec');
    if (sec) sec.classList.toggle('done', !!marks[id]);
    btn.addEventListener('click', function () {
      var on = !marks[id];
      if (on) marks[id] = 1; else delete marks[id];
      writeJSON(LS_MARKS, marks);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (sec) sec.classList.toggle('done', on);
      paintProgress();
    });
  });
  paintProgress();

  /* ---------------- lecture video player ---------------- */
  $$('.vplayer').forEach(function (vp) {
    var full = vp.querySelector('.vp-full');
    var frame = vp.querySelector('.vp-frame');
    var video = vp.querySelector('video');
    var embed = vp.querySelector('.vp-embed');
    var ifr = embed && embed.querySelector('iframe');
    var hint = vp.querySelector('.vp-hint');
    var parts = [];
    try { parts = JSON.parse(vp.getAttribute('data-parts') || '[]'); } catch (e) { parts = []; }
    var cur = -1;

    function fallback(i) {
      if (!ifr || !embed) return;
      embed.hidden = false;
      if (video) video.hidden = true;
      ifr.setAttribute('src', 'https://drive.google.com/file/d/' + parts[i].id + '/preview');
      if (hint) hint.hidden = false;
    }

    function play(i) {
      if (!parts.length || !video || i >= parts.length) return;
      cur = i;
      frame.hidden = false;
      if (embed) embed.hidden = true;
      video.hidden = false;
      if (hint) hint.hidden = true;
      video.src = 'https://drive.usercontent.google.com/download?id=' + parts[cur].id + '&export=download&confirm=t';
      var pr = video.play();
      if (pr && pr.catch) pr.catch(function () {});
    }

    if (video) {
      video.addEventListener('ended', function () { play(cur + 1); });
      video.addEventListener('error', function () { if (cur >= 0) fallback(cur); });
    }
    if (full) full.addEventListener('click', function () {
      full.setAttribute('aria-pressed', 'true');
      if (!parts.length && video && !video.getAttribute('src')) {
        frame.hidden = false;
        video.load();
        var pr2 = video.play();
        if (pr2 && pr2.catch) pr2.catch(function () {});
        return;
      }
      play(0);
    });
  });

  /* ---------------- collapsible sidebar ---------------- */
  var LS_SIDE = 'aifinal.v1.side';
  var sideBtn = $('#sideBtn'), sideHandle = $('#sideHandle');

  function applySide(hidden) {
    document.documentElement.classList.toggle('side-hidden', hidden);
    try { localStorage.setItem(LS_SIDE, hidden ? 'true' : 'false'); } catch (e) {}
    if (sideBtn) {
      sideBtn.setAttribute('aria-pressed', hidden ? 'true' : 'false');
      sideBtn.setAttribute('aria-label', hidden ? 'إظهار القائمة' : 'إخفاء القائمة');
      sideBtn.setAttribute('title', hidden ? 'إظهار القائمة' : 'إخفاء القائمة');
    }
  }

  applySide(document.documentElement.classList.contains('side-hidden'));
  if (sideBtn) sideBtn.addEventListener('click', function () {
    applySide(!document.documentElement.classList.contains('side-hidden'));
  });
  if (sideHandle) sideHandle.addEventListener('click', function () { applySide(false); });

  /* ---------------- theme (light / dark) ---------------- */
  var LS_THEME = 'aifinal.v1.theme';
  var themeBtn = $('#themeBtn');

  function applyTheme(mode) {
    var light = mode === 'light';
    document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark');
    writeJSON(LS_THEME, light ? 'light' : 'dark');
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', light ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', light ? 'الوضع الغامق' : 'الوضع الفاتح');
      themeBtn.setAttribute('title', light ? 'الوضع الغامق' : 'الوضع الفاتح');
    }
  }

  var storedTheme = readJSON(LS_THEME, null);
  applyTheme(storedTheme === 'light' ? 'light' : 'dark');

  if (themeBtn) themeBtn.addEventListener('click', function () {
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    applyTheme(light ? 'dark' : 'light');
  });

  /* ---------------- english mode ---------------- */
  var enBtn = $('#enBtn');
  var I18N = window.OS_I18N || {};
  var EN_SKIP = { SCRIPT: 1, STYLE: 1, SVG: 1, NOSCRIPT: 1 };

  var COMMON = {
    'الصفحات': 'Pages',
    'المحاضرات': 'Lectures',
    'في الصفحة دي': 'On this page',
    'الرئيسية': 'Home',
    'فتح الفولدر كله': 'Open folder',
    'افتح الكل': 'Expand all',
    'اقفل الكل': 'Collapse all',
    'اضغط على أي عقدة تفتحها': 'Tap any node to open it',
    'تم': 'Done',
    'تحميل': 'Download',
    'فتح': 'Open',
    'بحث في المحتوى': 'Search',
    'المصدر:': 'Source:',
    'في الفولدر': 'in the folder',
    'ملف المراجعة': 'Revision file',
    'المنهج': 'Curriculum',
    'مراجعة الفاينل': 'Final revision',
    'مراجعة الميدتيرم': 'Midterm revision'
  };

  function dict() {
    var p = (document.body && document.body.getAttribute('data-page')) || 'index';
    var page = I18N[p] || {}, out = {}, k;
    for (k in COMMON) out[k] = COMMON[k];
    for (k in page) out[k] = page[k];
    return out;
  }

  function walkText(on, d) {
    var nodes = [], n;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    while ((n = walker.nextNode())) {
      var par = n.parentNode;
      if (!par || EN_SKIP[par.nodeName]) continue;
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      nodes.push(n);
    }
    nodes.forEach(function (node) {
      if (node.__ar === undefined) node.__ar = node.nodeValue;
      var src = node.__ar, t = src.trim();
      if (!on) { node.nodeValue = src; return; }
      var en = d[t];
      if (en === undefined) { node.nodeValue = src; return; }
      var i = src.indexOf(t);
      node.nodeValue = src.slice(0, i) + en + src.slice(i + t.length);
    });
  }

  function walkAttrs(on, d) {
    ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (attr) {
      $$('[' + attr + ']').forEach(function (el) {
        var key = '__a_' + attr;
        if (el[key] === undefined) el[key] = el.getAttribute(attr);
        var src = el[key];
        if (src === null) return;
        if (!on) { el.setAttribute(attr, src); return; }
        var en = d[src.trim()];
        if (en !== undefined) el.setAttribute(attr, en);
      });
    });
  }

  function chromeLabels(on) {
    var t = document.documentElement.getAttribute('data-theme') === 'light';
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', on ? (t ? 'Switch to dark mode' : 'Switch to light mode') : (t ? 'الوضع الغامق' : 'الوضع الفاتح'));
      themeBtn.setAttribute('title', on ? (t ? 'Switch to dark mode' : 'Switch to light mode') : (t ? 'الوضع الغامق' : 'الوضع الفاتح'));
    }
    if (menuBtn) menuBtn.setAttribute('aria-label', on ? 'Menu' : 'القائمة');
    var sb = $('#searchBtn');
    if (sb) sb.setAttribute('aria-label', on ? 'Search the content' : 'بحث في المحتوى');
    if (enBtn) {
      enBtn.textContent = on ? 'عربي' : 'EN';
      enBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      enBtn.setAttribute('aria-label', on ? 'التبديل للعربي' : 'Switch the site to English');
    }
  }

  function applyEn(on) {
    var d = dict();
    document.documentElement.classList.toggle('lang-en', on);
    document.documentElement.setAttribute('data-lang', on ? 'en' : 'ar');
    writeJSON(LS_EN, on);
    walkText(on, d);
    walkAttrs(on, d);
    chromeLabels(on);
    var si = $('#searchInput');
    if (si) si.placeholder = on ? 'Search the pages…' : 'دوّر في محتوى الصفحات… (Belady، safe sequence، LRU)';
  }

  writeJSON(LS_EN, false);
  document.documentElement.classList.remove('lang-en', 'pre-en');
  document.documentElement.setAttribute('data-lang', 'ar');
  if (enBtn) enBtn.addEventListener('click', function () {
    applyEn(!document.documentElement.classList.contains('lang-en'));
  });

  /* ---------------- MCQs: nothing is revealed until an option is tapped ---------------- */
  var qs = $$('.q');
  var answered = 0, correct = 0;
  var scoreEl = $('#qScore');
  var LETTER = 'ABCDEFGH';

  function paintScore() {
    if (!scoreEl) return;
    scoreEl.innerHTML = '<b>' + correct + '</b> / ' + qs.length + ' صح';
  }

  function optLabel(o) {
    var parts = o.querySelectorAll('span'), out = '';
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].className !== 'ltr') out += ' ' + parts[i].textContent;
    }
    return out.replace(/\s+/g, ' ').trim();
  }

  function stateLine(afterEl) {
    var el = document.createElement('p');
    el.className = 'qstate';
    el.hidden = true;
    el.setAttribute('aria-live', 'polite');
    afterEl.parentNode.insertBefore(el, afterEl.nextSibling);
    return el;
  }

  function paintState(el, ok, ansIdx, ansText, pickIdx, pickText) {
    el.hidden = false;
    el.className = 'qstate ' + (ok ? 'ok' : 'no');
    el.textContent = '';
    var b = document.createElement('b');
    b.textContent = ok ? 'صح ✓' : 'غلط ✕';
    el.appendChild(b);
    var sub = document.createElement('span');
    sub.className = 'sub';
    if (ok) {
      sub.textContent = 'ده الاختيار الصح';
    } else {
      sub.textContent = 'انت اخترت ' + LETTER.charAt(pickIdx) +
        (pickText ? ' · ' + pickText : '') + ' — الإجابة الصح ' +
        LETTER.charAt(ansIdx) + (ansText ? ' · ' + ansText : '');
    }
    el.appendChild(sub);
  }

  /* quiz blocks (buttons): a pick marks right/wrong, shows the explanation, and can be changed */
  qs.forEach(function (q) {
    var ans = parseInt(q.getAttribute('data-a'), 10);
    var opts = $$('.opt', q);
    var box = $('.qa', q);
    if (!opts.length) return;
    var state = stateLine(opts[opts.length - 1].parentNode);
    var first = true;
    function pick(i) {
      opts.forEach(function (o, j) {
        o.classList.remove('right', 'wrong');
        if (j === ans) o.classList.add('right');
        if (j === i && i !== ans) o.classList.add('wrong');
        o.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      });
      q.classList.add('answered');
      if (box) box.classList.add('show');
      paintState(state, i === ans, ans, optLabel(opts[ans]), i, optLabel(opts[i]));
      if (first) { answered++; if (i === ans) correct++; first = false; paintScore(); }
    }
    opts.forEach(function (o, i) { o.addEventListener('click', function () { pick(i); }); });
  });
  paintScore();

  /* question cards (details): the answer and the reason stay hidden until an option is tapped */
  $$('details.qa-box[data-mcq]').forEach(function (box) {
    var opts = $$('.opt', box);
    var ans = -1;
    opts.forEach(function (o, i) { if (o.classList.contains('right')) ans = i; });
    if (ans < 0 || !opts.length) return;
    var state = stateLine(opts[opts.length - 1].parentNode);
    function pick(i) {
      box.classList.add('revealed');
      opts.forEach(function (o, j) {
        o.classList.remove('wrong');
        if (j === i && i !== ans) o.classList.add('wrong');
        o.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      });
      paintState(state, i === ans, ans, optLabel(opts[ans]), i, optLabel(opts[i]));
    }
    opts.forEach(function (o, i) {
      o.setAttribute('role', 'button');
      o.setAttribute('tabindex', '0');
      o.addEventListener('click', function () { pick(i); });
      o.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); }
      });
    });
  });

  var revealAll = $('#revealAll');
  if (revealAll) revealAll.addEventListener('click', function () {
    qs.forEach(function (q) {
      var ans = parseInt(q.getAttribute('data-a'), 10);
      $$('.opt', q).forEach(function (o, j) {
        o.classList.remove('wrong');
        if (j === ans) o.classList.add('right');
      });
      var box = $('.qa', q);
      if (box) box.classList.add('show');
    });
    $$('details.qa-box[data-mcq]').forEach(function (b) { b.classList.add('revealed'); });
    $$('details.qa-box').forEach(function (d) { d.open = true; });
    if (scoreEl) scoreEl.innerHTML = '<b>' + correct + '</b> / ' + qs.length + ' صح';
    revealAll.disabled = true;
    revealAll.textContent = 'كل الإجابات ظاهرة';
  });

  /* ---------------- scroll spy ---------------- */
  var subs = $$('.nav-sub a');
  if (subs.length && 'IntersectionObserver' in window) {
    var map = {};
    subs.forEach(function (a) { map[a.getAttribute('href').split('#')[1]] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var a = map[en.target.id];
        if (!a) return;
        subs.forEach(function (x) { x.classList.remove('on'); });
        a.classList.add('on');
      });
    }, { rootMargin: '-72px 0px -68% 0px', threshold: 0 });
    $$('.sec[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- back to top ---------------- */
  var totop = $('#toTop');
  if (totop) {
    window.addEventListener('scroll', function () {
      totop.classList.toggle('on', window.scrollY > 620);
    }, { passive: true });
    totop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- keep table headers honest on resize ---------------- */
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 981) setDrawer(false);
  });
})();

/* ==================== mind map: open / close all ==================== */
(function () {
  var btns = Array.prototype.slice.call(document.querySelectorAll('.mm-btn'));
  if (!btns.length) return;
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('data-mm') === 'open';
      var map = b.closest('.mm');
      if (!map) return;
      Array.prototype.slice.call(map.querySelectorAll('details.mm-node')).forEach(function (d, i) {
        d.open = open && i < 1 ? true : open;
      });
    });
  });
})();

/* ==================== table scroll hints ==================== */
(function () {
  var wraps = Array.prototype.slice.call(document.querySelectorAll('.tbl-wrap'));
  if (!wraps.length) return;

  function sync() {
    wraps.forEach(function (w) {
      var wide = w.scrollWidth > w.clientWidth + 2;
      var hint = w.previousElementSibling;
      var isHint = hint && hint.classList && hint.classList.contains('scroll-hint');
      if (wide && !isHint) {
        var d = document.createElement('div');
        d.className = 'scroll-hint on';
        d.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 12h16"/><path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/></svg>' +
                      'الجدول أوسع من الشاشة، اسحبه أفقيًا';
        w.parentNode.insertBefore(d, w);
      } else if (!wide && isHint) {
        hint.remove();
      }
    });
  }
  sync();
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(sync, 180); });
})();

/* term video cards: nothing loads until the poster is tapped, and playback opens full width in a lightbox */
(function () {
  var lb = null, cur = null, curV = null;
  function ensureLb() {
    if (lb) return lb;
    lb = document.createElement('div'); lb.className = 'tv-lb'; lb.hidden = true;
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'tv-lb-x'; x.textContent = '\u2715';
    x.setAttribute('aria-label', '\u0627\u0642\u0641\u0644 \u0627\u0644\u0641\u064a\u062f\u064a\u0648');
    x.addEventListener('click', close);
    var hint = document.createElement('div'); hint.className = 'tv-lb-hint';
    hint.textContent = '\u0644\u0641 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u0628\u0627\u0644\u0639\u0631\u0636 \u0639\u0634\u0627\u0646 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u064a\u0628\u0642\u0649 \u0623\u0643\u0628\u0631';
    lb.appendChild(hint);
    lb.appendChild(x);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb && !lb.hidden) close(); });
    document.body.appendChild(lb);
    return lb;
  }
  function open(box) {
    ensureLb();
    var v = box.querySelector('.tv-video');
    if (!v.getAttribute('src')) v.setAttribute('src', box.getAttribute('data-src'));
    v.hidden = false; v.muted = false; v.controls = true;
    try { v.currentTime = 0; } catch (e) {}
    lb.appendChild(v);
    lb.hidden = false;
    cur = box;
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    curV = v;
    v.onended = function () {
      var ctl = box.querySelector('.tv-ctl');
      close();
      if (ctl) ctl.hidden = false;
    };
  }
  function close() {
    var box = cur, v = curV; if (!box || !v) return;
    v.pause(); v.onended = null;
    v.removeAttribute('src');
    try { v.load(); } catch (e) {}
    v.hidden = true;
    var ctl = box.querySelector('.tv-ctl');
    box.insertBefore(v, ctl);
    box.querySelector('.tv-card').hidden = false;
    lb.hidden = true;
    cur = null; curV = null;
  }
  function wire() {
    Array.prototype.forEach.call(document.querySelectorAll('.termvid[data-src]'), function (box) {
      var card = box.querySelector('.tv-card');
      var ctl = box.querySelector('.tv-ctl');
      if (!card) return;
      var replay = box.querySelector('.tv-replay');
      var shut = box.querySelector('.tv-close');
      card.addEventListener('click', function () { open(box); });
      if (replay) replay.addEventListener('click', function () { open(box); });
      if (shut) shut.addEventListener('click', function () { if (ctl) ctl.hidden = true; });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();

/* ==========================================================================
   v2 · progress, streaks and active-recall drills
   ========================================================================== */
(function () {
  'use strict';
  var LS = 'aifinal.v1.stats';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PAGE = (document.body && document.body.getAttribute('data-page')) || '';

  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }
  var S = load();
  S.q = S.q || {}; S.days = S.days || {}; S.lecTotal = S.lecTotal || {};
  if (!Object.keys(S.lecTotal).length) {
    S.lecTotal = { l1: 24, l2: 26, l3: 25, l4: 27, l6: 23, l7: 27, l8: 27 };
  }
  if (!S.goal) S.goal = 20;

  function ymd(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function today() { return S.days[ymd()] || { a: 0, c: 0 }; }
  function streak() {
    var n = 0, d = new Date();
    if (!(S.days[ymd(d)] && S.days[ymd(d)].a > 0)) d.setDate(d.getDate() - 1);
    while (S.days[ymd(d)] && S.days[ymd(d)].a > 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function qid(el) {
    var t = el.querySelector('.en-q');
    var s = (t ? t.textContent : (el.querySelector('summary') || el).textContent) || '';
    var ots = $$('.opt', el).map(function (o) { return o.textContent.replace(/\s+/g, ' ').trim(); }).join('|');
    s = (s + '|' + ots).replace(/\s+/g, ' ').trim().slice(0, 400);
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return 'q' + (h >>> 0).toString(36);
  }
  function lecOf(el) {
    var s = el.closest ? el.closest('section.sec') : null;
    if (!s) return '';
    var m = /^(?:rv-)?l(\d)/.exec(s.id || '');
    return m ? ('l' + m[1]) : '';
  }

  var LETTER = 'ABCDEFGH';
  var cards = $$('details.qa-box[data-mcq]').map(function (b) {
    var opts = $$('.opt', b), ans = -1;
    opts.forEach(function (o, i) { if (o.classList.contains('right')) ans = i; });
    return { el: b, id: qid(b), lec: lecOf(b), opts: opts, ans: ans };
  }).filter(function (c) { return c.ans > -1; });

  var seen = {};
  cards = cards.filter(function (c) { if (seen[c.id]) return false; seen[c.id] = 1; return true; });

  function optText(o) {
    var parts = o.querySelectorAll('span'), out = '';
    for (var i = 0; i < parts.length; i++) if (parts[i].className !== 'ltr') out += ' ' + parts[i].textContent;
    return out.replace(/\s+/g, ' ').trim();
  }

  function paintCard(c, ok, pick) {
    c.el.classList.add('revealed');
    c.el.setAttribute('data-state', ok ? 'right' : 'wrong');
    if (!ok && pick > -1 && c.opts[pick]) {
      c.opts[pick].classList.remove('right');
      c.opts[pick].classList.add('wrong');
    }
    var sum = c.el.querySelector('summary');
    if (sum && !sum.querySelector('.qdot')) {
      var d = document.createElement('span'); d.className = 'qdot'; sum.appendChild(d);
    }
    var st = c.el.querySelector('.qstate');
    if (st) {
      st.hidden = false;
      st.className = 'qstate ' + (ok ? 'ok' : 'no');
      st.textContent = '';
      var b = document.createElement('b');
      b.textContent = ok ? 'صح ✓' : 'غلط ✕';
      st.appendChild(b);
      var sub = document.createElement('span');
      sub.className = 'sub';
      sub.textContent = ok ? 'ده الاختيار الصح' :
        ('انت اخترت ' + LETTER.charAt(pick) + ' — الإجابة الصح ' + LETTER.charAt(c.ans) +
         ' · ' + optText(c.opts[c.ans]));
      st.appendChild(sub);
    }
  }

  function record(c, i) {
    var ok = i === c.ans;
    var prev = S.q[c.id];
    S.q[c.id] = { r: ok ? 1 : 0, p: i, t: Date.now(), l: c.lec || (prev && prev.l) || '' };
    if (!prev || prev.d !== ymd()) {
      var d = S.days[ymd()] || { a: 0, c: 0 };
      d.a += 1; if (ok) d.c += 1;
      S.days[ymd()] = d;
      S.q[c.id].d = ymd();
    }
    save();
    paintCard(c, ok, i);
    paintAll();
  }

  /* replay what he already answered */
  cards.forEach(function (c) {
    var rec = S.q[c.id];
    if (!rec) { c.el.setAttribute('data-state', 'todo'); return; }
    paintCard(c, rec.r === 1, typeof rec.p === 'number' ? rec.p : -1);
  });

  /* listen on every option (the base handler runs first) */
  cards.forEach(function (c) {
    c.opts.forEach(function (o, i) {
      o.addEventListener('click', function () { record(c, i); });
    });
  });

  /* ---------- counts ---------- */
  function counts() {
    var a = 0, ok = 0, wrong = 0, todo = 0;
    cards.forEach(function (c) {
      var r = S.q[c.id];
      if (!r) { todo++; return; }
      a++; if (r.r === 1) ok++; else wrong++;
    });
    return { a: a, ok: ok, wrong: wrong, todo: todo, n: cards.length };
  }
  function globalCounts() {
    var a = 0, ok = 0, wrong = 0;
    Object.keys(S.q).forEach(function (k) {
      a++; if (S.q[k].r === 1) ok++; else wrong++;
    });
    return { a: a, ok: ok, wrong: wrong };
  }

  /* ---------- topbar ---------- */
  var topbar = $('.topbar'), pill = $('.prog-pill');
  var streakEl = null, goalEl = null;
  if (topbar) {
    streakEl = document.createElement('div');
    streakEl.className = 'top-streak';
    streakEl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c2.2 3.8 5 5.2 5 9a5 5 0 0 1-10 0c0-2 .8-3.2 1.8-4.2.2 1.7.9 2.6 1.9 2.9C10.6 8 11 5.6 12 3z"/></svg><span class="tx">سلسلة</span> <b>0</b>';
    streakEl.title = 'أيام متتابعة بتذاكر فيها';
    goalEl = document.createElement('div');
    goalEl.className = 'top-goal';
    goalEl.innerHTML = '<span class="ring"></span><span class="tx">هدف اليوم</span> <b>0/20</b>';
    goalEl.title = 'هدف اليوم — اضغط عشان تغيّره';
    if (pill && pill.parentNode) {
      pill.parentNode.insertBefore(streakEl, pill);
      pill.parentNode.insertBefore(goalEl, pill);
    } else {
      topbar.appendChild(streakEl); topbar.appendChild(goalEl);
    }
  }
  function paintTop() {
    var st = streak(), t = today();
    if (streakEl) {
      streakEl.querySelector('b').textContent = st;
      streakEl.classList.toggle('off', st === 0);
    }
    if (goalEl) {
      var p = Math.min(100, Math.round(t.a / S.goal * 100));
      goalEl.querySelector('b').textContent = t.a + '/' + S.goal;
      var r = goalEl.querySelector('.ring');
      if (r) r.style.setProperty('--p', p);
      goalEl.classList.toggle('done', t.a >= S.goal);
    }
  }

  /* ---------- page bar: sections read + questions answered ---------- */
  function paintPageBar() {
    $$('[data-pagebar]').forEach(function (bar) {
      var key = bar.getAttribute('data-pagebar');
      var marks = {};
      try { marks = JSON.parse(localStorage.getItem('aifinal.v1.marks')) || {}; } catch (e) {}
      var secIds = $$('section.sec[id]').map(function (s) { return s.id; })
        .filter(function (id) { return id.indexOf(key + '-') === 0; });
      var done = secIds.filter(function (id) { return !!marks[id]; }).length;
      var c = counts();
      var total = secIds.length + c.n;
      var got = done + c.a;
      var p = total ? Math.round(got / total * 100) : 0;
      var i = bar.querySelector('i'); if (i) i.style.width = p + '%';
      var lbl = bar.parentNode.querySelector('[data-pagelabel]');
      if (lbl) lbl.textContent = p + '%' + (c.n ? ' · ' + c.a + '/' + c.n + ' سؤال' : '');
    });
  }
  $$('.mark').forEach(function (b) { b.addEventListener('click', function () { setTimeout(paintPageBar, 0); }); });

  /* ---------- remember where he stopped ---------- */
  function saveLast() {
    S.last = { p: PAGE, t: Date.now(), s: Math.round((window.scrollY || 0)) };
    save();
  }
  if (PAGE && PAGE !== 'index') {
    var lt = null;
    window.addEventListener('scroll', function () {
      if (lt) return;
      lt = setTimeout(function () { lt = null; saveLast(); }, 1500);
    }, { passive: true });
    window.addEventListener('pagehide', saveLast);
  }

  /* ---------- the review bank is the source of totals ---------- */
  if (PAGE === 'review' && cards.length) {
    S.total = cards.length;
    var per = {};
    cards.forEach(function (c) { if (c.lec) per[c.lec] = (per[c.lec] || 0) + 1; });
    S.lecTotal = per;
    save();
  }

  /* ---------- review toolbar: filter + quick quiz ---------- */
  var LEC_NAME = {
    'lecture-1': 'محاضرة 1 · مقدمة', 'lecture-2': 'محاضرة 2 · Uninformed',
    'lecture-3': 'محاضرة 3 · Informed', 'lecture-4': 'محاضرة 4 · Adversarial',
    'lecture-6': 'محاضرة 6 · Local و GA', 'lecture-7': 'محاضرة 7 · Logic',
    'lecture-8': 'محاضرة 8 · Learning', 'review': 'بنك الأسئلة', 'midterms': 'الميدتيرمات محلولة',
    'essays': 'الأسئلة المقالية', 'past-papers': 'امتحانات سابقة', 'final': 'مراجعة الفاينل'
  };
  var LEC_COL = {
    l1: ['#3ec6ff', '#0284c7'], l2: ['#a78bfa', '#7c3aed'], l3: ['#4ade80', '#16a34a'],
    l4: ['#fb7185', '#e11d48'], l6: ['#fbbf24', '#f59e0b'], l7: ['#2dd4bf', '#0d9488'],
    l8: ['#f472b6', '#db2777']
  };

  var mode = 'all', quizSet = null;

  function applyView() {
    if (!cards.length) return;
    var show = {};
    if (quizSet) {
      quizSet.forEach(function (c) { show[c.id] = 1; });
    } else {
      cards.forEach(function (c) {
        var r = S.q[c.id];
        if (mode === 'all') show[c.id] = 1;
        else if (mode === 'wrong') { if (r && r.r === 0) show[c.id] = 1; }
        else if (mode === 'todo') { if (!r) show[c.id] = 1; }
      });
    }
    var shown = 0;
    cards.forEach(function (c) {
      var on = !!show[c.id];
      c.el.classList.toggle('hide', !on);
      if (on) shown++;
    });
    $$('section.sec[id]').forEach(function (s) {
      var inner = $$('details.qa-box[data-mcq]', s);
      if (!inner.length) return;
      var any = inner.some(function (b) { return !b.classList.contains('hide'); });
      s.classList.toggle('hide', !any);
    });
    var info = $('#rvCount');
    if (info) info.textContent = shown === cards.length ? ('كل الـ ' + cards.length + ' سؤال ظاهرين') : ('بيظهرلك ' + shown + ' من ' + cards.length + ' سؤال');
    var empty = $('#rvEmpty');
    if (empty) empty.hidden = shown > 0;
  }

  function buildToolbar() {
    if (PAGE !== 'review' || !cards.length) return;
    var heroEl = $('.hero');
    var bar = document.createElement('div');
    bar.className = 'rv-bar';
    bar.innerHTML =
      '<button class="rv-chip" data-m="all" aria-pressed="true">الكل <b>' + cards.length + '</b></button>' +
      '<button class="rv-chip red" data-m="wrong" aria-pressed="false">غلطت فيه <b>0</b></button>' +
      '<button class="rv-chip grey" data-m="todo" aria-pressed="false">مش مجاوب <b>0</b></button>' +
      '<button class="rv-chip" id="rvQuiz">اختبار سريع · 20 سؤال</button>' +
      '<span class="rv-legend"><span class="l-ok"><i></i>صح</span><span class="l-no"><i></i>غلط</span><span class="l-td"><i></i>لسه</span></span>';
    var count = document.createElement('p');
    count.className = 'mini'; count.id = 'rvCount'; count.style.margin = '0 0 10px';
    var empty = document.createElement('div');
    empty.className = 'rv-empty'; empty.id = 'rvEmpty'; empty.hidden = true;
    empty.textContent = 'مفيش أسئلة في الفلتر ده. جرّب «الكل» أو حل شوية أسئلة الأول.';

    if (heroEl && heroEl.parentNode) {
      heroEl.parentNode.insertBefore(bar, heroEl.nextSibling);
      bar.parentNode.insertBefore(count, bar.nextSibling);
      count.parentNode.insertBefore(empty, count.nextSibling);
    }

    $$('.rv-chip[data-m]', bar).forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-m'); quizSet = null;
        $$('.rv-chip[data-m]', bar).forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        applyView();
      });
    });
    var qb = $('#rvQuiz', bar);
    if (qb) qb.addEventListener('click', function () {
      var pool = cards.filter(function (c) { var r = S.q[c.id]; return !r || r.r === 0; });
      if (!pool.length) pool = cards.slice();
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t;
      }
      quizSet = pool.slice(0, Math.min(20, pool.length));
      mode = 'quiz';
      $$('.rv-chip[data-m]', bar).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      qb.setAttribute('aria-pressed', 'true');
      applyView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function paintToolbar() {
    var c = counts();
    var wb = $('.rv-chip[data-m="wrong"] b'), tb = $('.rv-chip[data-m="todo"] b');
    if (wb) wb.textContent = c.wrong;
    if (tb) tb.textContent = c.todo;
  }

  /* ---------- floating drill ---------- */
  function paintFab() {
    var g = globalCounts();
    var fab = $('#drillFab');
    if (!fab) {
      if (PAGE === 'review' || PAGE === 'index' || !g.wrong) return;
      fab = document.createElement('a');
      fab.id = 'drillFab'; fab.className = 'drill-fab';
      fab.href = 'review.html?drill=wrong';
      document.body.appendChild(fab);
    }
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/></svg> راجع غلطاتك <b>' + g.wrong + '</b>';
    fab.classList.toggle('zero', !g.wrong);
  }

  /* ---------- home: progress panel ---------- */
  function buildHome() {
    if (PAGE !== 'index') return;
    var heroEl = $('.hero');
    if (!heroEl || !heroEl.parentNode) return;
    var g = globalCounts(), total = S.total || 179;
    var acc = g.a ? Math.round(g.ok / g.a * 100) : 0;
    var t = today(), st = streak();

    var rows = '';
    var order = ['l1', 'l2', 'l3', 'l4', 'l6', 'l7', 'l8'];
    var keyOf = { l1: 'lecture-1', l2: 'lecture-2', l3: 'lecture-3', l4: 'lecture-4', l6: 'lecture-6', l7: 'lecture-7', l8: 'lecture-8' };
    order.forEach(function (k) {
      var tot = S.lecTotal[k] || 0;
      if (!tot) return;
      var got = 0;
      Object.keys(S.q).forEach(function (q) { if (S.q[q].l === k) got++; });
      var pc = Math.round(got / tot * 100);
      var col = LEC_COL[k] || ['#ffb545', '#ff7a1a'];
      rows += '<div class="hp-row"><span class="nm"><a href="' + keyOf[k] + '.html" style="color:inherit;text-decoration:none">' +
        LEC_NAME[keyOf[k]] + '</a></span><span class="tr"><i style="width:' + pc + '%;--c1:' + col[0] + ';--c2:' + col[1] + '"></i></span>' +
        '<span class="pc">' + got + '/' + tot + '</span></div>';
    });

    var lastHref = 'lecture-1.html', lastTxt = 'ابدأ من المحاضرة الأولى';
    if (S.last && S.last.p && LEC_NAME[S.last.p]) {
      lastHref = S.last.p + '.html';
      lastTxt = 'كمّل من ' + LEC_NAME[S.last.p];
    }

    var box = document.createElement('section');
    box.className = 'sec';
    box.id = 'i-progress';
    box.innerHTML =
      '<div class="sec-head"><span class="sec-num">00</span><h2>تقدمك</h2></div>' +
      '<div class="hp"><div class="hp-top">' +
        '<div class="hp-cell"><span class="k">أسئلة جاوبتها</span><b>' + g.a + '<small> / ' + total + '</small></b><span class="s">' + Math.round(g.a / total * 100) + '% من البنك</span></div>' +
        '<div class="hp-cell"><span class="k">إجابات صح</span><b>' + g.ok + '</b><span class="s">دقة ' + acc + '%</span></div>' +
        '<div class="hp-cell"><span class="k">غلطت فيه</span><b>' + g.wrong + '</b><span class="s">' + (g.wrong ? 'دوس «راجع غلطاتك»' : 'نضيف لحد دلوقتي') + '</span></div>' +
        '<div class="hp-cell"><span class="k">سلسلة الأيام</span><b>' + st + '</b><span class="s">' + (st ? 'يوم ورا يوم' : 'ابدأ النهاردة') + '</span></div>' +
        '<div class="hp-cell"><span class="k">هدف اليوم</span><b>' + t.a + '<small> / ' + S.goal + '</small></b><span class="s">' + Math.min(100, Math.round(t.a / S.goal * 100)) + '% خلص</span></div>' +
      '</div>' +
      '<div class="hp-rows">' + rows + '</div>' +
      '<div class="hp-cta">' +
        '<a class="btn-acc" href="' + lastHref + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg> ' + lastTxt + '</a>' +
        '<a class="btn-acc ghost" href="review.html?drill=wrong"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/></svg> راجع اللي غلطت فيه (' + g.wrong + ')</a>' +
        '<a class="btn-acc ghost" href="review.html?quiz=20"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg> اختبار سريع 20 سؤال</a>' +
        '<span class="goal-set">هدف اليوم: <button type="button" data-g="-5">−</button><b>' + S.goal + '</b><button type="button" data-g="5">+</button> سؤال</span>' +
      '</div></div>' +
      (st >= 2 ? '<div class="streak-strip"><span class="big"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c2.2 3.8 5 5.2 5 9a5 5 0 0 1-10 0c0-2 .8-3.2 1.8-4.2.2 1.7.9 2.6 1.9 2.9C10.6 8 11 5.6 12 3z"/></svg> ' + st + '</span><span>أيام ورا بعض. متكسرش السلسلة النهاردة — ' + Math.max(0, S.goal - t.a) + ' سؤال كمان وتخلص هدف اليوم.</span></div>' : '');
    heroEl.parentNode.insertBefore(box, heroEl.nextSibling);

    $$('.goal-set button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var d = parseInt(b.getAttribute('data-g'), 10);
        S.goal = Math.max(5, Math.min(200, S.goal + d));
        save(); buildHomeRefresh();
      });
    });

    var first = $('#i-start');
    if (first) { /* keep the rest of the page untouched */ }
  }

  function buildHomeRefresh() {
    var old = $('#i-progress');
    if (old) old.parentNode.removeChild(old);
    buildHome();
    paintTop();
  }

  /* ---------- boot ---------- */
  function paintAll() {
    paintTop(); paintPageBar(); paintToolbar(); paintFab();
  }

  buildToolbar();
  buildHome();

  /* deep links: ?drill=wrong | ?quiz=20 */
  try {
    var qs = new URLSearchParams(window.location.search);
    if (PAGE === 'review' && qs.get('drill') === 'wrong') {
      var b = $('.rv-chip[data-m="wrong"]');
      if (b) b.click();
      var fb = $('.rv-chip[data-m="wrong"]');
      if (fb) fb.scrollIntoView({ block: 'center' });
    } else if (PAGE === 'review' && qs.get('quiz')) {
      var qb = $('#rvQuiz'); if (qb) qb.click();
    }
  } catch (e) {}

  applyView();
  paintAll();
  setTimeout(paintAll, 300);
})();
