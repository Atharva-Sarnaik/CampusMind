import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pages,retrieve} from './engine.mjs'
import {extract} from './extract.mjs'
import {createHash} from 'node:crypto'
assert.equal(pages.length,406)
const read=name=>JSON.parse(fs.readFileSync(name+'.json'))
const qs=read('questions')
const current=read('hybrid')
assert.equal(createHash('sha256').update(JSON.stringify(current.map(r=>[r.question,r.expected,r.answer]))).digest('hex'),'d5b04da3137d02467485426179d70e8a3e955174416507d1038763115ccf5d57','Review changed answers before reusing the workbook scores')
for(const row of current){
 const sources=retrieve(row.question,'hybrid')
 assert.deepEqual(sources,row.sources)
 assert.equal(extract(row.question,sources),row.mode==='PDF lookup'?row.answer:undefined)
}
assert.equal(new Set(qs.map(r=>r[0])).size,25)
assert.equal(qs.filter(r=>!r[2]).length,5)
for(const m of ['baseline','structured']){
 const rows=read(m)
 assert.equal(rows.length,25)
 for(const [i,r] of rows.entries()){
  assert.deepEqual(qs[i],[r.question,r.expected,r.page])
  assert.ok(r.seconds>0&&r.peakMiB>0&&r.answer.trim())
  assert.ok(r.sources.every(s=>pages[s.page-1]&&s.body.length>0))
  if(m==='structured')assert.deepEqual(retrieve(r.question),r.sources)
 }
}
assert.match(retrieve('What is the course code for Engineering Physics?')[0].body,/PH3151/)
assert.match(retrieve('Compare credits of AD3512 and AD3811')[1].body,/credits 10/)
console.log('Validated benchmark records, PDF links, retrieval reproducibility and schedule lookups.')
