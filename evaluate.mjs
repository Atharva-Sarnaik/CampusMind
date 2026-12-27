import fs from 'node:fs'
import {ask,init,close} from './engine.mjs'
const questions=JSON.parse(fs.readFileSync('questions.json'))
const methods=process.argv[2]?[process.argv[2]]:['baseline','structured']
await init()
await ask('What document is this?','baseline')
for(const m of methods){
 if(!['baseline','phrase','structured','hybrid'].includes(m)) throw Error('Invalid method')
 const results=[]
 for(const [i,[question,expected,page]] of questions.entries()){
  const r=await ask(question,m)
  results.push({id:i+1,question,expected,page,...r})
  fs.writeFileSync(m+'.json',JSON.stringify(results,null,1))
  console.log(m,i+1,r.seconds,r.sources.map(s=>s.page).join(','),r.answer)
 }
}
await close()
