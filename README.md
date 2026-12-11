# QSX Crypto Risk Planner

**How much of your crypto budget stays invested?**

**[Run the free browser demo](https://jianweiweng05.github.io/qsx-crypto-risk-planner/#replay)** · [中文在线试用](https://jianweiweng05.github.io/qsx-crypto-risk-planner/zh.html#replay) · [中文说明](README.zh-CN.md) · [Sample CSV](examples/synthetic-prices.csv)

A transparent, open-source exposure calculator for a spot crypto basket. It shows a **50%, 75%, or 100%** model allocation, why it changed, and how far your current holdings are from that amount. No signup, API key, wallet, leverage, or automatic trading. Your files stay in your browser.

**Try it:** Open the demo. With a 10,000 crypto budget, 9,000 already invested and a 75% model allocation, the target is 7,500. That is 1,500 below what you currently hold. The tool does not decide which coins to buy or sell.

| Observed conditions | Model exposure |
| --- | ---: |
| BTC close at or below its 200-day moving average | 50% |
| BTC above its average; fewer than half of the eligible coins above their own averages | 75% |
| BTC above its average; weakness not confirmed | 100% |

## Use your own data

- **File:** use a plain CSV with the exact header `date,symbol,close`. Include BTC (symbol `BTC`) and up to 60 other symbols. The first 30 distinct non-BTC symbols, in first-appearance order, define the fixed market-breadth roster; all uploaded assets can be tested individually. Use one completed UTC daily close per symbol and date; provide at least 200 consecutive days for each symbol you want counted. Do not mix price sources or cutoff times. A fixed basket is supported here; a point-in-time backtest must use the roster actually eligible at each date.
- **Manual:** enter the BTC close and MA200. For breadth, enter **number above / number with usable data / number eligible**. Exclude BTC from breadth. Choose liquid, distinct coins; exclude stablecoins, wrapped/duplicate assets and leveraged tokens. Leaving all three counts blank uses BTC only.
- **Coverage:** breadth needs at least five eligible coins and at least 80% of their inputs available (and at least five valid). Near the 50% threshold, if the missing observations could change the verdict, the tool explicitly uses the BTC rule alone. Historical or delayed dates are labeled; this release does not supply a live feed.
- **Offline:** clone or download the repository, then open `index.html`. The sample price CSV is **synthetic**, not market history. Using your own permitted data is supported. Run `node --test radar.test.js` to verify the rules; no packages are required.

The percentages are a simple research baseline, not predictions or a guarantee on drawdown. They refer to the budget you choose for crypto, not your whole net worth. A same-day signal does not imply same-close execution in a backtest.

## Local backtest

Click **Run sample backtest** to select any of 41 synthetic examples and compare four curves: MA200 + breadth, MA200 alone, buy-and-hold, and your chosen fixed exposure. The example is synthetic. Import your own price panel for a like-for-like comparison and optionally export the daily curves. At least 201 consecutive BTC closes are needed; longer samples are more informative. The signal formed on day T first trades at day T+1 close. The four paths start with cash, each executed rebalance pays 10 bp of traded notional, and cash earns zero. The input roster is fixed; it is not a prebuilt point-in-time crypto universe. A separate panel shows the website’s already-public delayed Overlay and hold curves for 149 assets, sampled quarterly and rounded. It deliberately does not compare those different dates to an uploaded CSV. No production positions or member data are embedded.

Fixed exposure rebalances daily at the weight you choose. The default 70% is an illustrative benchmark, not a recommendation or a weight fitted to your results. The separate website-compatible CSV contains the original three tracks.

## Separate paid products on QuantScopeX

- [Overlay](https://www.quantscopex.com/tools?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme#overlay-subscription): a separate risk model for the total exposure of your existing crypto basket.
- [BTC/ETH model portfolio](https://www.quantscopex.com/model-portfolios?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme): a separate two-asset portfolio model.

Their algorithms, weights, live signals and proprietary history are not part of this repository. The free calculator does not call these products or require a subscription.

[MIT license](LICENSE) for the calculator code; third-party market data are not included or relicensed. Research and education only.
