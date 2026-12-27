// Only render fields that can be read directly from a retrieved record.
export function extract(question,sources){
 const q=question.toLowerCase()
 const first=sources[0]?.body||''
 if(/^Semester [IVX]+ total credits: \d+$/.test(first))return first
 const heading=first.match(/^([A-Z]{2,3}\d{3,4}) (.+?) L T P C/)
 if(heading&&q.includes(heading[1].toLowerCase())&&/which subject|course name|subject name/.test(q))return heading[1]+' · '+heading[2]
 if(/minor degree/.test(q)&&/vertical/.test(q)&&first.startsWith('ENROLLMENT')){
  const rule=first.match(/All these courses have to be in a particular vertical[^.]+\./)
  if(rule)return rule[0]
 }
 if(/^Curriculum institution:/.test(first)&&/university/.test(q)&&/curriculum|syllabus/.test(q)&&/issued|published|prepared/.test(q))
  return first.split(': ')[1].split('. ')[0]
 if(/submit|submission|due|deadline/.test(q)&&!/(fee|cost|email|address|late|penalty)/.test(q)){
  const sentence=first.split(/(?<=\.)\s+/).find(s=>/submit(?:ted)?\b/i.test(s)&&/\bwithin\b/i.test(s))
  if(sentence&&sentence.length<350&&question.match(/\b[A-Z]{2,3}\d{3,4}\b/i)?.every(code=>first.toLowerCase().includes(code.toLowerCase())))return sentence
 }
 const rows=sources.map(s=>s.body.match(/\| Course title: (.+?)\. Course code: (\w+)\..* credits ([\d.]+)\.$/))
 if(!rows.length||rows.some(r=>!r)||/password|instructor|fee|stipend|grade|prerequisite/.test(q))return
 const codes=q.match(/\b[a-z]{2,3}\d{3,4}\b/g)||[]
 if(/difference/.test(q)&&/credits?/.test(q)&&codes.length===2&&rows.length===2&&codes.every(c=>rows.some(r=>r[2].toLowerCase()===c)))
  return 'Difference: '+Math.abs(Number(rows[0][3])-Number(rows[1][3]))+' credits ('+rows.map(r=>r[2]+' = '+r[3]).join(', ')+').'
 if(/\bcredits?\b/.test(q)&&codes.length===rows.length&&codes.every(c=>rows.some(r=>r[2].toLowerCase()===c)))
  return rows.map(([,title,code,c])=>code+' · '+title+' — '+c+' credits').join('\n')
 if(/\bcode\b/.test(q)&&!codes.length&&rows.length===1&&
    (q.includes(rows[0][1].toLowerCase())||(/zero practical/.test(q)&&first.includes('practical periods 0'))))
  return rows[0][2]+' · '+rows[0][1]
}
