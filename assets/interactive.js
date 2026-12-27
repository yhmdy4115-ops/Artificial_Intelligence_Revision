/* ==========================================================================
   AI revision · videos + one-page summaries
   بيضيف بلوك «الفيديو والملخص» فوق كل محاضرة، ولينك الصفحة في القائمة.
   اللينكات دي هي نفس لينكات درايف بالحرف — متتغيّرش.
   ========================================================================== */
(function () {
  'use strict';
  var MEDIA = {
  "lecture-1": {
    "v": "https://drive.google.com/file/d/16dNAZAAl_k5Lv96x3UYt0GdfApaznvU1/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com",
    "p": "https://drive.google.com/file/d/1JNrbktRC-aeCuaJ1k6moprx6VqTdt7at/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com"
  },
  "lecture-2": {
    "v": "https://drive.google.com/file/d/1jQ2KN_m95T5njKD4qdcF34ZBVpC_r9as/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com",
    "p": "https://drive.google.com/file/d/1A1piVVKKGkYahmp3Va6n8VDNt6Rer_cd/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com"
  },
  "lecture-3": {
    "v": "https://drive.google.com/file/d/1xO1nW80YwFEi7jMA6SottI2OntA2Oqq7/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com",
    "p": "https://drive.google.com/file/d/1CHh6czBSpqGwTR1GeKz56LMP4xfXzNUF/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com"
  },
  "lecture-4": {
    "v": "https://drive.google.com/file/d/1M4AhyfNOXDaWhur8zMKdEqLUa5_wJsS8/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com",
    "p": "https://drive.google.com/file/d/1KKt24wANkLUjdiBAjGG0xDXTTQLeZ1Vh/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com"
  },
  "lecture-6": {
    "v": "https://drive.google.com/file/d/1B7ZWSZRDxyuFllkjcNNjScsUUAZflQ1F/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com",
    "p": "https://drive.google.com/file/d/1fitj1D0lDEdGutMU73vcm0FcRvQQcPMW/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com"
  },
  "lecture-7": {
    "v": "https://drive.google.com/file/d/1I8VZccBHws8OIBYfN13N4KUdofM6xFXF/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com",
    "p": "https://drive.google.com/file/d/1a2wYPCh_w9DqDJFVofBQ26rCXRaPhplJ/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com"
  },
  "lecture-8": {
    "v": "https://drive.google.com/file/d/1Qzj3aa81ZBYu3o_YDZeBOuidG390DEly/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com",
    "p": "https://drive.google.com/file/d/160CiIn3XmjAkdKB2Wrri-wII4d21fea3/view?usp=drivesdk&authuser=yhmdy4115%40gmail.com"
  }
};
  var CSS = ".media-strip{margin:0 0 16px;padding:13px 14px;border-radius:22px;border:1px solid rgba(var(--acc-rgb,255,181,69),.32);background:linear-gradient(180deg,rgba(var(--acc-rgb,255,181,69),.13),rgba(255,255,255,.02));box-shadow:0 18px 44px -34px rgba(var(--acc-rgb,255,181,69),.8)}.media-head{display:flex;align-items:center;gap:9px;margin:0 0 11px;color:#fff;flex-wrap:wrap}.media-head b{font-weight:700;font-size:14px}.mh-ic{display:grid;place-items:center;width:27px;height:27px;border-radius:9px;flex:none;background:rgba(var(--acc-rgb,255,181,69),.2);border:1px solid rgba(var(--acc-rgb,255,181,69),.4)}.mh-ic svg{width:14px;height:14px;stroke:var(--amber,#ffb545);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mh-sub{color:var(--muted,#8f9fb8);font-size:11.5px}.media-grid{display:grid;gap:12px;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr)}.media-grid.one{grid-template-columns:minmax(0,1fr)}.media-card{border:1px solid var(--line,rgba(255,255,255,.085));border-radius:14px;overflow:hidden;background:rgba(4,8,16,.6);display:flex;flex-direction:column}.media-frame{position:relative;width:100%;background:#04070d}.media-frame.vid{aspect-ratio:16/9}.media-frame.pdf{aspect-ratio:3/4}.media-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#04070d}.media-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;border-top:1px solid var(--line,rgba(255,255,255,.085));font-size:11.5px;color:var(--muted,#8f9fb8)}.media-tag{display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--ink-soft,#c3cee2)}.media-tag svg{width:13px;height:13px;stroke:var(--amber,#ffb545);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.media-open{color:var(--amber,#ffb545);text-decoration:none;border-bottom:1px dashed rgba(var(--acc-rgb,255,181,69),.55);font-weight:600;white-space:nowrap}.media-open:hover{color:#fff;border-bottom-color:#fff}@media(max-width:900px){.media-grid{grid-template-columns:1fr}.media-frame.pdf{aspect-ratio:4/3}.media-strip{padding:11px 11px}}@media(max-width:640px){.media-frame.vid{aspect-ratio:16/10}.media-foot{font-size:11px}}";
  if (!document.getElementById('media-css')) {
    var st = document.createElement('style');
    st.id = 'media-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function driveId(u) {
    var m = /\/file\/d\/([A-Za-z0-9_-]{20,})/.exec(u || '') || /[?&]id=([A-Za-z0-9_-]{20,})/.exec(u || '');
    return m ? m[1] : '';
  }
  function preview(u) {
    var id = driveId(u);
    return id ? ('https://drive.google.com/file/d/' + id + '/preview') : u;
  }
  var IC_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var IC_DOC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M9.5 12h5M9.5 15.5h5"/></svg>';

  function block(m) {
    var cards = '';
    if (m.v) {
      cards += '<div class="media-card"><div class="media-frame vid">' +
        '<iframe src="' + preview(m.v) + '" loading="lazy" allow="autoplay; encrypted-media; fullscreen" ' +
        'allowfullscreen title="فيديو المحاضرة"></iframe></div>' +
        '<div class="media-foot"><span class="media-tag">' + IC_PLAY + ' فيديو · 7–9 دقايق</span>' +
        '<a class="media-open" href="' + m.v + '" target="_blank" rel="noopener">افتح الفيديو في تاب جديد</a></div></div>';
    }
    if (m.p) {
      cards += '<div class="media-card"><div class="media-frame pdf">' +
        '<iframe src="' + preview(m.p) + '" loading="lazy" title="ملخص المحاضرة"></iframe></div>' +
        '<div class="media-foot"><span class="media-tag">' + IC_DOC + ' ملخص · صفحة واحدة</span>' +
        '<a class="media-open" href="' + m.p + '" target="_blank" rel="noopener">افتح الملخص</a></div></div>';
    }
    var sec = document.createElement('section');
    sec.className = 'media-strip';
    sec.id = 'media-top';
    sec.setAttribute('aria-label', 'الفيديو والملخص');
    sec.innerHTML = '<div class="media-head"><span class="mh-ic">' + IC_PLAY + '</span>' +
      '<b>الفيديو والملخص</b><span class="mh-sub">اتفرج الأول (7–9 دقايق)، بعدين اقرا الملخص، وبعدين حل الأسئلة.</span></div>' +
      '<div class="media-grid' + ((m.v && !m.p) || (!m.v && m.p) ? ' one' : '') + '">' + cards + '</div>';
    return sec;
  }

  var page = (document.body && document.body.getAttribute('data-page')) || '';
  var m = MEDIA[page];

  if (m && !document.querySelector('.media-strip')) {
    var hero = document.querySelector('.hero');
    if (hero && hero.parentNode) hero.parentNode.insertBefore(block(m), hero.nextSibling);
  }

  if (!document.querySelector('.nav-link[href="media.html"]')) {
    var ref = document.querySelector('.nav-link[href="review.html"]');
    if (ref && ref.parentNode) {
      var a = document.createElement('a');
      a.className = 'nav-link';
      a.href = 'media.html';
      a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="m10 9 5 3-5 3z"/></svg></span>' +
        '<span class="nm">الفيديوهات والملخصات</span><span class="tag">7</span>';
      ref.parentNode.insertBefore(a, ref);
    }
  }

  if (page === 'index' && !document.querySelector('.card[href="media.html"]')) {
    var grid = document.querySelector('.cards');
    if (grid) {
      var c = document.createElement('a');
      c.className = 'card';
      c.href = 'media.html';
      c.innerHTML = '<div class="c-top"><span class="c-badge">MEDIA</span></div>' +
        '<h3>الفيديوهات والملخصات</h3>' +
        '<p>فيديو 7–9 دقايق وملخص صفحة واحدة لكل محاضرة من السبعة، في مكان واحد.</p>' +
        '<div class="c-foot"><span>7 فيديو · 7 ملخص</span><span class="arrow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span></div>';
      grid.insertBefore(c, grid.firstChild);
    }
  }
})();
