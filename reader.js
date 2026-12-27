import * as pdf from '/pdf.js'
pdf.GlobalWorkerOptions.workerSrc='/worker.js'
const el=s=>document.getElementById(s)
let file,source,page,zoom=1,request=0
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
export function open(s){source=s;zoom=1;return show(s.page)}
async function show(n){
 const ticket=++request
 page=Math.min(406,Math.max(1,Math.round(n)||1))
 el('page').value=page;el('full').href='/syllabus.pdf#page='+page
 const panel=el('paper'),excerpt=el('excerpt')
 panel.textContent='Loading page…'
 const current=source.page===page&&source.answer
 excerpt.textContent=current?source.body:'PDF page '+page+' of 406'
 excerpt.scrollTop=0
 try{
  file??=pdf.getDocument({url:'/syllabus.pdf',isEvalSupported:false}).promise
  const p=await (await file).getPage(page)
  const width=Math.max(250,panel.clientWidth-24)*zoom
  const viewport=p.getViewport({scale:width*2/p.getViewport({scale:1}).width})
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  canvas.width=viewport.width;canvas.height=viewport.height;canvas.style.width=width+'px'
  await p.render({canvasContext:ctx,viewport}).promise
  let first
  if(current){
   const {items}=await p.getTextContent()
   const full=norm(source.body),ans=norm(source.answer)
   const codes=source.body.match(/\b[A-Z]{2,3}\d{3,4}\b/g)||[]
   const rows=items.filter(i=>codes.some(c=>i.str.includes(c)))
   const rowMode=source.body.includes('Course title:')&&rows.length
   const sentence=ans.length>=20&&full.includes(ans)
   const text=items.map(i=>norm(i.str)).join('')
   const needle=sentence?ans:full
   const start=text.indexOf(needle)
   let offset=0
   ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(255,214,48,.52)'
   for(const item of items){
    const str=norm(item.str),pos=offset;offset+=str.length
    if(!str)continue
    const hit=rowMode?rows.some(x=>Math.abs(x.transform[5]-item.transform[5])<4):
     start>=0?pos<start+needle.length&&offset>start:
     (str.length>=9&&full.includes(str))||codes.includes(item.str.trim())
    if(!hit)continue
    const t=pdf.Util.transform(viewport.transform,item.transform)
    const h=Math.hypot(t[2],t[3])
    ctx.fillRect(t[4],t[5]-h,item.width*viewport.scale,h*1.2)
    first??=t[5]/2
   }
  }
  if(ticket!==request)return
  panel.replaceChildren(canvas);panel.scrollTop=Math.max(0,(first||0)-90);panel.scrollLeft=0
 }catch{if(ticket===request)panel.textContent='Unable to render this page. Open the original PDF above.'}
}
el('prev').onclick=()=>show(page-1)
el('next').onclick=()=>show(page+1)
el('page').onchange=e=>show(+e.target.value)
el('zoomin').onclick=()=>{zoom=Math.min(2.5,zoom+.25);show(page)}
el('zoomout').onclick=()=>{zoom=Math.max(.75,zoom-.25);show(page)}
