# Reproduce three different outcomes

[Open the free BTC/ETH portfolio example](https://jianweiweng05.github.io/qsx-crypto-risk-planner/portfolio.html) · [Import your own CSV](https://jianweiweng05.github.io/qsx-crypto-risk-planner/#importData) · [中文](examples.zh-CN.md)

The 50/50 BTC/ETH example is a historical spot simulation, not a live account. The frozen public fixture in `combo-history.js` is rebased to 100 on 2023-12-31 and runs through 2026-10-31. Here are **all three calendar slices** of those same paths. They are consecutive path segments, rebased at each window's starting point for measurement, not newly started investments or independent trials.

| Period | Direct holding: return / month-end drawdown | Free rule: return / month-end drawdown | What it demonstrates |
| --- | ---: | ---: | --- |
| Jan–Dec 2024 | +83.61% / 23.98% | +71.45% / 21.99% | Lower risk came with less upside. |
| Jan–Dec 2025 | −8.18% / 28.90% | −10.65% / 25.94% | Drawdown was smaller, but the final loss was larger. |
| Jan–Oct 2026 | −16.35% / 38.51% | −6.47% / 20.21% | Both loss and drawdown were smaller. |

The **month-end** drawdown numbers use only the published observations; they can miss deeper intramonth losses. They are not the daily drawdown shown on the full-period portfolio page (58.50% and 41.94%), nor the separate QSX research archive drawn on Daily Allocation. That archive includes partly different valuation prices. No parameter was optimized for these slices.

## Same input, same rule

Online and downloaded copies of the same commit run the same JavaScript. To get an identical result, keep **data source, interval, cutoff, date, peer roster, selected coin/mix, fees and benchmark** identical. Do not confuse these independent paths:

| Tool | Exact input |
| --- | --- |
| Daily free reading | Binance USDT spot, `1d` klines with `timeZone=12`; the final bar must close immediately before **12:00 UTC** (20:00 Beijing time). Use 200 consecutive completed periods, including the latest close, for MA200. BTC is excluded from breadth. BTC below or equal to its MA gives 50%, otherwise the peer test can give 75% or 100%. |
| Historical portfolio | The fixed public rule sequence in `combo-history.js`; Binance UTC-midnight spot closes; 50/50 BTC and ETH **initial** weights for the default example, relative coin allocation drifts. The free signal uses the prior close and the two paths pay 0.10% on traded notional; no interest or slippage. |
| Your own CSV replay | `date,symbol,close` (uppercase BTC and peer IDs), a common completed daily cutoff, at least 201 consecutive BTC closes to replay, fee 0.10%, selected coin and fixed benchmark (default 70%). The first 30 distinct non-BTC symbols determine the breadth roster in input order. Imported rows are not necessarily the official historical panel. |

For exact current daily breadth, the fixed roster is **ETH BNB SOL XRP DOGE ADA AVAX LINK LTC NEAR UNI AAVE ARB OP SUI RENDER FET TAO PEPE**, 19 non-BTC coins. At least 80% must have valid 200-day windows (and at least five), and missing-data outcomes must make the fewer-than-half or at-least-half verdict certain; otherwise the BTC-only rule applies. Transport failures are not treated as missing history. If BTC is below its MA, peers are not needed to determine the 50% result. When copying a noon close to the CSV calculator, label its ending date consistently and wait until the next UTC date, since the CSV tool accepts only date labels before today UTC. Or use the manual calculator with exactly those BTC close, mean, and breadth counts. A restored dated reading is **not** verification of the latest cutoff.

## Run the same example locally

Download/unzip, open `portfolio.html` and click BTC/ETH example to restore the saved spot result. It works even without market-data access. Clicking Run comparison attempts to fetch the same historical spot closes. No live signal, new cutoff or paid product is required.

With Node.js installed, from the repo folder:

```sh
node scripts/check_examples.js       # all 3 calendar slices, no network
node --test *.test.js                # offline regression suite
node scripts/check_spot_example.js   # optional: refetch spot closes and verify all 35 NAV points/summary
```

The CSV calculator's [downloadable example](../examples/synthetic-prices.csv) generates the exact same **synthetic** data as the browser demo. Import the file online or locally; select BTC, fee 0.10% (fixed by the UI), benchmark 70%. With that same input the latest synthetic allocation is 100%, the replay return is 5.61% and daily maximum drawdown is 25.61%; holding return 2.31% / drawdown 39.29%, fixed 70% return 1.66% / drawdown 29.47%. These are test data, not real market performance.

See the separate [35-asset study](spot-case.md) for why lower exposure alone can reduce drawdown. Data integrity, trading costs and the limits of historical simulations still matter.
