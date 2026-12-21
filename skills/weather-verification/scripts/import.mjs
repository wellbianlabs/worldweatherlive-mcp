// Convert saved responses only. Never infer issue time from download time.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const units=new Map([['wmoUnit:degC','C'],['wmoUnit:degF','F'],['wmoUnit:km_h-1','km/h'],['wmoUnit:m_s-1','m/s'],['wmoUnit:mm','mm'],['°C','C'],['°F','F'],['kn','kt'],['inch','in']])
export function convert({site,model,issued,data}) {
  const rows=[]
  if(data.hourly){
    if(!model||!issued||data.utc_offset_seconds!==0) throw Error('require model, archived run timestamp and UTC response')
    const {time}=data.hourly
    for(const [key,field] of [['temperature_2m','temperature'],['wind_speed_10m','wind'],['rain','rain1h']]){
      const a=data.hourly[key]
      if(!a) continue
      if(a.length!==time.length) throw Error('misaligned '+key)
      const u=data.hourly_units[key]
      time.forEach((t,i)=>rows.push({site,model,issued,valid:/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(t)?t+'Z':t,field,unit:units.get(u)??u,value:a[i]}))
    }
  }else{
    if(model||issued) throw Error('expected station observations')
    for(const {properties:p} of data.features??[data]){
      if(!p.station||p.station.split('/').pop()!==site) throw Error('NWS station mismatch')
      for(const [key,field] of [['temperature','temperature'],['windSpeed','wind']]){
        const q=p[key]
        if(q) rows.push({site,valid:p.timestamp,field,unit:units.get(q.unitCode)??q.unitCode,value:q.value})
      }
    }
  }
  if(!rows.length) throw Error('no supported fields')
  return rows
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {inputs,...settings}=JSON.parse(readFileSync(process.argv[2],'utf8'))
  console.log(JSON.stringify({...settings,rows:inputs.flatMap(convert)}))
}
