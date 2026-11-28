// The home-screen guide (as in Genom). On a phone, SnowPax plays as a web app added to the Home
// Screen: full screen and sideways, with no browser bars taking room from the snow. In a phone
// browser this guide shows how to add it, in English or Turkish. The Turkish names of the iPhone
// buttons are the ones iOS shows (Paylaş, Ana Ekrana Ekle, Ekle), so students can find them.
// - iPhone: the steps (Safari has no install pop-up; the student adds it by hand).
// - Android: the steps, an "Add SnowPax" button when Chrome offers one, and "Play full screen
//   without adding": full screen and locked sideways in the browser (same saved progress).
// - Inside another app's browser (Instagram, Facebook, TikTok, ...): there is no Add to Home Screen
//   there, so it says how to open SnowPax in Safari or Chrome, with a Copy link button.
// - iPhone progress: a Home Screen app on iPhone has its own storage, apart from Safari's. If this
//   phone has played in Safari, the guide offers Copy my progress (the backup code, src/save.mjs);
//   the first time the app opens with nothing saved, it offers Paste my progress (offerMove).
//   (Android's app shares Chrome's storage, so nothing needs moving there.)
// Computers and tablets are not touched. ?nogate (or sessionStorage snowpax.noGate = '1') skips it.

import { exportCode, importCode } from '../save.mjs';

const ICON = {
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10H6a1 1 0 00-1 1v9a1 1 0 001 1h12a1 1 0 001-1v-9a1 1 0 00-1-1h-2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>',
  add: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg>',
};
// an icon, with the punctuation after it kept on the same line
const ico = (k, tail = '') => `<span class="nw"><span class="ico">${ICON[k]}</span>${tail}</span>`;

const TEXT = {
  en: {
    lead: 'On a phone, SnowPax plays as an app: full screen and sideways.',
    title: 'Add SnowPax to your Home Screen',
    ios: [
      `Tap the <b>Share</b> button ${ico('share', '.')} If you can't see it, tap ${ico('more', ' first.')}`,
      `Scroll down and tap <b>Add to Home Screen</b> ${ico('add', '.')}`,
      'Tap <b>Add</b>. Then open <b>SnowPax</b> from your Home Screen.',
    ],
    android: [
      `Tap the menu ${ico('menu')} at the top right.`,
      'Tap <b>Install app</b> or <b>Add to Home screen</b>.',
      'Open <b>SnowPax</b> from your Home Screen.',
    ],
    inapp: [
      `Tap ${ico('more')} or ${ico('menu')} at the top or bottom of the screen.`,
      'Tap <b>Open in Safari</b>, <b>Open in Chrome</b> or <b>Open in browser</b>.',
      "Can't find it? Tap <b>Copy link</b> below and paste it into Safari or Chrome.",
    ],
    inappTitle: 'Open SnowPax in Safari or Chrome',
    installBtn: 'Add SnowPax',
    fullscreenBtn: 'Play full screen without adding',
    chromeBtn: 'Open in Chrome',
    copyBtn: 'Copy link',
    copied: 'Copied! Now paste it into Safari or Chrome.',
    noteIos: 'Use Safari for these steps. No Add to Home Screen? Open this page in Safari first.',
    moveLead: 'Played here before? The app keeps its own progress. Copy yours, then paste it in the app.',
    moveBtn: 'Copy my progress',
    moveCopied: 'Copied! Now add SnowPax, open it and tap Paste my progress.',
    noteAndroid: 'Use Chrome for these steps. Your progress stays on this phone.',
    noteInapp: 'This app’s browser can’t add games to the Home Screen.',
  },
  tr: {
    lead: 'Telefonda SnowPax bir uygulama olarak oynanır: tam ekran ve yatay.',
    title: "SnowPax'ı Ana Ekranınıza ekleyin",
    ios: [
      `<b>Paylaş</b> düğmesine ${ico('share')} dokunun. Göremiyorsanız önce ${ico('more')} düğmesine dokunun.`,
      `Aşağı kaydırın ve <b>Ana Ekrana Ekle</b> ${ico('add')} seçeneğine dokunun.`,
      "<b>Ekle</b>'ye dokunun. Sonra <b>SnowPax</b>'ı Ana Ekran'dan açın.",
    ],
    android: [
      `Sağ üstteki menüye ${ico('menu')} dokunun.`,
      '<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b> seçeneğine dokunun.',
      "<b>SnowPax</b>'ı Ana ekrandan açın.",
    ],
    inapp: [
      `Ekranın üstündeki ya da altındaki ${ico('more')} veya ${ico('menu')} düğmesine dokunun.`,
      "<b>Safari'de aç</b>, <b>Chrome'da aç</b> ya da <b>Tarayıcıda aç</b> seçeneğine dokunun.",
      "Bulamadınız mı? Aşağıdaki <b>Bağlantıyı kopyala</b> düğmesine dokunun ve Safari'ye ya da Chrome'a yapıştırın.",
    ],
    inappTitle: "SnowPax'ı Safari'de ya da Chrome'da açın",
    installBtn: "SnowPax'ı ekle",
    fullscreenBtn: 'Eklemeden tam ekran oyna',
    chromeBtn: "Chrome'da aç",
    copyBtn: 'Bağlantıyı kopyala',
    copied: "Kopyalandı! Şimdi Safari'ye ya da Chrome'a yapıştırın.",
    noteIos: "Bu adımlar için Safari kullanın. Ana Ekrana Ekle yok mu? Önce bu sayfayı Safari'de açın.",
    moveLead: 'Daha önce burada oynadınız mı? Uygulama kendi ilerlemesini tutar. İlerlemenizi kopyalayın, sonra uygulamaya yapıştırın.',
    moveBtn: 'İlerlememi kopyala',
    moveCopied: "Kopyalandı! Şimdi SnowPax'ı ekleyin, açın ve İlerlememi yapıştır'a dokunun.",
    noteAndroid: 'Bu adımlar için Chrome kullanın. İlerlemeniz bu telefonda kalır.',
    noteInapp: 'Bu uygulamanın tarayıcısı oyunları Ana Ekrana ekleyemez.',
  },
};

