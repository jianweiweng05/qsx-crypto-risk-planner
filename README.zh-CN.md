# QSX 仓位罗盘

**今天，币圈仓位该留几成？**

[打开免费计算器](https://jianweiweng05.github.io/qsx-crypto-exposure-dial/) · [English](README.md) · [示例 CSV](examples/synthetic-prices.csv)

输入你自己划给币圈的预算，以及目前已投的金额，工具给出 **50% / 75% / 100%** 的模型仓位、原因和金额差。不领单、不换币、不绑钱包，也不上传文件。例：预算 10,000、当前持有 9,000、模型仓位 75%，就是目标 7,500，当前比目标多 1,500。

| 情况 | 模型仓位 |
| --- | ---: |
| BTC 收盘价等于或低于 200 日均线 | 50% |
| BTC 高于 200 日线，但不到半数其他币站上各自的 200 日线 | 75% |
| BTC 高于 200 日线，市场宽度未明确偏弱 | 100% |

没有足够的数据，或缺失币种可能改变是否过半的结论时，明确退回 BTC 单线规则。宽度不含 BTC；候选最多 30 个，至少 5 个有效且有效比例不低于 80%。优先选独立、流动性较好的币，排除稳定币、包装币和杠杆代币。

可以手填同一个收盘时点的 BTC 收盘价、200 日线和市场宽度，也可以导入 `date,symbol,close` CSV。用已收盘的 UTC 日线，每币至少 200 个连续日收盘价，BTC 行用 `BTC`。示例是**合成数据**，不是当前行情。第一版不内置实时数据源，旧数据会显示日期及提示。下载仓库后直接打开 `index.html` 也能运行。

## 官网的两项付费产品

- [Overlay 仓位风控](https://www.quantscopex.com/zh/tools?utm_source=github&utm_medium=referral&utm_campaign=exposure_radar_readme#overlay-subscription)：在不改变你自己选币的前提下，用独立模型管理整体仓位。
- [BTC/ETH 双币组合](https://www.quantscopex.com/zh/model-portfolios?utm_source=github&utm_medium=referral&utm_campaign=exposure_radar_readme)：独立的双币组合模型。

免费公式全部公开，但付费模型、参数、逐日信号和历史仓位不在本仓库发布。仅供研究使用，不保证收益或回撤。
