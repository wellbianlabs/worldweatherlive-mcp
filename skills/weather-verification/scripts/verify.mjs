import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const fail = message => { throw new Error(message) }
function instant(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(s)
    || !Number.isFinite(Date.parse(s)) || new Date(s.slice(0,10)).toISOString().slice(0,10)!==s.slice(0,10)) fail('invalid timestamp or missing UTC offset')
  return Date.parse(s)
}
const converters = {
  temperature: new Map([['C',x=>x],['F',x=>(x-32)/1.8],['K',x=>x-273.15]]),
  wind: new Map([['m/s',x=>x],['km/h',x=>x/3.6],['kt',x=>x*1852/3600]]),
  rain1h: new Map([['mm',x=>x],['in',x=>x*25.4]])
}
const round=x=>Number(x.toFixed(5))
function metrics(pairs,rain) {
  const n=pairs.length
  if (!n) return {n}
  const d=pairs.map(([a,b])=>a-b)
  const avg=f=>round(d.reduce((s,x)=>s+f(x),0)/n)
  const result={n,bias:avg(x=>x),mae:avg(Math.abs),rmse:round(Math.sqrt(d.reduce((s,x)=>s+x*x,0)/n))}
  if(rain){
    let hits=0,misses=0,falseAlarms=0,dry=0
    for(const [a,b] of pairs) {
      if(b>=0.1) a>=0.1 ? hits++ : misses++
      else a>=0.1 ? falseAlarms++ : dry++
    }
    const ratio=(a,b)=>b?round(a/b):null
    Object.assign(result,{hits,misses,falseAlarms,dry,far:ratio(falseAlarms,hits+falseAlarms),missRate:ratio(misses,hits+misses)})
  }
  return result
}

export function verify({sites,models,leads,rows}) {
  if(!Array.isArray(rows)||!rows.length) fail('expected rows')
  for(const list of [sites,models,leads])
    if(!Array.isArray(list)||!list.length||new Set(list).size!==list.length) fail('declare unique sites, models and lead hours')
  if([...sites,...models].some(x=>typeof x!=='string'||!x.trim())||leads.some(x=>!Number.isInteger(x)||x<=0||x>8760)) fail('invalid site, model or lead')
  const buckets=new Map(), issues=[]
  let duplicates=0
  rows.forEach((r,i)=>{
    try{
      if(!sites.includes(r.site)) fail('unknown station')
      const t=instant(r.valid)
      const convert=Object.hasOwn(converters,r.field)&&converters[r.field].get(r.unit)
      if(!convert) fail('unknown field or unit')
      if(!Number.isFinite(r.value)) fail('missing or nonnumeric value')
      const x=convert(r.value)
      if(!Number.isFinite(x)||(r.field==='temperature'?x < -100 || x>65:x<0||x>10000)) fail('outside QC bounds')
      const obs=r.model===undefined
      const lead=obs?0:(t-instant(r.issued))/3600000
      if(obs && r.issued!==undefined) fail('missing model')
      if(!obs&&(!models.includes(r.model)||!leads.includes(lead))) fail('unknown model, wrong lead or future issue')
      const key=JSON.stringify([r.site,r.field,t])
      if(!buckets.has(key)) buckets.set(key,{site:r.site,field:r.field,values:new Map()})
      const values=buckets.get(key).values, id=obs?'obs':JSON.stringify([r.model,lead])
      if(values.has(id)){
        if(Math.abs(values.get(id)-x)<1e-8){duplicates++;return}
        values.set(id,NaN)
        fail('conflicting duplicate excluded')
      }
      values.set(id,x)
    }catch(e){issues.push({row:i+1,reason:e.message})}
  })
  const scores=[],differences=[]
  for(const field of new Set([...buckets.values()].map(b=>b.field))){
    const all=[...buckets.values()].filter(b=>b.field===field)
    const observed=all.filter(b=>Number.isFinite(b.values.get('obs')))
    for(const site of sites){
      const group=observed.filter(b=>b.site===site)
      for(const lead of leads){
        const get=(b,m)=>b.values.get(JSON.stringify([m,lead]))
        const shared=group.filter(b=>models.every(m=>Number.isFinite(get(b,m))))
        for(const model of models){
          scores.push({site,field,lead,model,observed:group.length,available:group.filter(b=>Number.isFinite(get(b,model))).length,
            ...metrics(shared.map(b=>[get(b,model),b.values.get('obs')]),field==='rain1h')})
        }
      }
    }
    const times=new Map()
    for(const [key,b] of buckets) if(b.field===field&&Number.isFinite(b.values.get('obs'))){
      const time=JSON.parse(key)[2]
      if(!times.has(time)) times.set(time,new Map())
      times.get(time).set(b.site,b.values.get('obs'))
    }
    for(const other of sites.slice(1)){
      const pairs=[...times.values()].filter(m=>m.has(sites[0])&&m.has(other)).map(m=>[m.get(other),m.get(sites[0])])
      differences.push({field,station:other,reference:sites[0],...metrics(pairs,false)})
    }
  }
  const unmatched=[...buckets.values()].filter(b=>!Number.isFinite(b.values.get('obs'))).length
  return {issues,duplicates,unmatched,scores,differences}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=verify(JSON.parse(readFileSync(process.argv[2]||0,'utf8').replace(/^\uFEFF/,'')))
  console.log(JSON.stringify(result,null,2))
  if(result.issues.length||result.unmatched||!result.scores.length||result.scores.some(s=>!s.n||s.n<s.observed)) process.exitCode=1
}
