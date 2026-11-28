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
