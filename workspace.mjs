import {ask,pages,retrieve} from './engine.mjs'
const codes=s=>[...new Set(s.toUpperCase().match(/\b[A-Z]{2,3}\d{3,4}\b/g)||[])]
export function contextualize(q,previous=''){
 if(!previous||codes(q).length)return q
 const refs=codes(previous)
 if(refs.length&&/^(and |what about|how about|when |how many|how long|compare |what is the difference)|\b(it|these|those|them|they|its|that course)\b/i.test(q)&&!/\b(semester|honours?|minor|programme|hostel|university)\b/i.test(q))
  return q+' ('+refs.slice(0,3).join(' and ')+')'
 if(/honou?rs?|minor/i.test(previous)&&!/\b(semester [ivx]+|hostel)\b/i.test(q)&&/\b(both|they|these|verticals?|start|additional credits)\b/i.test(q))return q+' (Honours and Minor degrees)'
 return q
}
export async function answerLive(question,previous,onTextChunk){
 const start=performance.now()
 let q=contextualize(question,previous).replace(/\bhonors\b/ig,'Honours')
 const degree=/\bhonours?\b/i.test(q)&&/\bminor\b/i.test(q)
 if(degree&&/compare|differ|versus|\bvs\b|vertical|start|additional credits/i.test(q)&&!/fee|grade|gpa|percentage|cost/i.test(q)){
  const source=retrieve('Honours and minor degree enrollment verticals')[0]
  const text=source?.body||''
  const credits=text.match(/additional courses \((\d+) credits\)/i)?.[1]
  const semester=text.match(/from semester ([IVX]+) onwards/i)?.[1]
  if(credits&&semester&&/same vertical or a combination/.test(text)&&/same programme/.test(text)&&/particular vertical from any one of the other programmes/.test(text)&&/following verticals/.test(text)){
   const answer='Both options require **'+credits+' additional credits**, starting in **semester '+semester+'**. The difference is where you choose your courses.\n\n| Choice | Honours | Minor |\n|---|---|---|\n| Programme | Your own programme | Another programme or an approved minor option |\n| Course grouping | One or several verticals | One vertical only |\n\nA vertical is a group of related courses. Check the approved list before registering.'
   return {answer,sources:[source],mode:'PDF comparison',resolved:q,seconds:(performance.now()-start)/1000}
  }
 }
 if(/summer internship/i.test(q)&&!codes(q).length&&!/project work/i.test(q)){
  const match=pages.join(' ').match(/([A-Z]{2,3}\d{4})\s+SUMMER INTERNSHIP\s+L T P C/)
  if(match)q+=' ('+match[1]+')'
 }
 const result=await ask(q,'hybrid',onTextChunk)
 return {...result,resolved:q}
}