const UA = navigator.userAgent;
const isIOS = () => /iPhone|iPod/.test(UA);
const isAndroid = () => /Android/.test(UA) && !isIOS();
// Another app's own browser: Facebook, Instagram, Messenger, TikTok, Snapchat, LINE, X, the Google
// app on iPhone, or an Android web view (the "; wv)" mark).
const inApp = () => /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|TikTok|musical_ly|BytedanceWebview|Snapchat|\bLine\/|Twitter|GSA\/|; wv\)/i.test(UA);
export const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
// A phone (not a tablet or a computer): a touch screen whose shorter side is small.
export const isPhone = () => matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
const pauseGame = () => globalThis.__snowpax?.pause?.();
const played = save => !!(save && (Object.keys(save.units || {}).length || save.student || save.team));
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const f = document.createElement('textarea'); f.value = text; f.setAttribute('readonly', ''); f.style.cssText = 'position:fixed;opacity:0'; document.body.append(f); f.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* no clipboard */ } f.remove(); return ok;
  }
}

let deferred = null; // Android's install prompt, kept until the student taps Add SnowPax
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; document.getElementById('install-btn')?.removeAttribute('hidden'); });

// Phones are played sideways: turned upright, the "turn your phone" screen covers the game
// (game.css, body.phone) and the game pauses so nobody is frozen while it is upright.
export function sideways() {
  if (!isPhone()) return;
  document.body.classList.add('phone');
  const upright = matchMedia('(orientation: portrait)');
  const on = () => { if (upright.matches && !document.body.classList.contains('installing')) pauseGame(); };
  upright.addEventListener?.('change', on);
}

