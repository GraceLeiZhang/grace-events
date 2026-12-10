/* WeChat next to WhatsApp, site-wide (loaded by lang.js).
   WeChat has no web link that opens a chat, so a "WeChat" button copies
   Grace's WeChat ID and shows a small card: ID, QR code (once
   assets/wechat-qr.jpg is added and HAS_QR is true), and how to add her.
   Any element with data-wx opens the card. window.grWeChat(text) opens it
   with extra text to copy (used by the sign-up forms). */
(function () {
  if (window.grWeChat) return;
  var ID = 'leigracezhang';
  var WA = 'wa.me/61410931872';
  var EN = /^en/i.test(document.documentElement.lang);
  var me = document.currentScript && document.currentScript.src;
  var HAS_QR = false; // set to true once assets/wechat-qr.jpg is added
  var QR = (me ? me.replace(/[^/]*$/, '') : '/') + 'assets/wechat-qr.jpg';
  var T = EN ? {
    btn: 'WeChat Grace', short: 'WeChat', title: 'Add Grace on WeChat',
    copied: 'WeChat ID copied', copy: 'Copy WeChat ID', copyMsg: 'Copy my message',
    msgCopied: 'Message copied', open: 'Open WeChat', close: 'Close',
    how: 'In WeChat: tap ＋ (top right) → Add Contacts → paste the ID.', qr: ' Or scan the QR code.',
    howMsg: 'After adding Grace, paste your message to her.'
  } : {
    btn: '微信 Grace', short: '微信', title: '加 Grace 微信',
    copied: '微信号已复制', copy: '复制微信号', copyMsg: '复制我的留言',
    msgCopied: '留言已复制', open: '打开微信', close: '关闭',
    how: '打开微信 → 右上角 ＋ → 添加朋友 → 粘贴微信号搜索。', qr: '也可以长按识别二维码。',
    howMsg: '加好友后，把留言粘贴发给 Grace。'
  };
  var GREEN = '#07c160';

  function copy(t, done) {
    function old() {
      var a = document.createElement('textarea');
      a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(a); a.select();
      try { document.execCommand('copy'); } catch (e) {}
      a.remove(); if (done) done();
    }
    try { navigator.clipboard.writeText(t).then(done, old); } catch (e) { old(); }
  }

  function css() {
    if (document.getElementById('gr-wx-css')) return;
    var s = document.createElement('style');
    s.id = 'gr-wx-css';
    s.textContent =
      '#gr-wx{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,10,35,.45);font:15px/1.55 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}' +
      '#gr-wx .c{width:100%;max-width:420px;margin:0 10px calc(10px + env(safe-area-inset-bottom,0px));background:#fff;color:#2a1f38;border-radius:18px;padding:18px 18px 14px;box-shadow:0 10px 40px rgba(0,0,0,.25);text-align:center}' +
      '@media(min-width:600px){#gr-wx{align-items:center}}' +
      '#gr-wx h3{margin:0 0 6px;font-size:18px}' +
      '#gr-wx .id{font-size:22px;font-weight:700;letter-spacing:.5px;margin:4px 0;user-select:all;-webkit-user-select:all}' +
      '#gr-wx .ok{color:' + GREEN + ';font-size:13px;min-height:20px}' +
      '#gr-wx img{display:block;width:180px;height:180px;object-fit:contain;margin:8px auto;border-radius:8px}#gr-wx img[hidden]{display:none}' +
      '#gr-wx p{margin:6px 0;font-size:13.5px;color:#5a4d6b}' +
      '#gr-wx .b{display:flex;gap:8px;margin-top:10px}' +
      '#gr-wx .b a,#gr-wx .b button{flex:1;min-height:44px;border-radius:12px;border:1px solid ' + GREEN + ';background:#fff;color:' + GREEN + ';font:600 15px/1 inherit;font-family:inherit;text-decoration:none;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
      '#gr-wx .b .p{background:' + GREEN + ';color:#fff}' +
      '#gr-wx .x{margin-top:8px;background:none;border:0;color:#8a7d99;font:14px inherit;font-family:inherit;padding:6px 12px;cursor:pointer}';
    document.head.appendChild(s);
  }

  function open(msg) {
    css();
    var old = document.getElementById('gr-wx'); if (old) old.remove();
    var w = document.createElement('div');
    w.id = 'gr-wx'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', T.title);
    var inWx = /MicroMessenger/i.test(navigator.userAgent);
    var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    w.innerHTML = '<div class="c"><h3></h3><div class="id"></div><div class="ok"></div>' +
      '<img alt="" hidden><p class="how"></p>' + (msg ? '<p class="hm"></p>' : '') +
      '<div class="b"><button type="button" class="cp"></button>' +
      (msg ? '<button type="button" class="cm"></button>' : '') +
      (mobile && !inWx && !msg ? '<a class="p op" href="weixin://"></a>' : '') +
      '</div><button type="button" class="x"></button></div>';
    var q = function (s) { return w.querySelector(s); };
    q('h3').textContent = T.title; q('.id').textContent = ID; q('.how').textContent = T.how;
    q('.cp').textContent = T.copy; q('.x').textContent = T.close;
    if (msg) { q('.hm').textContent = T.howMsg; q('.cm').textContent = T.copyMsg; q('.cm').classList.add('p'); }
    if (q('.op')) q('.op').textContent = T.open;
    if (!msg) q('.cp').classList.toggle('p', !q('.op'));
    var img = q('img');
    img.onload = function () { img.hidden = false; q('.how').textContent = T.how + T.qr; };
    if (HAS_QR) img.src = QR;
    img.alt = T.title;
    var ok = q('.ok');
    var say = function (t) { return function () { ok.textContent = '✓ ' + t; }; };
    copy(ID, say(T.copied));
    q('.cp').onclick = function () { copy(ID, say(T.copied)); };
    if (msg) q('.cm').onclick = function () { copy(msg, say(T.msgCopied)); };
    var close = function () { w.remove(); document.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') close(); };
    q('.x').onclick = close;
    w.addEventListener('click', function (e) { if (e.target === w) close(); });
    document.addEventListener('keydown', esc);
    document.body.appendChild(w);
    q('.cp').focus();
  }
  window.grWeChat = open;

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wx]');
    if (!a) return;
    e.preventDefault();
    open();
  });

  // Put a WeChat button next to every WhatsApp-Grace button.
  function fixedParent(el) {
    for (; el && el !== document.body; el = el.parentElement) {
      var p = getComputedStyle(el).position;
      if (p === 'fixed' || p === 'sticky') return true;
    }
    return false;
  }
  function add() {
    var links = document.querySelectorAll('a[href*="' + WA + '"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], par = a.parentElement;
      if (!par || a.dataset.wxDone || a.closest('.mbar,[data-no-wx]')) continue;
      a.dataset.wxDone = '1';
      // already has a WeChat option here
      if (par.textContent.indexOf(ID) > -1 || par.querySelector('[data-wx],[data-copy],[data-copy-grace]')) continue;
      var b = document.createElement('a');
      b.href = '#'; b.setAttribute('data-wx', ''); b.setAttribute('role', 'button');
      if (/\b(btn|p|s|wa)\b/.test(a.className)) {
        // button: same shape, WeChat green
        b.className = a.className;
        b.textContent = T.btn;
        b.style.background = GREEN; b.style.color = '#fff'; b.style.borderColor = GREEN;
        a.after(b);
        if (fixedParent(par)) {
          // fixed bottom bar: keep it one row, WeChat button smaller
          par.style.display = 'flex'; par.style.gap = '8px'; par.style.alignItems = 'stretch';
          a.style.flex = '1'; b.textContent = T.short;
          b.style.flex = '0 0 28%'; b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.justifyContent = 'center';
          b.style.marginTop = getComputedStyle(a).marginTop;
        }
      } else if (a.children.length && a.querySelector('b,span,div,img')) {
        continue; // card-style link: leave it
      } else {
        b.textContent = T.short + ' ' + ID;
        var d = getComputedStyle(par).display, ad = getComputedStyle(a).display;
        if (/flex|grid/.test(d) || ad !== 'inline') a.after(b); // list of links: own row
        else a.after(document.createTextNode(' · '), b); // inside a sentence
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  window.addEventListener('load', add);
})();
