# QSX Crypto Risk Planner

**A free crypto drawdown risk tool. See how much of your crypto budget the model would hold, and how much it would leave in cash.**

> **Help improve this free tool.** We welcome practical ideas on risk analysis, usability, data or methodology. [Feedback ↗](https://github.com/jianweiweng05/qsx-crypto-risk-planner/issues/new?template=feature_request.yml) (GitHub sign-in; public issue, no private trading/account data).

### Start in three ways

- **[Use online now](https://jianweiweng05.github.io/qsx-crypto-risk-planner/?via=readme#dailyAllocation)** — today's free allocation; no account or installation.
- **[Download ZIP](https://github.com/jianweiweng05/qsx-crypto-risk-planner/archive/refs/heads/main.zip)** — unzip and open `index.html`; the exact same free rule calculates from public data in your own browser.
- **[Import your own CSV](https://jianweiweng05.github.io/qsx-crypto-risk-planner/?via=readme#importData)** — use [sample CSV](examples/synthetic-prices.csv) first (synthetic, not live). Your file stays in the browser.

[中文在线试用](https://jianweiweng05.github.io/qsx-crypto-risk-planner/zh.html?via=readme#dailyAllocation) · [中文说明](README.zh-CN.md)

**[Test my portfolio](https://jianweiweng05.github.io/qsx-crypto-risk-planner/portfolio.html?via=readme)** — choose 1–5 coins and compare an existing mix with and without the free risk rule. In the frozen 50/50 BTC/ETH spot illustration (Jan 2024–Oct 2026), the maximum daily drawdown was 58.50% for direct holding and 41.94% with the free rule. It is not a live track record.

[![Verified BTC/ETH spot example: direct holding vs free risk rule](docs/portfolio-demo.png)](https://jianweiweng05.github.io/qsx-crypto-risk-planner/portfolio.html?via=readme)

### Two-minute walkthrough

1. Read the daily date and invested/cash amount for your chosen budget. If public prices are inaccessible, the last dated reading is clearly marked.
2. Test the BTC/ETH example, or choose 1–5 coins, enter weights totaling 100%, and select Run comparison.
3. Open the CSV calculator, import your prices (or the synthetic sample) and compare a selected coin with fixed exposure and holding.

A transparent, open-source exposure calculator for a spot crypto basket. It shows a **50%, 75%, or 100%** model allocation, why it changed, and how far your current holdings are from that amount. No signup, API key, wallet, leverage, or automatic trading. Your files stay in your browser.

**[35-asset spot case](docs/spot-case.md)** · The rule reduced drawdown versus holding all 35 assets individually. Only 2 also beat a fixed 70% allocation on both return and drawdown.

[View the separate archived comparison with Overlay](https://jianweiweng05.github.io/qsx-crypto-risk-planner/?via=readme#replay) · [Chart preview](docs/demo.png)

The main chart uses the same published 2024–October 2026 BTC/ETH history as [Today’s Allocation on QuantScopeX](https://www.quantscopex.com/position?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme). Overlay is a separate paid allocation model; the chart contains only delayed month-end equity and summary metrics, not member positions or live signals.

The synthetic demo ends at a model allocation of 100%. To try a different snapshot, click **Load manual example**. It gives 75%. With a 10,000 budget and 9,000 already invested, that works out to a target of 7,500, or 1,500 below current holdings. The tool does not decide which coins to buy or sell.

| Observed conditions | Model exposure |
| --- | ---: |
| BTC close at or below its 200-day moving average | 50% |
| BTC above its average; fewer than half of the eligible coins above their own averages | 75% |
| BTC above its average; weakness not confirmed | 100% |

**How to read it:** Multiply your crypto budget by the displayed allocation to get the model’s invested amount; the rest stays in cash. BTC’s 200-day average measures trend, and breadth checks whether other coins are moving with it. The daily cutoff is 12:00 UTC. The tool calculates locally from completed Binance USDT spot candles. It does not follow intraday price moves.

## Three completed periods: when does the free rule help?

[Reproducible BTC/ETH spot case breakdown](docs/examples.md) uses every calendar slice of the same frozen monthly equity path, not selected examples: 2024 (upside cost), 2025 (less drawdown, lower return), and January–October 2026 (less drawdown and less loss). The table measures **month-end** drawdown only and is distinct from the full-sample daily drawdown above.

## Use your own data

- **File:** use a plain CSV with the exact header `date,symbol,close`. Include BTC (symbol `BTC`) and up to 60 other symbols. The first 30 distinct non-BTC symbols, in first-appearance order, define the fixed market-breadth roster; all uploaded assets can be tested individually. Use one completed UTC daily close per symbol and date; provide at least 200 consecutive days for each symbol you want counted. Do not mix price sources or cutoff times. A fixed basket is supported here; a point-in-time backtest must use the roster actually eligible at each date.
- **Manual:** enter the BTC close and MA200. For breadth, enter **number above / number with usable data / number eligible**. Exclude BTC from breadth. Choose liquid, distinct coins; exclude stablecoins, wrapped/duplicate assets and leveraged tokens. Leaving all three counts blank uses BTC only.
- **Coverage:** breadth needs at least five eligible coins and at least 80% of their inputs available (and at least five valid). Near the 50% threshold, if the missing observations could change the verdict, the tool explicitly uses the BTC rule alone. Historical or delayed readings are labeled; the daily percentage may remain unchanged for many closes.
- **Offline:** clone or download the repository, then open `index.html`. The sample price CSV is **synthetic**, not market history. Using your own permitted data is supported. The test suite needs no third-party packages.

The percentages are a simple research baseline, not predictions or a guarantee on drawdown. They refer to the budget you choose for crypto, not your whole net worth. A same-day signal does not imply same-close execution in a backtest.

**After downloading:** Unzip and open `index.html`. With an internet connection the page fetches Binance public spot prices and calculates the free allocation locally, with no account, key, QSX website or daily GitHub update required. If prices are inaccessible, it shows the last dated reading. Manual and CSV tools work offline. The initial bundled reading is a fixed release fallback; if you downloaded the old mirror-based version, download this version once.

## Local backtest

Click **Run sample backtest** to select any of 41 synthetic examples and compare Free Allocation, buy-and-hold, and your chosen fixed exposure. The example is synthetic. Import your own price panel for a like-for-like comparison and optionally export the daily curves. At least 201 consecutive BTC closes are needed; longer samples are more informative. The signal formed on day T first trades at day T+1 close. The paths start with cash, each executed rebalance pays 10 bp of traded notional, and cash earns zero. The input roster is fixed; it is not a prebuilt point-in-time crypto universe. The real historical comparison is separate from uploaded or synthetic prices.

Fixed exposure rebalances daily at the weight you choose. The default 70% is an illustrative benchmark, not a recommendation or a weight fitted to your results. The separate website-compatible CSV retains the original columns, including the MA-only audit benchmark for compatibility.

The downloadable synthetic sample is generated by the same code as the browser demo. Regenerate with `node -p 'require("./demo.js")()' > examples/synthetic-prices.csv`. Imported files are processed locally; visiting the hosted page itself still makes ordinary requests to GitHub Pages.

## Verify and reproduce

[Exact input and cutoff settings](docs/examples.md#same-input-same-rule) explain the online/downloaded parity, fixed 19-coin daily roster, the midnight historical cutoff and one-command reproducibility check. Do not compare two results with different dates, data sources, peer rosters or benchmark weights as if they were the same test.

## Verify the portfolio example

- Test My Portfolio uses Binance USDT spot closes. The offline example and live calculation use the same method. Requests for public prices include tickers and candle parameters only. Weights stay in the browser. Switching languages temporarily hands off inputs in the same tab and clears the handoff on arrival. Run the comparison again to update results.
- The Daily Allocation chart preserves the QSX research archive. Some valuations match Binance perpetual closes and can differ from the spot tool. Free historical signals use UTC daily bars and trade at the following close. The daily card has a 12:00 UTC cutoff. The backtest does not track published daily readings.
- With Node.js 22 or later, run `node --test *.test.js`. With internet access, run `node scripts/check_spot_example.js` to verify all 35 NAV points, return, max drawdown and Calmar for both 50/50 spot paths using public spot data and the published free targets. Paid-model history is separate.

## Evaluate your own strategy

If you already have a backtest return or equity series, use the separate [free Strategy Score](https://www.quantscopex.com/score?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=readme_score) ([open source](https://github.com/jianweiweng05/qsx-strategy-score)) to screen historical return, drawdown and evidence quality. It tests a strategy's results; this planner tests total spot allocation.

## Separate paid products on QuantScopeX

- [Overlay](https://www.quantscopex.com/tools?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=readme_overlay_sample#historical-delivery): a separate risk model for the total exposure of your existing crypto basket.
- [BTC/ETH model portfolio](https://www.quantscopex.com/model-portfolios?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=readme_dual_sample#delivery-sample) · The model may go net short. Spot alone cannot replicate it. A stale SOPR input [limits independent validation for July 10 to October 4, 2026](https://www.quantscopex.com/research/data-quality/sopr-2026-10-05.json).

Their algorithms, weights, live signals and proprietary history are not part of this repository. The free calculator does not call these products or require a subscription.

## Feedback and contributing

[Report a reproducible bug](https://github.com/jianweiweng05/qsx-crypto-risk-planner/issues/new?template=bug_report.yml) · [Suggest an improvement](https://github.com/jianweiweng05/qsx-crypto-risk-planner/issues/new?template=feature_request.yml) · [Contribution guide](CONTRIBUTING.md). Please use synthetic or redacted examples, never account or holding data.

[MIT license](LICENSE) for the calculator code; third-party market data are not included or relicensed. Research and education only.
