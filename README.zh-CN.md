# QSX 加密仓位风控

**免费的加密抗跌风控工具。每天看一眼币和现金各留几成，目标是减少下跌回撤。**

**[免下载看每日免费仓位](https://jianweiweng05.github.io/qsx-crypto-risk-planner/zh.html?via=readme#dailyAllocation)** · [English demo](https://jianweiweng05.github.io/qsx-crypto-risk-planner/?via=readme#dailyAllocation) · [English](README.md) · [示例 CSV](examples/synthetic-prices.csv)

**[测我的组合](https://jianweiweng05.github.io/qsx-crypto-risk-planner/portfolio.zh.html?via=readme)**：自选 1–5 个币，对比这组币直接持有和加免费风控。

### 两分钟试用

1. 打开「每日免费仓位」。如显示 75%，10,000 USDT 加密预算对应 7,500 USDT 持币、2,500 USDT 现金。先看日期，离线时显示上次核实的记录。
2. 切到「测我的组合」并点「BTC/ETH 示例」。从 2024 年初至 2026 年 10 月底，BTC/ETH 各半的直接持有与免费规则最大回撤分别是 58.49% 和 41.94%。同表的双币组合是独立的付费模型历史对照，点名称看官网交付样例。
3. 想测自己组合，挑 1–5 个币、把权重填到合计 100%，再点「计算对照」。自选组合需联网读取币安现货历史；默认示例可离线查看。结果对比同一组合直接持有和加免费仓位风控，不预报未来。

输入你自己划给币圈的预算，以及目前已投的金额，工具给出 **50% / 75% / 100%** 的模型仓位、原因和金额差。不领单、不换币、不绑钱包，也不上传文件。默认合成示例末日的模型仓位为 100%。点击「加载手填示例」可看一组独立的 75% 快照。预算 10,000、当前持有 9,000 时，这组快照对应目标 7,500，当前比目标多 1,500。

**[查看 35 币真实现货复盘](docs/spot-case.zh-CN.md)** · 相比满仓，35 个币的回撤都降低了。换成固定 70% 作对照，只有 2 个同时改善了收益和回撤。

[![真实 BTC/ETH 对照：持有、免费仓位、Overlay](docs/demo.zh-CN.png)](https://jianweiweng05.github.io/qsx-crypto-risk-planner/zh.html?via=readme#dailyAllocation)

主图与 [QSX 官网今日仓位](https://www.quantscopex.com/zh/position?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme) 使用同一份 2024 年至 2026 年 10 月 BTC/ETH 公开历史。Overlay 是独立付费模型，这里只展示延后的月末净值和汇总指标，不发布付费仓位或实时信号。

| 情况 | 模型仓位 |
| --- | ---: |
| BTC 收盘价等于或低于 200 日均线 | 50% |
| BTC 高于 200 日线，但不到半数其他币站上各自的 200 日线 | 75% |
| BTC 高于 200 日线，市场宽度未明确偏弱 | 100% |

没有足够的数据，或缺失币种可能改变是否过半的结论时，明确退回 BTC 单线规则。宽度不含 BTC；候选最多 30 个，至少 5 个有效且有效比例不低于 80%。CSV 可含最多 61 个币（含 BTC），首次出现的前 30 个非 BTC 代码作为宽度样本，其余币也可选择单独回测。优先选独立、流动性较好的币，排除稳定币、包装币和杠杆代币。

可以手填同一个收盘时点的 BTC 收盘价、200 日线和市场宽度，也可以导入 `date,symbol,close` CSV。用已收盘的 UTC 日线，每币至少 200 个连续日收盘价，BTC 行用 `BTC`。示例是**合成数据**，不是当前行情。免费快照每天更新，不提供盘中数据；旧记录会显示日期及提示。下载仓库后直接打开 `zh.html`（中文版）或 `index.html`（英文版）即可。

**下载后怎么看每日仓位：** 解压，双击 `zh.html`，首屏会尝试读取 GitHub 的最新已核实免费仓位。不必打开官网。断网或数据未更新时，页面只展示最近保存的数据并标注日期；自测和 CSV 仍然可用。

**怎么看：** 用你划给加密资产的预算乘以当日比例，得到模型持币金额，其余留现金。200 日均线看 BTC 趋势，市场宽度看其他币是否一起走强。北京时间 20:00 为每日数据截点；页面联网从 GitHub 读取免费快照，没更新就看日期，不把旧值当盘中信号。

## 本地跑回测

用「跑示例回测」可选 41 个合成样例，看免费仓位、所选币持有、你设定的固定仓位三条净值线。示例为合成数据，不能证明历史收益。也可以用自己的 CSV 复算和导出净值；最低需要 201 根连续 BTC 日线。信号下一日收盘执行，三条曲线同样按实际成交额收费 0.10%，不计滑点、资金利息。宽度成分来自输入 CSV，不等同于历史全市场。

导入或合成数据只用于自测，不与上方真实历史混画。

固定仓位每天按设置还原，默认 70% 只作对照，不是推荐，也不按回测结果反推。官网兼容 CSV 保留原有字段，其中包括仅供审计的单均线基准。

下载的合成 CSV 与网页内置示例完全一致。导入文件在本地处理；打开在线版时，浏览器会正常向 GitHub Pages 请求网页和资源。

## 官网的两项付费产品

- [Overlay 仓位风控](https://www.quantscopex.com/zh/tools?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme#overlay-subscription)：在不改变你自己选币的前提下，用独立模型管理整体仓位。
- [BTC/ETH 双币组合](https://www.quantscopex.com/zh/model-portfolios?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme)：独立的双币组合模型。

免费公式全部公开，但付费模型、参数、逐日信号和历史仓位不在本仓库发布。仅供研究使用，不保证收益或回撤。
