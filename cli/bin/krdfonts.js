#!/usr/bin/env node

const { install, remove, init, list } = require("../lib/commands");
const { version } = require("../package.json");

const args = process.argv.slice(2);
const command = args[0];

const HELP = `
  krdfonts — Kurdish Font Library CLI

  Usage:
    npx @yad-qasim/krdfonts install <category>              Install all fonts in a collection
    npx @yad-qasim/krdfonts install <category>/<font>       Install a specific font
    npx @yad-qasim/krdfonts remove <category>               Remove an installed collection
    npx @yad-qasim/krdfonts init                            Initialize fonts directory
    npx @yad-qasim/krdfonts list                            List all available fonts

  Examples:
    npx @yad-qasim/krdfonts install rudaw-fonts/rudawbold   Install a single font
    npx @yad-qasim/krdfonts install rudaw-fonts             Install entire collection
    npx @yad-qasim/krdfonts remove rudaw-fonts
    npx @yad-qasim/krdfonts init
`;

async function main() {
  if (command === "--version" || command === "-v") {
    console.log(version);
    process.exit(0);
  }

  if (!command || command === "--help" || command === "-h") {
    console.log(HELP);
    process.exit(0);
  }

  switch (command) {
    case "install": {
      const fontNames = args.slice(1);
      if (fontNames.length === 0) {
        console.error("Error: Please specify at least one collection or font.");
        console.error("Usage: npx @yad-qasim/krdfonts install <category>[/<font>]");
        process.exit(1);
      }
      await install(fontNames);
      break;
    }

    case "remove": {
      const fontNames = args.slice(1);
      if (fontNames.length === 0) {
        console.error("Error: Please specify at least one collection.");
        console.error("Usage: npx @yad-qasim/krdfonts remove <category>");
        process.exit(1);
      }
      await remove(fontNames);
      break;
    }

    case "init": {
      await init();
      break;
    }

    case "list": {
      await list();
      break;
    }

    default:
      console.error(`Unknown command: ${command}`);
      console.log(HELP);
      process.exit(1);
  }
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
