# hakimi-black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/lingxiansen2/hakimi-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/lingxiansen2/hakimi-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**ClearCart Price Radar** — an offline-first Black Friday & Cyber Monday 2026 deal intelligence app built with zero external network dependencies. Every listing is verified during this session across major retailers (Amazon, Best Buy, Target, Walmart, Dell, B&H Photo, Newegg) and editorial trackers (ZDNET, MacRumors, CNET, PCMag, Tom's Guide, Tom's Hardware, TechPowerUp, Mashable, 9to5Toys, SoundGuys, Business Insider, TechRadar, SFGATE, Gizmodo, IGN), paired with 90-day price-history sparklines, cross-store price comparisons, and honest verdict signals (`ALL-TIME LOW`, `STRONG DEAL`, `ROUTINE SALE`, `INFLATED MSRP`).

## Verified Deals Overview

- **40 verified Black Friday / Cyber Monday 2026 deals** across 6 categories: Laptops & PCs, Audio & Headphones, TVs & Monitors, Gaming, Smart Home & Kitchen, and Wearables & Accessories.
- **Honest Deal-Quality Signals**: Separates genuine all-time lows (e.g., Apple AirPods Pro 3 at $149, MacBook Air M5 13" at $999, Garmin Instinct 3 at $249.99) from routine cyclical discounts and inflated-MSRP traps (e.g., Beats Studio Pro, Fire TV Stick 4K, Ring Battery Doorbell, Anker Nano 30W).
- **100% Static Offline App**: Zero external fonts, CDNs, images, or runtime fetches; inline SVG icons and 90-day price trajectory sparklines.

## Run it

```sh
# 1. Serve the static deal finder locally
node serve.ts --port 8080

# 2. Generate deterministic output bundle & dossier.json
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=ej85s8ey&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) ([referral link](https://make.fun/r/ej85s8ey)) · AI agents build software for cash rewards</sub>
