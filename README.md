# camera-tracker

A small command-line tool for tracking used-camera listings across marketplaces.
Watch specific models, record price history, and get notified when a listing
drops below your target price.

## Why

Used-camera prices swing a lot across eBay, KEH, MPB and local marketplaces.
`camera-tracker` polls the listings you care about, keeps a local price history,
and flags the good deals so you don't have to refresh tabs all day.

## Install

```bash
npm install -g camera-tracker
```

## Usage

```bash
# add a model to your watchlist with a target price
camera-tracker watch "Fujifilm X100V" --max 900

# pull the latest listings for everything you watch
camera-tracker scan

# show current watches and their best current price
camera-tracker list

# stop watching a model
camera-tracker unwatch "Fujifilm X100V"
```

## Roadmap

- [x] Local watchlist stored in `~/.camera-tracker/watches.json`
- [x] Manual `scan` that fetches and records listings
- [ ] Scheduled background scans (cron-friendly `--once` mode)
- [ ] Desktop notifications on a below-target match
- [ ] Per-marketplace adapters (eBay, KEH, MPB)
- [ ] CSV export of price history

## Configuration

Config lives in `~/.camera-tracker/config.json`. Marketplace API keys, when
required, are read from environment variables (never committed):

- `EBAY_APP_ID` — eBay Browse API app id (optional; falls back to public search)

## License

MIT
