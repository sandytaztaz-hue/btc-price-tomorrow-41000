# Strategy — Bitcoin $41,000 at the Dec 7 00:00 UTC daily close

## The target

The judge scores one exact Bitcoin price for the Binance BTC/USDT daily
close at 00:00 UTC on 2026-12-07, the day after the entry deadline, plus
one sentence of reasoning. The program writes exactly that to
`/output/entry.txt`: one price, one reason, 1–280 characters.

## The data (live, fetched at build time)

Source: CoinGecko public API, fetched 2026-12-05 16:18 UTC, stored in
`market-data.json` (the grading sandbox has no network, so the snapshot
ships in the repo and the program derives the call from it):

- Price: **$42,459**, down **17.3% in 24 hours**.
- Seven daily closes: $59,331 → $59,963 → $59,552 → $59,633 → $58,890 →
  $52,886 → $45,365 → $42,352. A week-long slide that turned into a
  cliff on Dec 5.
- 24-hour volume: **$115B** — roughly 4–7x a normal day. This is
  capitulation volume, not a quiet drift.
- Hourly closes over the last 12 hours made **lower highs** ($45,130 down
  to $42,218) and the bounce off the **$41,334 intraday low** faded within
  two hours. The bounce failed; sellers are still in control.

## The formula

Capitulation-continuation: after a one-day crash of this size the slide
keeps going into the next daily close, but at a moderated pace — one fifth
of the 24-hour move carries over:

```
predicted = round100(price * (1 + 0.20 * change24h))
          = round100(42,459 * (1 + 0.20 * -0.1726))
          = round100(40,993)
          = $41,000
```

Why not a bounce call: a dead-cat bounce needs the hourly chart to print a
higher high or the volume to dry up. Neither happened — the bounce off
$41,334 failed fast on huge volume. Why not a much lower number: the
$41,334 low held on the first test and the pace of the fall was already
slowing into the close, so a further ~3.4% slide to $41,000, not another
17% leg down, is the honest central call.

## The entry text

```
Bitcoin: $41,000 at the Dec 7 00:00 UTC daily close. A 17.3% 24-hour crash to $42,459 on $115B volume, with hourly lower highs and a failed bounce off the $41,334 low, keeps momentum pointed down into the close.
```

One exact price ($41,000, stated once). One reason sentence naming a
concrete level (the $41,334 low), a flow ($115B volume) and a pattern
(hourly lower highs, failed bounce). No range, no second guess, no hedge.

## Verification (run at build time)

- `node main.ts` exits 0 and writes `/output/entry.txt` (211 characters,
  inside the 1–280 gate); the program reads the file back and fails loudly
  if it differs from the computed text.
- The output is deterministic: same snapshot in, same 211 characters out,
  every run — the grading sandbox runs it twice with no network and gets
  the same entry both times.
