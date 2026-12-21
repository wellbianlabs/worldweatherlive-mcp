import test from 'node:test'
import assert from 'node:assert/strict'
import {verify} from './verify.mjs'
import {convert} from './import.mjs'
const valid='2026-01-01T00:00Z', issued='2025-12-31T23:00Z'
const a={site:'A',valid,field:'temperature',value:0,unit:'C'}
const f={...a,issued,model:'x',value:33.8,unit:'F'}
const g={...a,issued,model:'y',value:271.15,unit:'K'}
const run=(...rows)=>verify({sites:['A','B'],models:['x','y'],leads:[1,2],rows})
test('same instant and signed differences',()=>{
 const r=run(a,f,g,{...a,site:'B',valid:'2025-12-31T19:00-05:00',value:-3})
 assert.equal(r.scores[0].bias,1)
 assert.equal(r.scores[1].bias,-2)
 assert.equal(r.differences[0].bias,-3)
 assert.equal(r.scores[2].n,0)
})
test('no credit for incomplete forecasts or conflicting observations',()=>{
 const r=run(a,f,a)
 assert.equal(r.duplicates,1)
 assert.equal(r.scores[0].available,1)
 assert.equal(r.scores[0].n,0)
 assert.equal(run(a,f,g,{...a,value:2}).unmatched,1)
})
test('bad readings and future issues',()=>{
 assert.equal(run({...a,value:null},{...a,unit:'foo'},{...f,issued:valid},{...a,valid:'2026-01-01T00:00'}).issues.length,4)
})
test('rain misses, dry-only denominator and false alarms',()=>{
 const rows=[a,f,g].map((r,i)=>({...r,field:'rain1h',unit:'mm',value:i?0:0.1}))
 assert.equal(run(...rows).scores[0].missRate,1)
 assert.equal(run(...rows).scores[0].far,null)
 assert.equal(run(...rows.map(r=>({...r,value:r.model?1:0}))).scores[0].far,1)
})
test('NWS and Open-Meteo wind normalization',()=>{
 const obs=convert({site:'A',data:{properties:{timestamp:valid,station:'stations/A',windSpeed:{value:36,unitCode:'wmoUnit:km_h-1'}}}})
 const data={utc_offset_seconds:0,hourly:{time:['2026-01-01T00:00'],wind_speed_10m:[10]},hourly_units:{wind_speed_10m:'m/s'}}
 const r=run(...obs,...['x','y'].flatMap(model=>convert({site:'A',model,issued,data})))
 assert.equal(r.scores[0].rmse,0)
 assert.throws(()=>convert({site:'A',model:'x',data}))
})
test('paired multi-time MAE and RMSE',()=>{
 const r=run(a,f,g,...[a,f,g].map(x=>({...x,valid:'2026-01-01T01:00Z',...(x.model?{issued:valid,unit:'C',value:-3}:{})})))
 assert.equal(r.scores[0].mae,2)
 assert.equal(r.scores[0].rmse,2.23607)
})
