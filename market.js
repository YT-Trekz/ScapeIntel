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
  const points = response.data.filter(point =>
    point && Number.isFinite(point.timestamp) && point.timestamp > 0 &&
    point.timestamp * 1000 <= now &&
    (validPrice(point.avgHighPrice) || validPrice(point.avgLowPrice))
  );
  const today = Math.floor(now / 86400000) * 86400;
  return Array.from({ length: 8 }, (_, index) => {
    const target = today - (7 - index) * 86400;
    const nearest = points.reduce((best, point) =>
      Math.abs(point.timestamp - target) < Math.abs((best?.timestamp ?? Infinity) - target) ? point : best, null);
    if (!nearest || Math.abs(nearest.timestamp - target) > 43200) return { timestamp: target, high: null, low: null };
    return {
      timestamp: nearest.timestamp,
      high: validPrice(nearest.avgHighPrice) ? nearest.avgHighPrice : null,
      low: validPrice(nearest.avgLowPrice) ? nearest.avgLowPrice : null,
    };
  });
}
