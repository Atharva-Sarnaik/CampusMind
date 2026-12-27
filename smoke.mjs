import assert from 'node:assert/strict'
const url='http://127.0.0.1:4173'
async function run(question,previous=''){
 const response=await fetch(url+'/ask',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/x-ndjson'},body:JSON.stringify({question,previous})})
 assert.ok(response.ok)
 const messages=(await response.text()).trim().split('\n').map(x=>JSON.parse(x))
 const {result}=messages.pop()
 if(result.mode==='Qwen 1.5B')assert.ok(messages.length>0)
 console.log(result.mode,result.answer.slice(0,105),result.sources.map(x=>x.page))
 return result
}
const comparison=await run('How do Honours and Minor degrees differ?')
assert.equal(comparison.sources[0].page,19)
assert.match(comparison.answer,/One vertical only/)
const duration=await run('How many weeks does the AD3512 summer internship last?')
assert.match(duration.answer,/4 weeks|four weeks/i)
assert.match((await run('When is the report due?',duration.resolved)).answer,/ten days/)
const pair=await run('Compare the credits of AD3512 and AD3811.')
assert.match((await run('What is the difference in credits?',pair.resolved)).answer,/8 credits/)
assert.match((await run('What is the hostel rent for first-year students?')).answer,/not found/i)
assert.equal((await (await fetch(url+'/results')).json()).flat().length,75)
for(const path of ['','style.css','app.js','reader.js','pdf.js','worker.js','icons.js','safe.js','markdown.js','inter.woff2']){
 const r=await fetch(url+'/'+path);assert.ok(r.ok);await r.arrayBuffer()
}
assert.equal((await fetch(url+'/private/Form-prep.md')).status,404)
