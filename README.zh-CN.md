# QSX 加密仓位风控

**免费的加密抗跌风控工具。每天看一眼币和现金各留几成，目标是减少下跌回撤。**

> **欢迎大家提出合理的优化建议。** 无论是风控分析、功能体验、数据或方法问题，都欢迎反馈。[意见与建议 ↗](https://github.com/jianweiweng05/qsx-crypto-risk-planner/issues/new?template=feature_request.yml)（需登录 GitHub；公开提交，请勿填写敏感交易或账户数据）。

### 三种方式，马上上手

- **[在线使用](https://jianweiweng05.github.io/qsx-crypto-risk-planner/zh.html?via=readme#dailyAllocation)**：看每日免费仓位，不登录、不安装。
- **[下载 ZIP](https://github.com/jianweiweng05/qsx-crypto-risk-planner/archive/refs/heads/main.zip)**：解压后双击 `zh.html`，联网即可在自己浏览器内按相同规则计算。
- **[导入自己的 CSV](https://jianweiweng05.github.io/qsx-crypto-risk-planner/zh.html?via=readme#importData)**：也可先导入[合成示例 CSV](examples/synthetic-prices.csv)，文件不上传。

[English demo](https://jianweiweng05.github.io/qsx-crypto-risk-planner/?via=readme#dailyAllocation) · [English](README.md)

**[测我的组合](https://jianweiweng05.github.io/qsx-crypto-risk-planner/portfolio.zh.html?via=readme)**：自选 1–5 个币，对比同一组合直接持有和加免费风控。2024 年初至 2026 年 10 月底，BTC/ETH 各半的现货存档中，直接持有日线最大回撤 58.50%，免费风控为 41.94%。这是历史模拟，不是实盘业绩。

[![真实 BTC/ETH 现货样例：持有与免费风控](docs/portfolio-demo.zh-CN.png)](https://jianweiweng05.github.io/qsx-crypto-risk-planner/portfolio.zh.html?via=readme)

### 两分钟试用

1. 打开「每日免费仓位」，核对日期及持币与留现金的金额。取不到行情时，旧读数会明确标记。
2. 看 BTC/ETH 默认样例，或自选 1–5 个币，权重合计 100%，点「计算对照」。
3. 打开 CSV 试算工具，导入价格或合成示例，比较单币持有、固定比例与免费规则。

输入你自己划给币圈的预算，以及目前已投的金额，工具给出 **50% / 75% / 100%** 的模型仓位、原因和金额差。不领单、不换币、不绑钱包，也不上传文件。默认合成示例末日的模型仓位为 100%。点击「加载手填示例」可看一组独立的 75% 快照。预算 10,000、当前持有 9,000 时，这组快照对应目标 7,500，当前比目标多 1,500。

**[查看 35 币真实现货复盘](docs/spot-case.zh-CN.md)** · 相比满仓，35 个币的回撤都降低了。换成固定 70% 作对照，只有 2 个同时改善了收益和回撤。

[查看独立的 Overlay 历史对照](https://jianweiweng05.github.io/qsx-crypto-risk-planner/zh.html?via=readme#replay) · [图表预览](docs/demo.zh-CN.png)

主图与 [QSX 官网今日仓位](https://www.quantscopex.com/zh/position?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=planner_readme) 使用同一份 2024 年至 2026 年 10 月 BTC/ETH 公开历史。Overlay 是独立付费模型，这里只展示延后的月末净值和汇总指标，不发布付费仓位或实时信号。

| 情况 | 模型仓位 |
| --- | ---: |
| BTC 收盘价等于或低于 200 日均线 | 50% |
| BTC 高于 200 日线，但不到半数其他币站上各自的 200 日线 | 75% |
| BTC 高于 200 日线，市场宽度未明确偏弱 | 100% |

没有足够的数据，或缺失币种可能改变是否过半的结论时，明确退回 BTC 单线规则。宽度不含 BTC；候选最多 30 个，至少 5 个有效且有效比例不低于 80%。CSV 可含最多 61 个币（含 BTC），首次出现的前 30 个非 BTC 代码作为宽度样本，其余币也可选择单独回测。优先选独立、流动性较好的币，排除稳定币、包装币和杠杆代币。

可以手填同一个收盘时点的 BTC 收盘价、200 日线和市场宽度，也可以导入 `date,symbol,close` CSV。用已收盘的 UTC 日线，每币至少 200 个连续日收盘价，BTC 行用 `BTC`。示例是**合成数据**，不是当前行情。免费快照每天更新，不提供盘中数据；旧记录会显示日期及提示。下载仓库后直接打开 `zh.html`（中文版）或 `index.html`（英文版）即可。

**下载后怎么看每日仓位：** 解压，双击 `zh.html`，联网后首屏自动读币安公开现货行情，在浏览器里算仓位。不用登录、填密钥或打开官网，仓库也不用每天更新。取不到行情时只展示带日期的上次结果，自测和 CSV 仍可离线使用。安装包里的初始快照固定不变；以前下载过旧版的用户，重新下载新版一次即可。

**怎么看：** 用你划给加密资产的预算乘以当日比例，得到模型持币金额，其余留现金。200 日均线看 BTC 趋势，市场宽度看其他币是否一起走强。北京时间 20:00 为每日数据截点；只按每日已收盘数据计算，不跟随盘中行情。比例不变时不需要因此调整仓位。

## 真实现货：三段连续历史

[可复算的 BTC/ETH 各半案例对比](docs/examples.zh-CN.md) 展示同一份现货月末净值的三个完整区间：2024 年（上涨时少赚）、2025 年（回撤小但收益更低）、2026 年 1–10 月（回撤和亏损均较小），没有挑选最有利的日期。表格按**月末**净值计算回撤，与上面的全期日线回撤不是一个口径。

## 本地跑回测

用「跑示例回测」可选 41 个合成样例，看免费仓位、所选币持有、你设定的固定仓位三条净值线。示例为合成数据，不能证明历史收益。也可以用自己的 CSV 复算和导出净值；最低需要 201 根连续 BTC 日线。信号下一日收盘执行，三条曲线同样按实际成交额收费 0.10%，不计滑点、资金利息。宽度成分来自输入 CSV，不等同于历史全市场。

导入或合成数据只用于自测，不与上方真实历史混画。

固定仓位每天按设置还原，默认 70% 只作对照，不是推荐，也不按回测结果反推。官网兼容 CSV 保留原有字段，其中包括仅供审计的单均线基准。

下载的合成 CSV 与网页内置示例完全一致。导入文件在本地处理；打开在线版时，浏览器会正常向 GitHub Pages 请求网页和资源。

## 怎么让复算口径完全一致

[数据截点、固定宽度币种及复算步骤](docs/examples.zh-CN.md#同一份输入同一套规则) 说明网页与解压版的一致性、每日 19 币宽度、历史回测的 UTC 日线截点以及一条命令复算。日期、价格来源、宽度币种或对照仓位不同，不是同一次测试。

## 复核自选组合

- 「测我的组合」用币安 USDT 现货日线。离线示例和联网计算使用同一算法。选币请求只发送公开交易对和行情查询条件，权重留在浏览器。切换语言时在当前标签临时传递配比，进入另一语言后即清除，需重新计算。
- 「今日仓位」历史主图保留官网研究存档。部分估值与币安永续收盘价一致，可能与自选组合现货结果不同。历史免费信号用 UTC 日线，次日收盘执行。每日读数截点为北京时间 20:00，历史曲线不能当作逐日发布记录。
- 使用 Node.js 22 或更高版本运行 `node --test *.test.js`。允许联网时，运行 `node scripts/check_spot_example.js`，按公开的免费仓位序列与币安现货价格核对各半示例的 35 个净值点、收益、最大回撤和卡玛。付费模型单独展示。

## 已有策略回测？

用独立的[免费策略评分器](https://www.quantscopex.com/zh/score?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=readme_score)（[开源仓库](https://github.com/jianweiweng05/qsx-strategy-score)）初筛历史收益、回撤和证据质量。评分器测策略结果，本工具测持币总仓位；两者都不需要付费。

## 官网的两项付费产品

- [Overlay 仓位风控](https://www.quantscopex.com/zh/tools?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=readme_overlay_sample#historical-delivery)：在不改变你自己选币的前提下，用独立模型管理整体仓位。
- [BTC/ETH 双币组合](https://www.quantscopex.com/zh/model-portfolios?utm_source=github&utm_medium=referral&utm_campaign=crypto_risk_planner&utm_content=readme_dual_sample#delivery-sample) · 模型可能净空，单靠现货无法完整跟随。2026 年 7 月 10 日至 10 月 4 日曾有一项 SOPR 输入沿用旧值，[该段不作为独立前向验证](https://www.quantscopex.com/research/data-quality/sopr-2026-10-05.json)。

免费公式全部公开，但付费模型、参数、逐日信号和历史仓位不在本仓库发布。仅供研究使用，不保证收益或回撤。

## 反馈与贡献

[报告可复现问题](https://github.com/jianweiweng05/qsx-crypto-risk-planner/issues/new?template=bug_report.yml) · [提出改进建议](https://github.com/jianweiweng05/qsx-crypto-risk-planner/issues/new?template=feature_request.yml) · [贡献指南](CONTRIBUTING.md)。请勿在公开 Issue 上传私人仓位、账号数据或密钥。
