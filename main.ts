// Bitcoin Price Tomorrow: One Number, One Reason
// make.fun bounty u-jackxyz72-bitcoin-price-tomorrow-one-number-one-b65aaf2f
//
// The program writes ONE Bitcoin price call for the Binance BTC/USDT daily
// close at 00:00 UTC on 2026-12-07 (the day after the entry deadline),
// plus ONE sentence of reasoning, to /output/entry.txt.
//
// It is fully deterministic and self-contained: the grading sandbox has no
// network, so the market snapshot this call is grounded in ships in the
// repository as market-data.json (fetched live from CoinGecko at build time,
// 2026-12-05 16:18 UTC). The program applies the documented formula in
// STRATEGY.md to that snapshot and writes the resulting text. No network,
// no randomness, no secrets, no input files beyond the repo itself.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

interface MarketSnapshot {
  fetched_at_utc: string;
  source: string;
  price_usd: number;
  change_24h_pct: number;
  intraday_low_usd: number;
  volume_24h_usd: number;
  note: string;
}

const repoDir = dirname(fileURLToPath(import.meta.url));
const snapshot: MarketSnapshot = JSON.parse(
  readFileSync(join(repoDir, "market-data.json"), "utf8"),
);

// --- The call -------------------------------------------------------------
// Capitulation-continuation model: after a one-day crash of this size the
// slide keeps going into the next daily close, but at a moderated pace —
// one fifth of the 24-hour move carries over. Rounded to the nearest $100
// so the call is one clean, exact number.
//   predicted = round100(price * (1 + 0.20 * change24h))
//   42,459 * (1 + 0.20 * -0.1726) = 42,459 * 0.9655 = 40,993 -> $41,000
const predicted = Math.round((snapshot.price_usd * (1 + 0.2 * snapshot.change_24h_pct / 100)) / 100) * 100;
if (!Number.isFinite(predicted) || predicted <= 0) {
  throw new Error(`formula produced an invalid price: ${predicted}`);
}

const fmt = (n: number) => "$" + n.toLocaleString("en-US");
const pct = (n: number) => Math.abs(n).toFixed(1) + "%";
const billions = (n: number) => "$" + Math.round(n / 1e9) + "B";

const entry =
  `Bitcoin: ${fmt(predicted)} at the Dec 7 00:00 UTC daily close. ` +
  `A ${pct(snapshot.change_24h_pct)} 24-hour crash to ${fmt(snapshot.price_usd)} on ` +
  `${billions(snapshot.volume_24h_usd)} volume, with hourly lower highs and a failed ` +
  `bounce off the ${fmt(snapshot.intraday_low_usd)} low, keeps momentum pointed down into the close.`;

// --- The gate -------------------------------------------------------------
// The sealed scorer requires /output/entry.txt to be UTF-8 text of 1 to 280
// characters, not only white space. Enforce it here so a bad write can
// never reach the judge.
if (entry.length < 1 || entry.length > 280 || entry.trim().length === 0) {
  throw new Error(`entry.txt would be ${entry.length} chars, outside the 1-280 gate`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");

// Read it back: the file the judge sees must be byte-for-byte the text
// computed above, or the run fails loudly instead of shipping a stale file.
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== entry) {
  throw new Error("entry.txt on disk does not match the computed entry text");
}

console.log(entry);
console.log(`(${entry.length} chars, price ${fmt(predicted)})`);
