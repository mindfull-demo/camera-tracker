#!/usr/bin/env node
/**
 * camera-tracker — CLI entrypoint.
 * Parses the subcommand and dispatches. Kept deliberately small; the real work
 * lives in store.js (persistence) and scraper.js (fetching listings).
 */
import { addWatch, removeWatch, listWatches, recordListings } from "./store.js";
import { fetchListings } from "./scraper.js";

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  const positional = [];
  for (let i = 0; i < rest.length; i++) {
    const token = rest[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { command, positional, flags };
}

async function main() {
  const { command, positional, flags } = parseArgs(process.argv.slice(2));

  switch (command) {
    case "watch": {
      const model = positional.join(" ").trim();
      if (!model) return fail("watch needs a model, e.g. camera-tracker watch \"Sony A7 III\" --max 1200");
      const max = flags.max ? Number(flags.max) : null;
      addWatch(model, max);
      console.log(`Watching "${model}"${max ? ` under $${max}` : ""}.`);
      break;
    }
    case "unwatch": {
      const model = positional.join(" ").trim();
      if (!model) return fail("unwatch needs a model name");
      removeWatch(model);
      console.log(`Stopped watching "${model}".`);
      break;
    }
    case "scan": {
      const watches = listWatches();
      if (watches.length === 0) return console.log("No watches yet. Add one with `camera-tracker watch`.");
      for (const w of watches) {
        const listings = await fetchListings(w.model);
        recordListings(w.model, listings);
        const best = listings.reduce((lo, l) => (l.price < lo ? l.price : lo), Infinity);
        const hit = w.max && best <= w.max ? "  ✓ below target" : "";
        console.log(`${w.model}: ${listings.length} listings, best $${best}${hit}`);
      }
      break;
    }
    case "list": {
      const watches = listWatches();
      if (watches.length === 0) return console.log("No watches yet.");
      for (const w of watches) {
        console.log(`- ${w.model}${w.max ? ` (target $${w.max})` : ""} — best seen $${w.bestPrice ?? "?"}`);
      }
      break;
    }
    default:
      console.log("Usage: camera-tracker <watch|unwatch|scan|list> [args]");
  }
}

function fail(message) {
  console.error(`error: ${message}`);
  process.exitCode = 1;
}

main().catch((err) => {
  console.error("unexpected error:", err.message);
  process.exitCode = 1;
});
