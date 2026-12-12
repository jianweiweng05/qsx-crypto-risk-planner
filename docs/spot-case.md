# Does a dynamic allocation beat simply holding less crypto?

**Not reliably in this sample.** Against 100% buy-and-hold, the free MA200 + breadth rule reduced maximum drawdown for all 35 eligible assets. Against a constant 70% crypto / 30% cash, it improved both return and drawdown for only 2 of 35. This is an illustrative retrospective of the **free rule**, not a performance claim about paid Overlay.

| Free rule vs. fixed 70% | Lower drawdown | No lower drawdown |
| --- | ---: | ---: |
| Higher return | 2 | 3 |
| No higher return | 2 | 28 |

| Example | MA200 + breadth: return / max drawdown | Fixed 70%: return / max drawdown | Buy & hold: return / max drawdown |
| --- | ---: | ---: | ---: |
| BTC, less drawdown but less return | −15.23% / 45.99% | −13.42% / 50.84% | −24.99% / 65.07% |
| BNB, improved both measures | −5.12% / 47.58% | −12.80% / 52.69% | −25.86% / 67.09% |
| SOL, worse on both measures | −48.27% / 67.56% | −36.39% / 64.44% | −58.13% / 80.28% |

BTC is the signal anchor; BNB and SOL are selected examples that show opposite outcomes, not typical cases. Drawdown is a positive loss magnitude, lower is better.

**Method.** Common execution dates: 2024-04-26 through 2026-12-10 UTC, 959 price observations after warming up the 200-day signal. Source: [Binance spot kline prices](https://developers.binance.com/en/docs/catalog/core-trading-spot-trading/api/rest-api/market), sampled at 12:00 UTC (not midnight close). A fixed roster of 30 non-BTC assets generates breadth; 35 of 39 candidate assets had complete prices for the comparison window. The roster was not reconstructed point in time; coverage selection and shared market exposure prevent interpreting the 35 results as independent trials. The prior observation sets the next target, every path starts with cash, fees are 10 basis points **of traded notional**, including entry, and cash interest and slippage are zero. The 70% benchmark rebalances at each observation. No parameter was tuned to the comparison.

**Reproduce the method.** Use the [open-source rule](../radar.js) with your own permitted price CSV. Fix the peer order, keep the warm-up history and use a common cutoff. In this study the peer order was ETH, SOL, BNB, XRP, DOGE, ADA, TRX, AVAX, LINK, XLM, SUI, HBAR, TON, LTC, BCH, DOT, UNI, NEAR, APT, ATOM, ETC, FIL, ALGO, OP, ARB, INJ, AAVE, RENDER, ZEC, CRV. The public repo does **not** contain the study's spot prices; the downloadable synthetic sample reproduces the browser demo, not this table.

The separate [public Overlay archive](https://www.quantscopex.com/tools?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=spot_case#frozen-evidence) uses unlevered perpetual prices as a proxy and does not model futures funding. That price series can differ from spot. It has a different window and is **not** a head-to-head comparison here.
