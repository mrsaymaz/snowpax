// No translating the game. SnowPax is English practice: a translation app turning the tasks into
// Turkish (or "okul forması" into English) gives the answers away.
// 1. Opt-outs (index.html): <html translate="no">, <meta name="google" content="notranslate">,
//    body.notranslate. Chrome, Edge, Safari and Firefox translation leave the page alone.
// 2. This watch, for a translator that ignores them (some extensions, forced "Translate page", the
//    Google Translate website): while the page is translated, a screen in English and Turkish covers
//    the game and the game pauses; turn translation off and it goes. It looks for
//    - Chrome/Google's marks: <html class="translated-ltr|rtl">, <font> wrappers, <html lang> changed
//    - Edge's marks (_msttexthash / _msthash), common translation extensions' wrappers
//    - the Google Translate website (*.translate.goog)
//    - two canary sentences, one English and one Turkish, that only a translator would change
// It can't see a phone's screen translators (Google Lens, Circle to Search, Live Text on a
// screenshot, a second phone's camera): those read the pixels, not the page.

const CANARY = { en: 'The snow is cold and the children are happy today.', tr: 'Bugün kar soğuk ve çocuklar mutlu.' };
const MARKS = 'font, [_msttexthash], [_msthash], [data-immersive-translate-walked], .immersive-translate-target-wrapper, .goog-te-banner-frame, #goog-gt-tt';

export function translatedBy(doc = document, loc = location) {
  const html = doc.documentElement;
  if (/\.translate\.goog$/i.test(loc.hostname)) return 'translate.goog';
  if ([...html.classList].some(c => /^translated-(ltr|rtl)$/.test(c))) return 'google';
  if (html.lang && !/^en\b/i.test(html.lang)) return 'lang';
  if (doc.querySelector(MARKS)) return 'marks';
  const c = doc.getElementById('tl-canary');
  if (c && (c.querySelector('[lang="en"]')?.textContent !== CANARY.en || c.querySelector('[lang="tr"]')?.textContent !== CANARY.tr)) return 'canary';
  return '';
}

export function guardTranslation() {
  const canary = document.createElement('div');
  canary.id = 'tl-canary'; canary.setAttribute('aria-hidden', 'true');
  canary.innerHTML = `<p lang="en">${CANARY.en}</p><p lang="tr">${CANARY.tr}</p>`;
  document.body.append(canary);
  const cover = document.getElementById('translated');
  let on = false, queued = false;
  const check = () => {
    queued = false;
    const by = translatedBy();
    if (!!by === on) return;
    on = !!by; cover.hidden = !on; document.body.classList.toggle('translated', on);
    if (on) { globalThis.__snowpax?.pause?.(); try { speechSynthesis.cancel(); } catch { /* no speech */ } }
  };
  const soon = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  new MutationObserver(soon).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'lang', '_msttexthash', '_msthash'] });
  setInterval(check, 2000); // a translator that swaps text without a mutation the watch sees
  check();
}
