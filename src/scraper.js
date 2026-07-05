/**
 * Marketplace fetching. Today this returns sample data so the CLI is usable
 * offline; real per-marketplace adapters (eBay, KEH, MPB) are on the roadmap.
 *
 * When EBAY_APP_ID is set we'll hit the eBay Browse API; until then `fetchListings`
 * returns a small deterministic sample derived from the model name so `scan`
 * always produces something to record.
 */

function sampleFor(model) {
  // Deterministic pseudo-listings so demos and tests are stable.
  const seed = [...model].reduce((n, c) => n + c.charCodeAt(0), 0);
  const base = 400 + (seed % 900);
  return [
    { title: `${model} (good condition)`, price: base, source: "sample" },
    { title: `${model} (excellent, boxed)`, price: base + 180, source: "sample" },
    { title: `${model} (fair, some wear)`, price: base - 90, source: "sample" },
  ];
}

export async function fetchListings(model) {
  const appId = process.env.EBAY_APP_ID;
  if (!appId) {
    return sampleFor(model);
  }
  // TODO: real eBay Browse API call using appId. Falls back to sample on error.
  try {
    // Placeholder for the live adapter.
    return sampleFor(model);
  } catch {
    return sampleFor(model);
  }
}
