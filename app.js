const $=s=>document.querySelector(s),id=s=>$('#'+s)
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el}
function icon(name){const i=node('i');i.dataset.lucide=name;return i}
function button(text,action,name,cls){
 const b=node('button',null,cls);if(name)b.append(icon(name));b.append(node('span',text));b.onclick=action;return b
}
const icons=()=>lucide.createIcons()
const q=$('textarea'),thread=id('thread'),scrollArea=id('scroll')
let chats=[],active=[],pending=false,reader
const prompts=[
 ['calendar-days','Internship duration','How many weeks does the AD3512 summer internship last?'],
 ['columns-2','Compare degree options','How do Honours and Minor degrees differ?'],
 ['calculator','Credit comparison','Compare the credits of AD3512 and AD3811.'],
 ['circle-help','Check the limits','What is the hostel rent for first-year students?']
]
for(const [symbol,title,question] of prompts){
 const b=button(title,()=>submit(question),symbol)
 b.lastChild.append(node('small',question));id('prompts').append(b)
}
function mobileClose(){if(matchMedia('(max-width:850px)').matches)document.body.classList.remove('fold')}
function view(isEval=false){
 mobileClose();id('results').hidden=!isEval;id('chat').hidden=isEval
 id('view').textContent=isEval?'Evaluation':'Assistant'
 id('eval').classList.toggle('active',isEval);id('home').classList.toggle('active',!isEval)
 if(isEval)id('close').click()
}
function historyList(){
 const box=id('history');box.replaceChildren()
 if(!chats.length)box.append(node('small','No chats in this session'))
 for(const chat of chats){
  const b=button(chat[0].question,()=>switchChat(chat),'message-square',chat===active?'active':'')
  b.title=chat[0].question;box.append(b)
 }
 icons()
}
function switchChat(chat){
 if(pending)return
 view();active=chat;thread.replaceChildren();q.value='';resize();id('close').click()
 id('welcome').hidden=!!chat.length
 chat.forEach((t,i)=>render(t,i));historyList();scrollArea.scrollTop=scrollArea.scrollHeight;q.focus()
}
id('new').onclick=()=>switchChat([])
id('home').onclick=()=>view()
id('clear').onclick=()=>{if(!pending&&(!chats.length||confirm('Remove all chats from this tab?'))){chats=[];switchChat([])}}
id('menu').onclick=()=>document.body.classList.toggle('fold')
id('veil').onclick=mobileClose
id('theme').onclick=()=>{const dark=document.body.classList.toggle('dark');id('theme').replaceChildren(icon(dark?'sun':'moon'));icons()}
id('local').onclick=id('system').onclick=()=>{mobileClose();$('dialog').showModal()}
id('dismiss').onclick=()=>$('dialog').close()
id('close').onclick=()=>{$('aside').hidden=true}
async function openPage(source){
 mobileClose();$('aside').hidden=false
 id('full').href='/syllabus.pdf#page='+source.page
 try{reader??=await import('/reader.js');await reader.open(source)}
 catch{ id('paper').textContent='Preview unavailable. Use the external link above to open the PDF.' }
}
id('doc').onclick=id('source').onclick=()=>openPage({page:1,body:'Anna University · B.Tech. Artificial Intelligence and Data Science'})
function render(t,i){
 const prompt=node('div',t.question,'question'),card=node('div',null,'response'),meta=node('small','Reading the syllabus…'),body=node('div',null,'content')
 card.append(meta,body);thread.append(prompt,card)
 if(!t.answer){if(t.error)meta.textContent=t.error;return {card,body,prompt}}
 const absent=/^not found/i.test(t.answer)
 const time=t.seconds<.001?'<1 ms':Math.round(t.seconds*1000)+' ms'
 meta.textContent=(absent?'No supporting evidence':t.mode)+' · '+time
 if(t.resolved&&t.resolved!==t.question)card.insertBefore(node('small','Search context · '+t.resolved),body)
 body.innerHTML=DOMPurify.sanitize(marked.parse(t.answer,{breaks:true}),{ALLOWED_TAGS:['table','thead','tbody','tr','th','td','strong','p','em','ol','ul','li','br','code','h3','h4'],ALLOWED_ATTR:[]})
 const actions=node('div',null,'actions')
 if(absent){card.classList.add('absent');body.append(node('p','Try a course code or check with the university office for details outside the curriculum.'))}
 else for(const page of new Set(t.sources.map(s=>s.page))){
  const body=t.sources.filter(s=>s.page===page).map(s=>s.body).join('\n')
  actions.append(button('Page '+page,()=>openPage({page,body,answer:t.answer}),'file-text','cite'))
 }
 const copy=button('Copy',async()=>{try{await navigator.clipboard.writeText(t.answer);copy.lastChild.textContent='Copied'}catch{copy.lastChild.textContent='Select the text to copy'}},'copy')
 actions.append(copy)
 if(i===active.length-1)actions.append(button('Regenerate',()=>submit(t.question,true),'refresh-cw'))
 card.append(actions)
 if(i===active.length-1&&!absent){
  const more=node('div',null,'follow')
  const code=t.resolved?.match(/\b[A-Z]{2,3}\d{3,4}\b/g)||[]
  const next=code.length===2?'What is the difference in credits?':code.length===1?'How many credits does it carry?':'Compare the credits of AD3512 and AD3811.'
  for(const text of new Set([next,'How do Honours and Minor degrees differ?','When is the AD3512 report due?'])){
   if(text!==t.question)more.append(button(text,()=>submit(text)))
  }
  card.append(more)
 }
 return {card,body,prompt}
}
async function submit(question,redo=false){
 question=question.trim()
 if(pending||!question)return
 pending=true;id('send').disabled=true;id('new').disabled=true;id('clear').disabled=true
 view();id('close').click();id('welcome').hidden=true;q.value='';resize()
 if(redo)active.pop()
 if(!chats.includes(active))chats.unshift(active)
 const previous=active.at(-1)?.resolved||''
 const turn={question};active.push(turn)
 thread.replaceChildren();let ui
 active.forEach((item,i)=>{ui=render(item,i)});historyList()
 ui.prompt.scrollIntoView({block:'start'})
 try{
  const response=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/x-ndjson'},body:JSON.stringify({question,previous})})
  if(!response.ok)throw Error((await response.json()).error||'Request failed.')
  let rest=''
  const stream=response.body.pipeThrough(new TextDecoderStream()).getReader()
  while(true){
   const {value,done}=await stream.read();if(done)break
   const lines=(rest+value).split('\n');rest=lines.pop()
   for(const line of lines){
    if(!line)continue
    const msg=JSON.parse(line)
    if(msg.error)throw Error(msg.error)
    if(msg.chunk)ui.body.textContent+=msg.chunk
    if(msg.result)Object.assign(turn,msg.result)
   }
  }
  if(!turn.answer)throw Error('The local model returned no answer.')
 }catch(e){turn.error=e.message+' Submit the question again.';q.value=question}
 finally{
  ui.prompt.remove();ui.card.remove()
  const final=render(turn,active.length-1);icons()
  final.prompt.scrollIntoView({block:'start'})
  pending=false;id('new').disabled=false;id('clear').disabled=false;id('send').disabled=false
 }
}
function resize(){q.style.height='auto';q.style.height=q.scrollHeight+'px'}
q.oninput=resize
q.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit(q.value)}}
$('form').onsubmit=e=>{e.preventDefault();submit(q.value)}
id('eval').onclick=async()=>{
 if(pending)return
 view(true)
 const wrap=node('div');id('results').replaceChildren(wrap)
 wrap.append(node('h2','How well did it answer?'),node('p','25 development questions · 10 easy, 10 hard and 5 outside the syllabus. Saved runs on this laptop.'))
 try{
 const runs=await (await fetch('/results')).json()
 const labels=['Passage search','Structured search','With direct lookups']
 const failures=[[1,3,4,11,13,15,16,17,18,19,20],[1,9,11,15,17],[]]
 runs.forEach((rows,i)=>{
  const correct=rows.length-failures[i].length,pct=100*correct/rows.length
  const box=node('div',null,'stat'),bar=node('div',null,'bar'),fill=node('div')
  fill.style.width=pct+'%';bar.append(fill)
  box.append(node('strong',labels[i]+'  ·  '+correct+'/'+rows.length+' correct ('+pct+'%)'),bar,node('p',Math.round(rows.reduce((n,r)=>n+r.seconds,0)*1000/rows.length)+' ms mean warm time · '+Math.max(...rows.map(r=>r.peakMiB)).toLocaleString()+' MiB peak RAM · '+(i===0?'12%':'0%')+' unsupported responses'))
  wrap.append(box)
 })
 wrap.append(node('p','The first two runs change retrieval alone. The third uses 7 direct lookups and 18 model answers after tuning. On 10 additional questions the first attempt scored 6/10. These figures do not predict accuracy on new questions.'))
 wrap.append(node('h3','Where structured search fell short'),node('p','The model declined a deadline and a credit comparison despite seeing the evidence, and omitted a course name. Direct sentence and table lookups address these failures.'))
 const search=node('input');search.placeholder='Search all 25 questions';search.type='search';search.style.width='100%';wrap.append(search)
 const list=node('div');wrap.append(list)
 search.oninput=()=>{
  list.replaceChildren()
  runs[0].forEach(({id,question,expected},i)=>{
   if(!question.toLowerCase().includes(search.value.toLowerCase()))return
   const d=node('details');d.append(node('summary',id+'. '+question),node('p','Reference · '+expected))
   runs.forEach((run,j)=>d.append(node('strong',labels[j]+' · '+(failures[j].includes(id)?'Miss':'Pass')),node('p',run[i].answer)))
   list.append(d)
  })
 };search.oninput()
 }catch{wrap.append(node('p','Could not load benchmark snapshots.'))}
}
historyList()