// Shows the guide when needed. Returns true if it is shown (the game then waits behind it).
export function installGate({ save } = {}) {
  let skip = new URLSearchParams(location.search).has('nogate');
  try { if (skip) sessionStorage.setItem('snowpax.noGate', '1'); skip ||= sessionStorage.getItem('snowpax.noGate') === '1'; } catch { /* storage blocked */ }
  if (skip || !isPhone() || standalone()) return false;
  const el = document.getElementById('install'), mode = inApp() ? 'inapp' : isAndroid() ? 'android' : 'ios';
  let lang = store.get('snowpax.lang') || (/^tr\b/i.test(navigator.language || '') ? 'tr' : 'en');
  const $ = id => document.getElementById(id);
  const paint = () => {
    const t = TEXT[lang];
    el.setAttribute('lang', lang);
    for (const n of el.querySelectorAll('[data-t]')) {
      const k = { note: mode === 'inapp' ? 'noteInapp' : mode === 'android' ? 'noteAndroid' : 'noteIos', title: mode === 'inapp' ? 'inappTitle' : 'title' }[n.dataset.t] || n.dataset.t;
      n.textContent = t[k];
    }
    $('in-steps').innerHTML = t[mode].map(x => `<li><span>${x}</span></li>`).join('');
  };
  $('in-lang').onclick = () => { lang = lang === 'en' ? 'tr' : 'en'; store.set('snowpax.lang', lang); paint(); };

  // Android, Chrome's own install pop-up (only when Chrome offers it)
  const installBtn = $('install-btn');
  installBtn.hidden = mode !== 'android' || !deferred;
  installBtn.onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice.catch(() => null); deferred = null; installBtn.hidden = true; };

  // Android in Chrome (or another browser with full screen): play now, full screen and sideways.
  // Leaving full screen brings the guide back, with the game paused.
  const fsBtn = $('fullscreen-btn');
  fsBtn.hidden = mode !== 'android' || !document.documentElement.requestFullscreen;
  fsBtn.onclick = async () => {
    try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape').catch(() => {}); } catch { /* the browser said no */ }
    close();
    const onExit = () => { if (!document.fullscreenElement) { document.removeEventListener('fullscreenchange', onExit); pauseGame(); open(); } };
    document.addEventListener('fullscreenchange', onExit);
  };

  // Another app's browser: open in Chrome (Android), or copy the link
  const chromeBtn = $('chrome-btn'), copyBtn = $('copy-btn'), url = location.href.split('#')[0];
  chromeBtn.hidden = mode !== 'inapp' || !isAndroid();
  chromeBtn.onclick = () => { location.href = `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=${location.protocol.replace(':', '')};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`; };
  copyBtn.hidden = mode !== 'inapp';
  copyBtn.onclick = async () => { const ok = await copyText(url); $('in-copied').textContent = ok ? TEXT[lang].copied : url; $('in-copied').hidden = false; };

  // iPhone: take the progress made in Safari into the app (it has its own storage)
  $('in-move').hidden = mode !== 'ios' || !played(save);
  $('move-btn').onclick = async () => { const ok = await copyText(exportCode(save)); $('move-done').hidden = !ok; if (ok) $('move-done').textContent = TEXT[lang].moveCopied; };

  const open = () => { paint(); el.hidden = false; document.body.classList.add('installing'); };
  const close = () => { el.hidden = true; document.body.classList.remove('installing'); };
  open();
  return true;
}

// The iPhone app's first start with nothing saved: bring the progress copied in Safari (the guide's
// Copy my progress). Paste reads the clipboard (the iPhone asks first); if it can't, a box to paste
// into. Start fresh (or any progress made here) and it never asks again.
export function offerMove({ save, writeSave }) {
  const iosApp = navigator.standalone === true || (isIOS() && standalone());
  if (!iosApp || played(save) || store.get('snowpax.moveAsked')) return;
  const el = document.getElementById('move'), $ = id => document.getElementById(id), box = $('mv-code'), err = $('mv-err');
  const done = () => { store.set('snowpax.moveAsked', '1'); el.hidden = true; };
  const ask = () => { box.hidden = false; $('mv-go').hidden = false; box.focus(); };
  const take = text => {
    const r = importCode(text);
    if (!r.ok) { err.textContent = r.error; err.hidden = false; ask(); return; }
    writeSave(r.save); done(); location.reload();
  };
  $('mv-paste').onclick = async () => {
    let text = '';
    try { text = await navigator.clipboard.readText(); } catch { /* not allowed: paste by hand */ }
    if (text) take(text); else ask();
  };
  $('mv-go').onclick = () => take(box.value);
  $('mv-fresh').onclick = done;
  el.hidden = false;
}
