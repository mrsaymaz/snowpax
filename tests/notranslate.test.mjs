// The translation watch (src/game/notranslate.js): what counts as a translated page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { translatedBy } from '../src/game/notranslate.js';

const CANARY = { en: 'The snow is cold and the children are happy today.', tr: 'Bugün kar soğuk ve çocuklar mutlu.' };
function page({ cls = [], lang = 'en', marks = false, en = CANARY.en, tr = CANARY.tr, host = 'snowpax.vercel.app' } = {}) {
  const canary = { querySelector: s => ({ textContent: s.includes('"en"') ? en : tr }) };
  return [{ documentElement: { classList: cls, lang }, querySelector: () => (marks ? {} : null), getElementById: id => (id === 'tl-canary' ? canary : null) }, { hostname: host }];
}

test('an untouched page is not translated', () => assert.equal(translatedBy(...page()), ''));
test('Chrome / Google Translate', () => {
  assert.equal(translatedBy(...page({ cls: ['translated-ltr'] })), 'google');
  assert.equal(translatedBy(...page({ lang: 'tr' })), 'lang');
  assert.equal(translatedBy(...page({ lang: 'en-GB' })), '');
});
test('Edge and extension marks', () => assert.equal(translatedBy(...page({ marks: true })), 'marks'));
test('the Google Translate website', () => assert.equal(translatedBy(...page({ host: 'snowpax-vercel-app.translate.goog' })), 'translate.goog'));
test('a translator that leaves no marks changes the canary', () => {
  assert.equal(translatedBy(...page({ en: 'Kar soğuk ve çocuklar bugün mutlu.' })), 'canary');
  assert.equal(translatedBy(...page({ tr: 'Today the snow is cold and the children are happy.' })), 'canary');
});
