import fs from 'node:fs'
const cases=[
 ['Which code identifies Engineering Physics?','PH3151',5],
 ['How many credits are allocated to MA3151?','4 credits',5],
 ['What is the code for Ethical Hacking?','CCS344',12],
 ['Which subject does MA3354 refer to?','Discrete Mathematics',6],
 ['How many credits does AD3311 carry?','1.5 credits',6],
 ['What is the difference in credits between AD3512 and AD3811?','8 credits',104],
 ['How many credits are there in Semester I alone?','22',5],
 ['What is the email address of the AD3512 coordinator?','Not found',null],
 ['How much is the 2027 admission deposit?','Not found',null],
 ['Can a student choose multiple verticals for a minor degree?','No, one vertical',19]
]
let results=[]
for(const [question,expected,page] of cases){
 const response=await fetch('http://127.0.0.1:4173/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question})})
 if(!response.ok)throw Error(response.status)
 const r=await response.json()
 results.push({question,expected,page,...r})
 console.log(expected,r.answer)
}
fs.writeFileSync('probes.json',JSON.stringify(results,null,1))
