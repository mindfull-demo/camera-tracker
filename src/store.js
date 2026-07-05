/**
 * Local persistence for watches and price history.
 * Everything lives under ~/.camera-tracker/ as plain JSON — no database.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const DIR = join(homedir(), ".camera-tracker");
const WATCHES = join(DIR, "watches.json");

function ensureDir() {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
}

function load() {
  ensureDir();
  if (!existsSync(WATCHES)) return [];
  try {
    return JSON.parse(readFileSync(WATCHES, "utf8"));
  } catch {
    return [];
  }
}

function save(watches) {
  ensureDir();
  writeFileSync(WATCHES, JSON.stringify(watches, null, 2));
}

export function addWatch(model, max) {
  const watches = load();
  const existing = watches.find((w) => w.model.toLowerCase() === model.toLowerCase());
  if (existing) {
    existing.max = max;
  } else {
    watches.push({ model, max, bestPrice: null, history: [] });
  }
  save(watches);
}

export function removeWatch(model) {
  const watches = load().filter((w) => w.model.toLowerCase() !== model.toLowerCase());
  save(watches);
}

export function listWatches() {
  return load();
}

export function recordListings(model, listings) {
  const watches = load();
  const w = watches.find((x) => x.model.toLowerCase() === model.toLowerCase());
  if (!w) return;
  const best = listings.reduce((lo, l) => (l.price < lo ? l.price : lo), Infinity);
  w.history.push({ at: new Date().toISOString(), count: listings.length, best });
  if (w.bestPrice === null || best < w.bestPrice) w.bestPrice = best;
  save(watches);
}
