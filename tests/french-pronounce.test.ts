import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { audioId, audioPath, italicRuns, pronounceKey, pronunciation, pronunciations, speakable } from '../src/lib/french/pronounce';
import { courseSpeakables } from '../src/lib/french/pronounce-course';

test('only French words and phrases get a pronunciation button', () => {
  assert.equal(speakable('tu'), 'tu');
  assert.equal(speakable('les‿amis'), 'les amis');
  assert.equal(speakable('Je suis allé(e) au bureau.'), 'Je suis allé au bureau.');
  assert.equal(speakable('je suis vietnamien / vietnamienne'), 'je suis vietnamien, vietnamienne');
  assert.equal(speakable('bonJOUR'), 'bonjour');
  assert.equal(speakable('la MEP'), 'la MEP');
  assert.equal(speakable('ne … pas'), 'ne pas');
  for (const raw of ['u', 'é', '-ez', 'eu', 'thư', 'cà phê', "l'", 'Me(s) troi(s) peti(ts)', 'Je (être) développeur',
    'Je bois ___ café.', 'Talking about your job', 'Introducing yourself', 'she', 'an, am, en, em']) {
    assert.equal(speakable(raw), null, raw);
  }
});

test('italic runs skip bold and keep each italic', () => {
  assert.deepEqual(italicRuns('Say *tu* "you", not **bold**, and *vous avez* here.'), ['tu', 'vous avez']);
});

test('every French item in the course has an audio file', () => {
  const items = courseSpeakables();
  const missing = [...items.keys()].filter(key => !(key in pronunciations));
  assert.deepEqual(missing, [], 'run: npx tsx scripts/french-audio.ts');
  for (const [key, entry] of Object.entries(pronunciations)) {
    // Copied recordings are served by the app, the rest from Commons; phrases come from the API.
    if (entry.startsWith('*')) assert.ok(existsSync(`public${audioPath(key)}`), key);
    if (entry !== '') assert.match(entry, /^\*?[^/]+\/[0-9a-f]\/[0-9a-f]{2}\/LL-Q150_\(fra\)-/, key);
  }
  const ids = new Set([...items.keys()].map(audioId));
  assert.equal(ids.size, items.size, 'audio ids are unique');
});

test('single words use human recordings where Lingua Libre has them', () => {
  const words = Object.entries(pronunciations).filter(([key]) => !key.includes(' '));
  const human = words.filter(([, entry]) => entry !== '');
  assert.ok(human.length / words.length > 0.85, `${human.length} of ${words.length} words are human recordings`);
  assert.equal(pronounceKey('Tu as vu la rue ?'), 'tu as vu la rue');
  const tu = pronunciation('tu');
  assert.ok(tu?.src === audioPath('tu') || tu?.src.startsWith('https://upload.wikimedia.org/wikipedia/commons/transcoded/'));
  assert.ok(tu?.speaker && tu.page?.startsWith('https://commons.wikimedia.org/wiki/File:LL-Q150'));
});

test('the phrase voice only speaks course phrases that have no recording', async () => {
  const { GET } = await import('../src/app/api/french/say/route');
  const say = (key: string) => GET(new Request(`http://localhost/api/french/say?k=${encodeURIComponent(key)}`));
  assert.equal((await say('write me a poem')).status, 404);
  assert.equal((await say('tu')).status, 404, 'words with a human recording are not generated');
  const phrase = Object.keys(pronunciations).find(key => pronunciations[key] === '')!;
  assert.equal(pronunciation(phrase)?.src, `/api/french/say?k=${encodeURIComponent(phrase)}`);
});
