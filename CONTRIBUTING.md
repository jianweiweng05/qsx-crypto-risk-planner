# Contributing / 贡献指南

Bug reports, small pull requests and reproducible examples are welcome. Check [existing issues](https://github.com/jianweiweng05/qsx-crypto-risk-planner/issues) before filing. Please use a synthetic or redacted CSV; never share private account data, holdings or API keys.

- In a clean checkout, run `node --test *.test.js` (Node 22+).
- Open `index.html` and `zh.html`, and check portfolio pages in both languages. Verify the downloaded file experience as well as hosted links. Keep uploaded prices, budget, and weights local.
- For results, state dates, price source, cutoff, asset weights, peer roster, fee and compare identical inputs. Use `node scripts/check_examples.js` for the bundled fixtures. With public spot access, `node scripts/check_spot_example.js` independently verifies the frozen 50/50 portfolio example.
- Keep the free calculation simple and reproducible. Explain why a proposed model or data change is needed, and add tests. Historical observations are not live performance.

欢迎提供中英文可复现问题和小范围 PR。先查已有 Issues；请只用合成或脱敏数据，不上传账号、持仓或密钥。提交前运行上述测试，再核对中文、英文、下载后的各页面与在线链接；报告差异时给出数据日期、来源、截点、币种权重、宽度样本和费用。不要为获得更好的回测数字而调整规则。
