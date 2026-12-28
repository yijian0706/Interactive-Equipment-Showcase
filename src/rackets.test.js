import assert from 'node:assert/strict';
import test from 'node:test';
import { RACKETS, addTo, byId, feel, readBag, total, verdict, zoneAt } from './rackets.js';

test('every spot on the court gives a racket', () => {
  for (let x = 0; x <= 1; x += .05) for (let y = 0; y <= 1; y += .05) assert.ok(byId(zoneAt(x, y)));
  assert.deepEqual([zoneAt(.5, .1), zoneAt(.5, .5), zoneAt(.05, .5), zoneAt(.5, .95)], ['jaring', 'angin', 'tembok', 'kilat']);
});
test('the comparison names the heavier head first, whichever side it is on', () => {
  const [k, a] = [byId('kilat'), byId('angin')];
  assert.equal(verdict(k, a), verdict(a, k));
  assert.match(verdict(k, a), /^Kilat is 6 g heavier and balances 13 mm/);
  for (const r of RACKETS) for (const s of RACKETS) assert.doesNotMatch(verdict(r, s), /-\d|undefined|NaN/);
});
test('tension reads from lively to tight', () => { assert.match(feel(18, 30), /Lively/); assert.match(feel(24, 30), /Balanced/); assert.match(feel(30, 30), /Tight/); });
test('the bag adds up, and broken storage gives an empty bag', () => {
  let bag = addTo(addTo(addTo([], 'kilat', 24), 'kilat', 24), 'mula', 20);
  assert.equal(bag.length, 2); assert.equal(total(bag), 689 * 2 + 289);
  assert.deepEqual(readBag(JSON.stringify(bag)), bag);
  for (const bad of ['', 'null', '{}', '[null]', '[{"id":"x","lb":24,"qty":1}]', '[{"id":"mula","lb":30,"qty":1}]', '[{"id":"mula","lb":20,"qty":-3}]']) assert.deepEqual(readBag(bad), []);
});
