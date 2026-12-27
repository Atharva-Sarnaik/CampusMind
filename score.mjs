import fs from 'node:fs'
import {createHash} from 'node:crypto'
// Human-readable review decisions for this snapshot only. Changed text requires regrading.
const notes=[
 {1:'False refusal',3:'!Semester total presented as degree total',4:'!English code for mathematics',11:'False refusal',13:'False refusal',15:'False refusal',16:'False refusal',17:'False refusal',18:'!First semester entries treated as totals and unsupported expansions',19:'False refusal',20:'Clause number missing'},
 {1:'False refusal',9:'False refusal',11:'False refusal',15:'False refusal',17:'Code correct but course name missing'}
]
const runs=['baseline','structured'].map(m=>JSON.parse(fs.readFileSync(m+'.json')))
const digest=createHash('sha256').update(JSON.stringify(runs.map(a=>a.map(r=>[r.question,r.expected,r.answer,r.sources])))).digest('hex')
if(digest!==fs.readFileSync('review.sha256','utf8').trim())throw Error('Review changed answers and sources before updating notes and review.sha256. New digest: '+digest)
const table=[['ID','Difficulty','Question','Expected answer','Reference PDF page',...['Baseline','Structured'].flatMap(m=>['Answer','Score','Unsupported claim','Review','Retrieved PDF pages','Seconds','Process peak MiB so far'].map(k=>m+' '+k))]]
for(let i=0;i<25;i++){
 const {id,question,expected,page}=runs[0][i]
 const row=[id,i<10?'Easy':i<20?'Hard':'Absent',question,expected,page??'Absent']
 runs.forEach((run,j)=>{
  const r=run[i],why=notes[j][id]||''
  row.push(r.answer,+!why,+why.startsWith('!'),why.replace(/^!/,'')||'Pass',[...new Set(r.sources.map(s=>s.page))].join(' / '),r.seconds,r.peakMiB)
 })
 table.push(row)
}
fs.writeFileSync('evaluation.csv','\ufeff'+table.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'))
for(const i of [6,13]){
 const sum=k=>table.slice(1).reduce((v,r)=>v+r[k],0)
 console.log(table[0][i],sum(i),'/25 | unsupported',sum(i+1),'| mean seconds',(sum(i+4)/25).toFixed(3),'| peak MiB',table.at(-1)[i+5])
}
