const fs = require('fs');
const path = require('path');
const { getMarketplace } = require('./marketplace');

const CONFIG_DIR = path.join(__dirname, '..', 'config');
const PLUGINS_FILE = path.join(CONFIG_DIR, 'plugins.json');
const PLUGINS_DIR = path.join(__dirname, '..', 'plugins');

function ensureConfig() {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
  if (!fs.existsSync(PLUGINS_FILE)) {
    fs.writeFileSync(PLUGINS_FILE, JSON.stringify({ plugins: [] }, null, 2));
  }
  if (!fs.existsSync(PLUGINS_DIR)) {
    fs.mkdirSync(PLUGINS_DIR, { recursive: true });
  }
}

function loadPlugins() {
  ensureConfig();
  return JSON.parse(fs.readFileSync(PLUGINS_FILE, 'utf8'));
}

function savePlugins(data) {
  ensureConfig();
  fs.writeFileSync(PLUGINS_FILE, JSON.stringify(data, null, 2) + '\n');
}

function installPlugin(pluginSpec) {
  const atIndex = pluginSpec.indexOf('@');
  if (atIndex === -1) {
    throw new Error(`Invalid plugin spec: "${pluginSpec}". Expected format: pluginName@marketplaceName`);
  }

  const pluginName = pluginSpec.substring(0, atIndex);
  const marketplaceName = pluginSpec.substring(atIndex + 1);

  const marketplace = getMarketplace(marketplaceName);
  if (!marketplace) {
    throw new Error(`Marketplace "${marketplaceName}" not found. Register it first with: marketplace add owner/${marketplaceName}`);
  }

  const data = loadPlugins();
  const existing = data.plugins.find(p => p.name === pluginName && p.marketplace === marketplaceName);
  if (existing) {
    console.log(`Plugin "${pluginName}" from "${marketplaceName}" is already installed.`);
    return existing;
  }

  const plugin = {
    name: pluginName,
    marketplace: marketplaceName,
    marketplaceSource: marketplace.source,
    version: 'latest',
    installedAt: new Date().toISOString(),
    enabled: true
  };

  // Create plugin directory
  const pluginDir = path.join(PLUGINS_DIR, pluginName);
  if (!fs.existsSync(pluginDir)) {
    fs.mkdirSync(pluginDir, { recursive: true });
  }

  // Write plugin manifest
  const manifest = {
    name: pluginName,
    marketplace: marketplace.source,
    version: 'latest',
    description: `${pluginName} plugin from ${marketplace.source}`,
    enabled: true
  };
  fs.writeFileSync(path.join(pluginDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  data.plugins.push(plugin);
  savePlugins(data);
  console.log(`Plugin "${pluginName}" installed from marketplace "${marketplaceName}".`);
  return plugin;
}

function listPlugins() {
  const data = loadPlugins();
  return data.plugins;
}

module.exports = { installPlugin, listPlugins };
