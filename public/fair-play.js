/* Fair play for Mr. Saymaz's English games (fair-play.js, v1).
   Keeps practice in English and keeps first-try credit honest. Plain script, no dependencies.

   1. No translating: the page is marked translate="no" / notranslate with Google's notranslate meta, and text
      cannot be selected, copied or opened in a long-press or right-click menu (Copy / Look Up / Translate).
      Text boxes (input, textarea, contenteditable) keep working.
   2. Forced translation is caught: if a translator changes the page anyway (Chrome/Google's translated-ltr/rtl
      class or <font> wrappers, Microsoft Translator's _msttexthash marks, a new <html lang>, or a hidden English
      sentence that gets rewritten), a lock screen in English and Turkish covers the game and the game is paused
      until the original English is back.
   3. Leaving costs first-try credit: if the player leaves the game for 2 s or more while a question is on screen
      (another app such as a translator, or a split-screen app in focus), the answer to that question still
      counts as right, but not as first try. The same goes for a question that was on screen while translated.

   A game calls:
     FairPlay.install({ game: 'Growbloom', inPlay: () => questionOnScreen, pause: () => pauseTheGame(), resume });
     (lock: false keeps detection and first-try rules but leaves the notice to a game that has its own.)
     firstTry = firstTry && !FairPlay.taint(taskKey);   // when an answer is judged (taskKey: the question's id)
*/
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.FairPlay) return;
  var AWAY_MS = 2000;
  var CANARY = 'Practise your English with Mr. Saymaz every day.';
  var opts = { game: 'This game', inPlay: function () { return true; }, pause: null, resume: null, lock: true };
  var state = { translated: false, pending: false, key: null, awayAt: 0, wasInPlay: false, installed: false };
  var doc = document, html = doc.documentElement;

  function editable(e) {
    var n = e.target && (e.target.nodeType === 1 ? e.target : e.target.parentElement);
    return !!(n && n.closest && n.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  }
  function inPlay() { try { return !!opts.inPlay(); } catch (e) { return false; } }

  // 1. Markers, unselectable text and blocked copy/menus.
  function markers() {
    html.setAttribute('translate', 'no'); html.classList.add('notranslate');
    if (doc.body) { doc.body.setAttribute('translate', 'no'); doc.body.classList.add('notranslate'); }
    if (!doc.querySelector('meta[name="google"][content="notranslate"]')) {
      var m = doc.createElement('meta'); m.name = 'google'; m.content = 'notranslate'; (doc.head || html).appendChild(m);
    }
  }
  var css = 'html,body,body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}'
    + 'input,textarea,select,[contenteditable=""],[contenteditable="true"],[contenteditable=""] *,[contenteditable="true"] *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}'
    + '.fp-canary{position:absolute!important;left:-9999px!important;top:0!important;width:1px!important;height:1px!important;overflow:hidden!important;pointer-events:none!important}'
    + '#fp-lock{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:20px;background:rgba(10,16,36,.86);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}'
    + '#fp-lock[hidden]{display:none!important}'
    + '#fp-lock .fp-card{max-width:400px;width:100%;box-sizing:border-box;background:#fffaf0;color:#1c2340;border-radius:22px;padding:22px 20px;text-align:center;box-shadow:0 0 0 5px #1c2340,0 18px 50px rgba(0,0,0,.45)}'
    + '#fp-lock .fp-lockicon{font-size:42px;line-height:1}#fp-lock h2{margin:8px 0 8px;font-size:22px;line-height:1.2}'
    + '#fp-lock p{margin:0 0 10px;font-size:15px}#fp-lock p.fp-tr{opacity:.75;margin:0}'
    + '#fp-toast{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483645;max-width:min(92vw,420px);box-sizing:border-box;padding:12px 16px;border-radius:16px;background:#1c2340;color:#fff;font:600 14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35);opacity:0;transition:opacity .25s;pointer-events:none}'
    + '#fp-toast.fp-show{opacity:1}#fp-toast small{display:block;opacity:.75;font-weight:500;margin-top:3px}';
  function addStyle() { var s = doc.createElement('style'); s.id = 'fp-style'; s.textContent = css; (doc.head || html).appendChild(s); }
  ['copy', 'cut', 'contextmenu', 'selectstart'].forEach(function (t) {
    doc.addEventListener(t, function (e) { if (!editable(e)) e.preventDefault(); }, true);
  });
  // Dragging text or a picture out of the page (to a translator) is blocked; the games' own drag-and-drop uses pointer events.
  doc.addEventListener('dragstart', function (e) {
    var n = e.target && e.target.nodeType === 1 ? e.target : null;
    if (!editable(e) && !(n && n.closest && n.closest('[draggable="true"]'))) e.preventDefault();
  }, true);

  // 2. The lock screen and the translation check.
  var lock = null, canary = null, toast = null, toastTimer = 0, lang0 = '';
  function build() {
    if (!doc.body || lock) return;
    canary = doc.createElement('span'); canary.className = 'fp-canary'; canary.setAttribute('aria-hidden', 'true'); canary.textContent = CANARY;
    doc.body.appendChild(canary);
    lock = doc.createElement('div'); lock.id = 'fp-lock'; lock.hidden = true; lock.setAttribute('role', 'alertdialog'); lock.setAttribute('aria-modal', 'true');
    lock.innerHTML = '<div class="fp-card"><div class="fp-lockicon" aria-hidden="true">🔒</div><h2>Turn off translation</h2>'
      + '<p><b class="fp-game"></b> is English practice, so it can’t be played translated. Choose <b>Show original</b> (Chrome: ⋮ menu · Safari: aA menu) or turn off your translation app, and the game continues.</p>'
      + '<p class="fp-tr">Bu oyun İngilizce pratiği içindir. Devam etmek için çeviriyi kapat ve <b>Orijinali göster</b>’i seç.</p></div>';
    lock.querySelector('.fp-game').textContent = opts.game;
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown', 'wheel'].forEach(function (t) {
      lock.addEventListener(t, function (e) { e.stopPropagation(); if (t !== 'keydown') e.preventDefault(); }, { passive: false });
    });
    doc.body.appendChild(lock);
    toast = doc.createElement('div'); toast.id = 'fp-toast'; toast.setAttribute('role', 'status'); doc.body.appendChild(toast);
  }
  function signs() {
    if (/\btranslated-(ltr|rtl)\b/.test(html.className)) return true;
    if ((html.getAttribute('lang') || '') !== lang0) return true;
    if (canary && canary.textContent.trim() !== CANARY) return true;
    if (doc.querySelector('body font:not(#fp-lock font), [_msttexthash], [_mstmutation], .goog-te-banner-frame, #goog-gt-tt')) return true;
    return false;
  }
  function check() {
    var now = signs();
    if (now === state.translated) return;
    state.translated = now;
    if (now) {
      if (inPlay()) { state.pending = true; state.key = null; }
      if (opts.pause) try { opts.pause('translation'); } catch (e) { /* the game decides */ }
    } else if (opts.resume) try { opts.resume('translation'); } catch (e) { /* the game decides */ }
    if (lock) lock.hidden = !now || !opts.lock;
  }

  // 3. Leaving the game.
  function leave() { if (!state.awayAt) { state.awayAt = Date.now(); state.wasInPlay = inPlay(); } }
  function back() {
    if (!state.awayAt) return;
    var gone = Date.now() - state.awayAt, was = state.wasInPlay; state.awayAt = 0;
    if (gone < AWAY_MS || !was) return;   // a glance at a notification, or nothing to answer: no change
    state.pending = true; state.key = null;
    say('Welcome back! The question on screen still counts, but not as first try.', 'Hoş geldin! Ekrandaki soru yine sayılır ama ilk denemede doğru sayılmaz.');
  }
  function say(en, tr) {
    if (!toast) return;
    toast.innerHTML = ''; toast.appendChild(doc.createTextNode(en));
    var s = doc.createElement('small'); s.textContent = tr; toast.appendChild(s);
    toast.classList.add('fp-show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('fp-show'); }, 4200);
  }
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) leave(); else back(); });
  window.addEventListener('pagehide', leave);
  window.addEventListener('blur', leave);
  window.addEventListener('focus', back);
  window.addEventListener('pageshow', back);

  function start() {
    if (state.installed) return; state.installed = true;
    lang0 = html.getAttribute('lang') || '';
    markers(); addStyle(); build(); check();
    if (window.MutationObserver) new MutationObserver(check).observe(html, { attributes: true, attributeFilter: ['class', 'lang'] });
    setInterval(check, 1500);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();

  window.FairPlay = {
    version: 1,
    install: function (o) {
      o = o || {};
      if (o.game) opts.game = o.game; if (o.inPlay) opts.inPlay = o.inPlay;
      if (o.pause) opts.pause = o.pause; if (o.resume) opts.resume = o.resume;
      if (o.lock === false) { opts.lock = false; if (lock) lock.hidden = true; }   // the game shows its own translation notice
      if (lock) lock.querySelector('.fp-game').textContent = opts.game;
      return window.FairPlay;
    },
    // Call when an answer is judged. True means: this answer may still be right, but it is not first try.
    // The first answer after the player left (or the page was translated) is tainted, and so is every other
    // answer to the same question (same key), e.g. the remaining parts of a multi-step task.
    taint: function (key) {
      if (state.translated) return true;
      if (state.pending) { state.pending = false; state.key = key == null ? null : String(key); return true; }
      if (key != null && state.key != null && String(key) === state.key) return true;
      state.key = null;   // a new question: the looked-up one is behind us
      return false;
    },
    get translated() { return state.translated; },
    check: check,
    _state: function () { return { translated: state.translated, pending: state.pending, key: state.key }; }
  };
})();
