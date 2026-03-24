#!/usr/bin/env node

const { addMarketplace, listMarketplaces } = require('./marketplace');
const { installPlugin, listPlugins } = require('./plugin');

const args = process.argv.slice(2);
const command = args[0];
const subcommand = args[1];
const target = args[2];

function usage() {
  console.log(`Usage:
  cc-plugin marketplace add <owner/name>    Register a marketplace
  cc-plugin marketplace list                List registered marketplaces
  cc-plugin plugin install <name@marketplace>  Install a plugin
  cc-plugin plugin list                     List installed plugins`);
}

try {
  if (command === 'marketplace' && subcommand === 'add' && target) {
    addMarketplace(target);
  } else if (command === 'marketplace' && subcommand === 'list') {
    const marketplaces = listMarketplaces();
    if (marketplaces.length === 0) {
      console.log('No marketplaces registered.');
    } else {
      marketplaces.forEach(m => console.log(`  ${m.source} (${m.url})`));
    }
  } else if (command === 'plugin' && subcommand === 'install' && target) {
    installPlugin(target);
  } else if (command === 'plugin' && subcommand === 'list') {
    const plugins = listPlugins();
    if (plugins.length === 0) {
      console.log('No plugins installed.');
    } else {
      plugins.forEach(p => console.log(`  ${p.name}@${p.marketplace} (${p.version})`));
    }
  } else {
    usage();
    process.exit(1);
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
