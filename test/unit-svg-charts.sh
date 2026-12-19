#!/usr/bin/env bash
set -euo pipefail
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chart } from './lib/svg-charts.js';
const base={type:'line',title:'Safe',series:[{name:'A',points:[[0,0],[1,2]]}]};
const svg=chart(base);
assert.equal(svg,chart(base)); assert.match(svg,/<title id="chart-title">Safe<\/title>/);
assert.match(chart({...base,title:'</title><script>alert(1)</script>'}),/&lt;script&gt;/);
assert.throws(()=>chart({...base,type:'bad'}),/type must be/);
assert.throws(()=>chart({...base,series:Array.from({length:7},()=>base.series[0])}),/between 1 and 6/);
assert.throws(()=>chart({...base,series:[{points:Array.from({length:501},(_,i)=>[i,i])}]}),/between 1 and 500/);
assert.throws(()=>chart({...base,series:[{points:[[0,'bad']]}]}),/must be a number/);
for(const type of ['line','bar','area']) {
  const spec={type,title:`Sample ${type}`,xLabel:'x',yLabel:'y',series:[{name:'Series A',points:[[0,0],[1,2],[2,1]]}]};
  assert.equal(chart(spec)+'\n',fs.readFileSync(`test/fixtures/charts/${type}.svg`,'utf8'));
}
console.log('unit-svg-charts: ok');
NODE
