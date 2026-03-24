const fs = require('fs');
const path = require('path');

const CONFIG_DIR = path.join(__dirname, '..', 'config');
const MARKETPLACES_FILE = path.join(CONFIG_DIR, 'marketplaces.json');

function ensureConfig() {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
  if (!fs.existsSync(MARKETPLACES_FILE)) {
    fs.writeFileSync(MARKETPLACES_FILE, JSON.stringify({ marketplaces: [] }, null, 2));
  }
}

function loadMarketplaces() {
  ensureConfig();
  return JSON.parse(fs.readFileSync(MARKETPLACES_FILE, 'utf8'));
}

function saveMarketplaces(data) {
  ensureConfig();
  fs.writeFileSync(MARKETPLACES_FILE, JSON.stringify(data, null, 2) + '\n');
}

function addMarketplace(source) {
  const parts = source.split('/');
  if (parts.length !== 2) {
    throw new Error(`Invalid marketplace source: "${source}". Expected format: owner/name`);
  }

  const [owner, name] = parts;
  const data = loadMarketplaces();

  const existing = data.marketplaces.find(m => m.owner === owner && m.name === name);
  if (existing) {
    console.log(`Marketplace "${source}" is already registered.`);
    return existing;
  }

  const marketplace = {
    owner,
    name,
    source,
    url: `https://github.com/${owner}/${name}`,
    registeredAt: new Date().toISOString()
  };

  data.marketplaces.push(marketplace);
  saveMarketplaces(data);
  console.log(`Marketplace "${source}" registered successfully.`);
  return marketplace;
}

function listMarketplaces() {
  const data = loadMarketplaces();
  return data.marketplaces;
}

function getMarketplace(name) {
  const data = loadMarketplaces();
  return data.marketplaces.find(m => m.name === name || m.source === name);
}

module.exports = { addMarketplace, listMarketplaces, getMarketplace };
