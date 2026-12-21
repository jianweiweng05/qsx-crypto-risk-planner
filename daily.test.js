const test=require('node:test');
const assert=require('node:assert/strict');
const {previousClose}=require('./daily.js');
test('compare only the immediately previous verified close, including across reloads',()=>{
 const curr={schema:1,asOf:'2024-03-01',exposure:75,reason:'breadth-weak'};
 const prev={schema:1,asOf:'2024-02-29',exposure:50,reason:'btc-below'};
 assert.equal(previousClose({...curr,previous:prev}),prev);
 assert.equal(previousClose(curr,prev),prev);
 assert.equal(previousClose(curr,{...prev,asOf:'2024-02-28'}),undefined);
 assert.equal(previousClose(curr,{...prev,exposure:100}),undefined);
 assert.equal(previousClose({...curr,previous:prev},{...prev,exposure:75,reason:'breadth-weak'}),undefined);
});
