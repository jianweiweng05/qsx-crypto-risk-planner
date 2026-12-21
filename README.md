# QSX Crypto Risk Planner

**A free crypto drawdown risk tool. See how much of your crypto budget the model would hold, and how much it would leave in cash.**

**[See the free daily allocation online](https://jianweiweng05.github.io/qsx-crypto-risk-planner/?via=readme#dailyAllocation)** · [中文在线试用](https://jianweiweng05.github.io/qsx-crypto-risk-planner/zh.html?via=readme#dailyAllocation) · [中文说明](README.zh-CN.md) · [Sample CSV](examples/synthetic-prices.csv)

**[Test My Portfolio](https://jianweiweng05.github.io/qsx-crypto-risk-planner/portfolio.html?via=readme)**: choose 1–5 coins and compare the same mix with and without the free risk rule.

### Two-minute walkthrough

1. Open Daily Allocation. At 75%, a 10,000 USDT crypto budget maps to 7,500 USDT in coins and 2,500 USDT in cash. Check the date: offline, you see the last verified reading.
2. Go to Test My Portfolio and select the BTC/ETH example. In the January 2024–October 2026 backtest, maximum drawdown was 58.49% for the 50/50 buy-and-hold basket and 41.94% with the free rule. The paid BTC/ETH model is a separate historical reference; click its name to see the delivery sample.
3. To try your mix, choose 1–5 coins, make weights total 100%, and run the comparison. Custom mixes need a connection to Binance's public spot history. The default example is available offline. The results compare the same mix with and without the free rule; they are not forecasts.

A transparent, open-source exposure calculator for a spot crypto basket. It shows a **50%, 75%, or 100%** model allocation, why it changed, and how far your current holdings are from that amount. No signup, API key, wallet, leverage, or automatic trading. Your files stay in your browser.

**[35-asset spot case](docs/spot-case.md)** · The rule reduced drawdown versus holding all 35 assets individually. Only 2 also beat a fixed 70% allocation on both return and drawdown.

[![Real BTC/ETH comparison: hold, Free Allocation and Overlay](docs/demo.png)](https://jianweiweng05.github.io/qsx-crypto-risk-planner/?via=readme#dailyAllocation)

The main chart uses the same published 2024–October 2026 BTC/ETH history as [Today’s Allocation on QuantScopeX](https://www.quantscopex.com/position?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme). Overlay is a separate paid allocation model; the chart contains only delayed month-end equity and summary metrics, not member positions or live signals.

The synthetic demo ends at a model allocation of 100%. To try a different snapshot, click **Load manual example**. It gives 75%. With a 10,000 budget and 9,000 already invested, that works out to a target of 7,500, or 1,500 below current holdings. The tool does not decide which coins to buy or sell.

| Observed conditions | Model exposure |
| --- | ---: |
| BTC close at or below its 200-day moving average | 50% |
| BTC above its average; fewer than half of the eligible coins above their own averages | 75% |
| BTC above its average; weakness not confirmed | 100% |

**How to read it:** Multiply your crypto budget by the displayed allocation to get the model’s invested amount; the rest stays in cash. BTC’s 200-day average measures trend, and breadth checks whether other coins are moving with it. The daily cutoff is 12:00 UTC. The downloaded page reads the public GitHub snapshot when online and shows the last dated reading otherwise; there is no intraday feed.

## Use your own data

- **File:** use a plain CSV with the exact header `date,symbol,close`. Include BTC (symbol `BTC`) and up to 60 other symbols. The first 30 distinct non-BTC symbols, in first-appearance order, define the fixed market-breadth roster; all uploaded assets can be tested individually. Use one completed UTC daily close per symbol and date; provide at least 200 consecutive days for each symbol you want counted. Do not mix price sources or cutoff times. A fixed basket is supported here; a point-in-time backtest must use the roster actually eligible at each date.
- **Manual:** enter the BTC close and MA200. For breadth, enter **number above / number with usable data / number eligible**. Exclude BTC from breadth. Choose liquid, distinct coins; exclude stablecoins, wrapped/duplicate assets and leveraged tokens. Leaving all three counts blank uses BTC only.
- **Coverage:** breadth needs at least five eligible coins and at least 80% of their inputs available (and at least five valid). Near the 50% threshold, if the missing observations could change the verdict, the tool explicitly uses the BTC rule alone. Historical or delayed dates are labeled; the free public snapshot updates daily, not intraday.
- **Offline:** clone or download the repository, then open `index.html`. The sample price CSV is **synthetic**, not market history. Using your own permitted data is supported. Run `node --test radar.test.js` to verify the rules; no packages are required.

The percentages are a simple research baseline, not predictions or a guarantee on drawdown. They refer to the budget you choose for crypto, not your whole net worth. A same-day signal does not imply same-close execution in a backtest.

**After downloading:** Unzip, open `index.html`, and the first card will try to read the latest verified allocation from GitHub. No visit to the QSX website is required. While offline or awaiting new data, the last available snapshot is clearly dated. Manual and CSV research still run offline.

## Local backtest

Click **Run sample backtest** to select any of 41 synthetic examples and compare Free Allocation, buy-and-hold, and your chosen fixed exposure. The example is synthetic. Import your own price panel for a like-for-like comparison and optionally export the daily curves. At least 201 consecutive BTC closes are needed; longer samples are more informative. The signal formed on day T first trades at day T+1 close. The paths start with cash, each executed rebalance pays 10 bp of traded notional, and cash earns zero. The input roster is fixed; it is not a prebuilt point-in-time crypto universe. The real historical comparison is separate from uploaded or synthetic prices.

Fixed exposure rebalances daily at the weight you choose. The default 70% is an illustrative benchmark, not a recommendation or a weight fitted to your results. The separate website-compatible CSV retains the original columns, including the MA-only audit benchmark for compatibility.

The downloadable synthetic sample is generated by the same code as the browser demo. Regenerate with `node -p 'require("./demo.js")()' > examples/synthetic-prices.csv`. Imported files are processed locally; visiting the hosted page itself still makes ordinary requests to GitHub Pages.

## Separate paid products on QuantScopeX

- [Overlay](https://www.quantscopex.com/tools?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme#overlay-subscription): a separate risk model for the total exposure of your existing crypto basket.
- [BTC/ETH model portfolio](https://www.quantscopex.com/model-portfolios?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme): a separate two-asset portfolio model.

Their algorithms, weights, live signals and proprietary history are not part of this repository. The free calculator does not call these products or require a subscription.

[MIT license](LICENSE) for the calculator code; third-party market data are not included or relicensed. Research and education only.
