// Extract schedule records by the category and five numeric columns (L T P total C).
export function buildSections(pages){
 const rows=[], totals=[], sections=[]
 for(const [i,raw] of pages.entries()){
  const page=i+1, text=raw.replace(/\s+/g,' ')
  let heading=''
  for(const m of text.matchAll(/\bSEMESTER [IVX]+(?:\s*\/\s*[IVX]+)?|VERTICAL \d+: [A-Z /&]+?(?= S\.)|\b([A-Z]{2,3}\d{3,4}) (.{2,92}?) (HSMC|ESC|EEC|BSC|PCC|PEC|OEC) (\d+) (\d+) (\d+) (\d+) ([\d.]+)(?= |$)/g)){
   if(!m[1]){heading=m[0];continue}
   const [,code,title,category,l,t,p,h,c]=m
   rows.push({page,heading,code,title,p,c,body:heading+' | Course title: '+title+'. Course code: '+code+'. Category: '+category+'. Lectures '+l+', tutorials '+t+', practical periods '+p+', contact periods '+h+', credits '+c+'.'})
  }
  if(text.includes('Subject Area Credits per Semester')){
   for(const line of raw.split('\n')){
    const m=line.match(/^(?:\d+ )?(HSMC|ESC|EEC|BSC|PCC|PEC|OEC|Total) [\d ]+ (\d+)$/)
    if(m)totals.push({page,key:m[1],body:(m[1]==='Total'?'Programme':m[1])+' total credits: '+m[2]})
   }
  }
  for(const block of raw.split(/(?=^[A-Z]{2,3}\d{3,4} .+L T P C|^ENROLLMENT FOR |^COURSE OUTCOMES:|^UNIT [IVX]+ )/m)){
   if(block.trim().length>40) sections.push({page,body:block.replace(/\s+/g,' ').slice(0,1750)})
  }
 }
 return function select(question,hits){
  const q=question.toLowerCase(),codes=q.match(/\b[a-z]{2,3}\d{3,4}\b/g)||[]
  const ref=hits.map(h=>h.page)
  const find=regex=>sections.filter(x=>ref.includes(x.page)&&regex.test(x.body))
  if(/which university|regulations year/.test(q)&&!codes.length&&!/credit/.test(q))return [{page:1,body:'Curriculum institution: '+pages[0].split('\n').slice(1,5).join('. ')}]
  if(/honours|minor degree/.test(q)){
   const s=find(/ENROLLMENT FOR /)
   if(s.length)return s
  }
  if(/credit/.test(q)&&!codes.length){
   const semester=q.match(/\bsemester (vi|v|iv|iii|ii|i)\b/)
   if(semester&&!/lab|theory|practical|course|elective|pcc|pec/.test(q)){
    const summary=pages.findIndex(p=>p.includes('Subject Area Credits per Semester'))
    const values=pages[summary]?.match(/^Total ((?:\d+ ){8}\d+)$/m)?.[1].split(' ')
    const pos=['i','ii','iii','iv','v','vi'].indexOf(semester[1])
    if(values)return [{page:summary+1,body:'Semester '+semester[1].toUpperCase()+' total credits: '+values[pos]}]
   }
   const chosen=totals.filter(t=>new RegExp('\\b'+t.key+'\\b','i').test(q))
   if(chosen.length)return chosen
  }
  if(/code|title|credit|practical|period|\blabs?\b|^what is [a-z]{2,3}\d/.test(q)){
   let chosen=rows.filter(r=>codes.includes(r.code.toLowerCase()))
   if(!codes.length){
    const sem=q.match(/semester ([ivx]+)\b/),vertical=q.match(/vertical (\d+)/)
    chosen=rows.filter(r=>ref.includes(r.page)&&(!sem||r.heading==='SEMESTER '+sem[1].toUpperCase())&&(!vertical||r.heading.startsWith('VERTICAL '+vertical[1]+':')))
    if(/zero practical/.test(q))chosen=chosen.filter(r=>r.p==='0')
    const exact=chosen.filter(r=>q.includes(r.title.toLowerCase()))
    if(exact.length)chosen=exact.sort((a,b)=>b.title.length-a.title.length).slice(0,1)
    else if(/lab|practical/.test(q)){
     if(/lab/.test(q))chosen=chosen.filter(r=>/laboratory/i.test(r.title))
     if(/zero practical/.test(q))chosen=chosen.filter(r=>r.p==='0')
    }else chosen=[]
   }
   if(chosen.length&&chosen.length<=6&&codes.every(c=>chosen.some(r=>r.code.toLowerCase()===c)))return chosen
  }
  if(codes.length===1&&!/unit/.test(q)){
   const s=find(new RegExp('^'+codes[0]+' .*?L T P C','i'))
   if(s.length)return s.slice(0,1)
  }
  return hits.slice(0,1)
 }
}
