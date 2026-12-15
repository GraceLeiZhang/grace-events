/* Site-wide 中文 / EN switch.
   Each page declares its own language on <html lang> and its counterpart with
   <link rel="alternate" hreflang="zh|en" href="...">. The visitor's choice is
   remembered, so any shared link opens in the language they picked last time.
   ?lang=en or ?lang=zh on a link sets the choice for the person opening it. */
(function () {
  var KEY = 'gracerock-lang';
  var cur = /^en/i.test(document.documentElement.lang) ? 'en' : 'zh';

  function alt(l) {
    var a = document.querySelector('link[rel="alternate"][hreflang="' + l + '"]');
    return a ? a.href : null;
  }
  function load() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(l) { try { localStorage.setItem(KEY, l); } catch (e) {} }

  var q = (location.search.match(/[?&]lang=(en|zh)\b/) || [])[1];
  if (q) save(q);
  var want = q || load();
  if (want && want !== cur) {
    var u = alt(want);
    if (u) { location.replace(u + location.hash); return; }
  }

  function go(l) {
    save(l);
    if (l === cur) return;
    var u = alt(l);
    if (u) location.href = u + location.hash;
  }

  function build() {
    if (document.getElementById('gr-lang')) return;
    var css = document.createElement('style');
    css.textContent =
      '#gr-lang{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:12px;z-index:2147483000;' +
      'display:flex;gap:2px;background:#efe9e1;border-radius:999px;padding:4px;box-shadow:0 1px 6px rgba(0,0,0,.10);' +
      'font:500 16px/1 "Noto Serif SC","Songti SC","STSong",Georgia,serif}' +
      '#gr-lang.slot{position:static;box-shadow:none}' +
      'html.gr-lang-fixed body{padding-top:52px}' +
      '#gr-lang button{appearance:none;-webkit-appearance:none;border:0;background:none;color:#5d5850;min-width:52px;min-height:36px;' +
      'padding:0 14px;border-radius:999px;cursor:pointer;font:inherit;transition:background .15s,box-shadow .15s}' +
      '#gr-lang button[aria-pressed="true"]{background:#fff;color:#1e1d1b;box-shadow:0 1px 4px rgba(0,0,0,.18)}' +
      '#gr-lang button:disabled{opacity:.4;cursor:default}' +
      '#gr-lang button:focus-visible{outline:2px solid #a8865a;outline-offset:2px}';
    document.head.appendChild(css);

    var box = document.createElement('div');
    box.id = 'gr-lang';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Language / 语言');
    [['zh', '中文'], ['en', 'EN']].forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.lang = p[0] === 'zh' ? 'zh-CN' : 'en';
      b.textContent = p[1];
      b.setAttribute('aria-pressed', p[0] === cur ? 'true' : 'false');
      if (p[0] !== cur && !alt(p[0])) { b.disabled = true; b.title = p[0] === 'en' ? 'English coming soon' : '中文版即将推出'; }
      b.addEventListener('click', function () { go(p[0]); });
      box.appendChild(b);
    });
    var slot = document.querySelector('[data-lang-slot]');
    var home = homeLink();
    if (slot) {
      box.className = 'slot';
      slot.replaceChildren(box);
      if (home) {
        /* Header pages: the pill takes the place of the small logo link on the left. */
        home.className = 'inbar';
        var logo = document.querySelector('a.home');
        if (logo) logo.replaceWith(home); else slot.parentNode.insertBefore(home, slot);
      }
    } else {
      document.documentElement.classList.add('gr-lang-fixed');
      if (home) document.body.appendChild(home);
      document.body.appendChild(box);
    }
  }
  /* Every sub-page gets a "‹ 主页 / ‹ Home" pill back to the main homepage
     (top-left, or beside the language pill when the page has a header slot).
     Not shown on the homepages themselves, nor where the page already has its own top back link (a.back). */
  function homeLink() {
    if (isHome() || document.querySelector('a.back')) return null;
    var css = document.createElement('style');
    css.textContent =
      '#gr-home{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:12px;z-index:2147483000;display:inline-flex;align-items:center;' +
      'gap:4px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;background:#efe9e1;color:#1e1d1b;text-decoration:none;box-shadow:0 1px 6px rgba(0,0,0,.10);' +
      'font:500 16px/1 "Noto Serif SC","Songti SC","STSong",Georgia,serif}' +
      '#gr-home:hover{background:#fff}#gr-home:focus-visible{outline:2px solid #a8865a;outline-offset:2px}' +
      '#gr-home b{font-size:20px;font-weight:400;margin-top:-2px}' +
      '#gr-home.inbar{position:static;flex:none}';
    document.head.appendChild(css);
    var a = document.createElement('a');
    a.id = 'gr-home';
    a.href = cur === 'en' ? '/en.html' : '/index.html';
    a.innerHTML = '<b aria-hidden="true">\u2039</b>' + (cur === 'en' ? 'Home' : '主页');
    a.setAttribute('aria-label', cur === 'en' ? 'Back to Grace Rock home' : '返回雅实主页');
    return a;
  }
  /* Event tags with data-end-date="YYYY-MM-DD" switch to 已结束 / Ended after that day (Sydney time). */
  function ended() {
    var td = new Date(Date.now() + 11 * 36e5).toISOString().slice(0, 10);
    document.querySelectorAll('[data-end-date]').forEach(function (el) {
      if (el.getAttribute('data-end-date') < td) { el.textContent = cur === 'en' ? 'Ended · thank you' : '已结束 · 感谢参与'; el.classList.add('ended'); }
    });
  }
  function isHome() { return /^\/(preview\/)?(index\.html|en\.html)?$/.test(location.pathname); }
  /* Bottom of every sub-page: the company name in the footer links home, plus two buttons,
     one to the homepage and one to the page's own section (events / partners). */
  function footNav() {
    if (isHome() || document.getElementById('gr-foot')) return;
    var en = cur === 'en', home = en ? '/en.html' : '/index.html', p = location.pathname, sec = null;
    if (/^\/(events\/|shuiyunjian|yunnan|twins-festival|hani-dance)/.test(p)) sec = ['#now', en ? 'Events' : '活动'];
    else if (/^\/paintball/.test(p)) sec = ['#recap', en ? 'Past events' : '活动回顾'];
    else if (/^\/(partners|stories|opps)\//.test(p)) sec = ['#partners', en ? 'Partners' : '推荐伙伴'];
    var css = document.createElement('style');
    css.textContent =
      '#gr-foot{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:640px;margin:28px auto 8px;padding:0 16px}' +
      '#gr-foot a{flex:1 1 140px;display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 16px;border-radius:999px;' +
      'background:#efe9e1;color:#1e1d1b;text-decoration:none;font:500 16px/1.2 "Noto Serif SC","Songti SC","STSong",Georgia,serif}' +
      '#gr-foot a:hover{background:#e6ddd1}#gr-foot a:focus-visible{outline:2px solid #a8865a;outline-offset:2px}' +
      'a.gr-brand{color:inherit;text-decoration:underline;text-underline-offset:3px}';
    document.head.appendChild(css);
    var nav = document.createElement('nav');
    nav.id = 'gr-foot';
    nav.setAttribute('aria-label', en ? 'Back to home' : '返回主页');
    var links = [[home, en ? '‹ Grace Rock home' : '‹ 回雅实主页']];
    if (sec) links.push([home + sec[0], '‹ ' + (en ? 'Back to ' : '回') + sec[1]]);
    links.forEach(function (l) { var a = document.createElement('a'); a.href = l[0]; a.textContent = l[1]; nav.appendChild(a); });
    var foot = document.querySelector('footer');
    if (foot) {
      foot.parentNode.insertBefore(nav, foot);
      /* The first "Grace Rock Group" / "Grace Rock" / "雅实" in the footer becomes a link home. */
      var w = document.createTreeWalker(foot, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.parentNode.closest('a')) continue;
        var m = n.nodeValue.match(/(雅实 )?Grace Rock( Group)?|雅实/);
        if (!m) continue;
        var after = n.splitText(m.index); after.splitText(m[0].length);
        var a = document.createElement('a'); a.className = 'gr-brand'; a.href = home; a.textContent = m[0];
        after.replaceWith(a);
        break;
      }
    } else document.body.appendChild(nav);
  }
  function init() { build(); ended(); footNav(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
// WeChat button next to every WhatsApp-Grace link (see wechat.js)
(function () {
  var me = document.currentScript && document.currentScript.src;
  if (!me) return;
  var s = document.createElement('script');
  s.src = me.replace(/[^/]*$/, '') + 'wechat.js?v=1';
  s.async = true;
  document.head.appendChild(s);
})();
