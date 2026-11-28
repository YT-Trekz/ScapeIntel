import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchJson, parseMapping, parsePrices, findItems, formatPrice, games, historyUrl, dailyHistory } from './market.js';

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

test('history uses the correct API parameters for each market', () => {
  assert.equal(historyUrl(games.osrs, 4151), `${games.osrs.api}/timeseries?timestep=24h&id=4151`);
  assert.equal(historyUrl(games.rs3, 4151), `${games.rs3.api}/timeseries?lookback=30d&id=4151`);
});

test('history includes a week ago and leaves missing prices empty', () => {
  const now = Date.UTC(2026, 10, 28, 12);
  const day = Date.UTC(2026, 10, 28) / 1000;
  const data = [
    { timestamp: day - 7 * 86400, avgHighPrice: 100, highPriceVolume: 1, avgLowPrice: null },
    { timestamp: day - 86400 + 3600, avgHighPrice: 120, highPriceVolume: 1, avgLowPrice: null },
    { timestamp: day - 86400 + 7200, avgHighPrice: 160, highPriceVolume: 3, avgLowPrice: 0, lowPriceVolume: 2 },
    { timestamp: day - 8 * 86400 + 23 * 3600, avgHighPrice: 500, highPriceVolume: 1 },
    { timestamp: day + 86400, avgHighPrice: 999, avgLowPrice: 999 },
  ];
  const points = dailyHistory({ data }, now);
  assert.equal(points.length, 8);
  assert.deepEqual(points[0], { timestamp: day - 7 * 86400, high: 100, low: null });
  assert.deepEqual(points[6], { timestamp: day - 86400, high: 150, low: 0 });
  assert.deepEqual(points[7], { timestamp: day, high: null, low: null });
  assert.throws(() => dailyHistory({ data: {} }, now), /Invalid/);
  assert.throws(() => dailyHistory({ data: [{ timestamp: day, avgHighPrice: 100 }] }, now), /volume/);
});
