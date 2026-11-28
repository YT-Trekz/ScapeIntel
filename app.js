import { games, fetchJson, parseMapping, parsePrices, findItems, formatPrice } from './market.js';

const $ = id => document.getElementById(id);
const database = {};
let selected = 'osrs';
let requestId = 0;
const cache = {};

function setStatus(message, error = false) {
  $('status').textContent = message;
  $('status').classList.toggle('error', error);
}

function updateConnection() {
  const count = Object.values(database).filter(Array.isArray).length;
  $('connection').innerHTML = '<span class="dot"></span> ';
  $('connection').append(`${count}/2 markets available`);
  $('connection').classList.toggle('offline', count < 2);
}

function updateMarket() {
  const game = games[selected];
  document.querySelectorAll('.game-option').forEach(button => {
    const active = button.dataset.game === selected;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $('market-chip').textContent = `${game.short} MARKET`;
  $('market-description').textContent = `Search the ${game.label} market.`;
  $('search-input').setAttribute('aria-label', `Search ${game.label} items`);
}

function priceRow(label, value, className) {
  const row = document.createElement('div');
  row.append(`${label}: `);
  const price = document.createElement('span');
  price.className = typeof value === 'number' && Number.isFinite(value) && value >= 0 ? className : 'price-empty';
  price.textContent = formatPrice(value);
  row.append(price);
  return row;
}

function createCard(item, prices, game) {
  const card = document.createElement('article');
  card.className = 'result-card';
  const icon = document.createElement('div');
  icon.className = 'item-icon';
  const image = document.createElement('img');
  image.alt = '';
  image.loading = 'lazy';
  image.src = game.images + encodeURIComponent((item.icon || `${item.name}.png`).replaceAll(' ', '_'));
  image.addEventListener('error', () => { image.hidden = true; });
  icon.append(image);
  const info = document.createElement('div');
  info.className = 'item-info';
  const name = document.createElement('div');
  name.className = 'item-name';
  name.textContent = item.name;
  const meta = document.createElement('div');
  meta.className = 'item-meta';
  meta.textContent = `ID: #${item.id} · High alch: ${formatPrice(item.highalch)}`;
  info.append(name, meta);
  const priceBox = document.createElement('div');
  priceBox.className = 'prices';
  priceBox.append(priceRow('Instant buy', prices?.high, 'price-buy'), priceRow('Instant sell', prices?.low, 'price-sell'));
  card.append(icon, info, priceBox);
  return card;
}

async function loadMarket(key) {
  try {
    database[key] = parseMapping(await fetchJson(`${games[key].api}/mapping`));
  } catch (error) {
    console.error(`Could not load ${games[key].label} item database:`, error);
    database[key] = null;
  }
  updateConnection();
}

async function search() {
  const id = ++requestId;
  const key = selected;
  const query = $('search-input').value.trim();
  if (!query) return;
  $('results').replaceChildren();
  $('result-count').textContent = '';
  if (database[key] === undefined) {
    setStatus(`The ${games[key].label} item database is still loading. Please try again shortly.`);
    return;
  }
  if (database[key] === null) {
    setStatus(`The ${games[key].label} item database is unavailable. Please reload the page and try again.`, true);
    return;
  }
  const matches = findItems(database[key], query);
  if (!matches.length) {
    setStatus(`No items found for "${query}". Try another search.`);
    return;
  }
  setStatus('Fetching the latest market prices…');
  try {
    if (!cache[key] || Date.now() - cache[key].time > 60000) {
      const prices = parsePrices(await fetchJson(`${games[key].api}/latest`));
      cache[key] = { prices, time: Date.now() };
    }
    if (id !== requestId) return;
    const fragment = document.createDocumentFragment();
    matches.forEach(item => fragment.append(createCard(item, cache[key].prices[item.id], games[key])));
    $('results').replaceChildren(fragment);
    $('result-count').textContent = `${matches.length.toLocaleString('en-US')} ${matches.length === 1 ? 'item' : 'items'}`;
    setStatus('');
  } catch (error) {
    if (id !== requestId) return;
    console.error(`Could not load ${games[key].label} prices:`, error);
    setStatus('Prices could not be loaded. Please try again.', true);
  }
}

document.querySelectorAll('.game-option').forEach(button => button.addEventListener('click', () => {
  if (selected === button.dataset.game) return;
  selected = button.dataset.game;
  requestId++;
  $('search-input').value = '';
  $('results').replaceChildren();
  $('result-count').textContent = '';
  updateMarket();
  setStatus(database[selected] === null ? `The ${games[selected].label} item database is unavailable. Please reload the page and try again.` : 'Search for an item to see market prices.', database[selected] === null);
}));
$('search-form').addEventListener('submit', event => { event.preventDefault(); search(); });

Promise.all(Object.keys(games).map(loadMarket)).then(() => {
  if (database[selected] === null) setStatus(`The ${games[selected].label} item database is unavailable. Please reload the page and try again.`, true);
});
