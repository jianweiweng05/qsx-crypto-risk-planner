'use strict';
// Verify the two public example paths. Keep the separate research reference intact.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {prices,compare} = require('../combo-engine.js');
require('../combo-history.js');
const {policy,sample} = globalThis.QSXComboFixture;

function summary({points, ...metrics}) {
  return {
    points: points.map(([date, nav]) => [date, +nav.toFixed(5)]),
    ...Object.fromEntries(Object.entries(metrics).map(([k, v]) => [k, +v.toFixed(2)]))
  };
}

async function main() {
  const series = await Promise.all(['BTC','ETH'].map(s => prices(s,policy.anchor,policy.end)));
  const result = compare(series,[0.5,0.5],policy);
  assert.equal(result.start, policy.anchor);
  const spot = {btc:summary(result.hold), free:summary(result.free)};
  if (process.argv[2] === '--write') {
    Object.assign(sample, spot);
    fs.writeFileSync(require.resolve('../combo-history.js'),
      'globalThis.QSXComboFixture='+JSON.stringify({policy,sample})+';\n');
  }
  assert.deepEqual({btc:sample.btc, free:sample.free},spot);
  console.log('Verified Binance spot, 50/50 BTC and ETH through',policy.end);
  for (const item of Object.values(spot)) console.log(item.return, item.dd, item.calmar);
}
main().catch(error=>{ console.error(error); process.exitCode=1; });
