export const games = {
  osrs: { label: 'Old School RuneScape', short: 'OSRS', api: 'https://prices.runescape.wiki/api/v1/osrs', images: 'https://oldschool.runescape.wiki/images/' },
  rs3: { label: 'RuneScape 3', short: 'RS3', api: 'https://prices.runescape.wiki/api/v2/rs', images: 'https://runescape.wiki/images/' },
};

export async function fetchJson(url, fetcher = fetch) {
  const response = await fetcher(url);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

export function parseMapping(data) {
  if (!Array.isArray(data)) throw new Error('Invalid item database response');
  return data.filter(item => item && Number.isInteger(item.id) && typeof item.name === 'string');
}

export function parsePrices(data) {
  if (!data || !data.data || typeof data.data !== 'object' || Array.isArray(data.data)) throw new Error('Invalid price response');
  return data.data;
}

export function findItems(items, query) {
  const term = query.trim().toLowerCase();
  return term ? items.filter(item => item.name.toLowerCase().includes(term)) : [];
}

export function formatPrice(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? `${value.toLocaleString('en-US')} GP` : 'Not available';
}

export function historyUrl(game, id) {
  const params = game === games.rs3 ? 'lookback=30d' : 'timestep=24h';
  return `${game.api}/timeseries?${params}&id=${encodeURIComponent(id)}`;
}

export function dailyHistory(response, now = Date.now()) {
  if (!response || !Array.isArray(response.data)) throw new Error('Invalid price history response');
  const validPrice = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
  const today = Math.floor(now / 86400000) * 86400;
  const days = Array.from({ length: 8 }, (_, index) => ({
    timestamp: today - (7 - index) * 86400,
    highTotal: 0, highVolume: 0, lowTotal: 0, lowVolume: 0,
  }));
  for (const point of response.data) {
    if (!point || !Number.isFinite(point.timestamp) || point.timestamp <= 0 || point.timestamp * 1000 > now) continue;
    const date = Math.floor(point.timestamp / 86400) * 86400;
    const day = days.find(entry => entry.timestamp === date);
    if (!day) continue;
    for (const [priceKey, volumeKey, side] of [
      ['avgHighPrice', 'highPriceVolume', 'high'],
      ['avgLowPrice', 'lowPriceVolume', 'low'],
    ]) {
      if (!validPrice(point[priceKey])) continue;
      const volume = point[volumeKey];
      if (!Number.isFinite(volume) || volume <= 0) throw new Error('Invalid price history volume');
      day[`${side}Total`] += point[priceKey] * volume;
      day[`${side}Volume`] += volume;
    }
  }
  return days.map(day => {
    return {
      timestamp: day.timestamp,
      high: day.highVolume ? day.highTotal / day.highVolume : null,
      low: day.lowVolume ? day.lowTotal / day.lowVolume : null,
    };
  });
}
