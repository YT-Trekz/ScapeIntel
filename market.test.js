import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchJson, parseMapping, parsePrices, findItems, formatPrice } from './market.js';

test('mapping and search ignore malformed entries and match case-insensitively', () => {
  const items = parseMapping([{ id: 1, name: 'Dragon scimitar' }, { id: 2, name: 'Shark' }, null, { id: 3 }]);
  assert.deepEqual(findItems(items, ' DRAGON '), [items[0]]);
  assert.deepEqual(findItems(items, '  '), []);
  assert.throws(() => parseMapping({}), /Invalid/);
});

test('prices retain zero and distinguish missing prices', () => {
  assert.equal(formatPrice(0), '0 GP');
  assert.equal(formatPrice(1234567), '1,234,567 GP');
  assert.equal(formatPrice(null), 'Not available');
  assert.equal(formatPrice(-1), 'Not available');
  assert.deepEqual(parsePrices({ data: { 1: { high: 12, low: 10 } } }), { 1: { high: 12, low: 10 } });
  assert.throws(() => parsePrices({}), /Invalid/);
});

test('network errors are surfaced', async () => {
  await assert.rejects(fetchJson('test', async () => ({ ok: false, status: 503 })), /503/);
});
