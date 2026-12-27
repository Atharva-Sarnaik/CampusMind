import http from 'node:http'
import fs from 'node:fs'
import {ask,init,pages} from './engine.mjs'
import {answerLive} from './workspace.mjs'
const assets=new Map(Object.entries({
 '/app.js':'app.js','/style.css':'style.css','/reader.js':'reader.js',
 '/inter.woff2':'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
 '/icons.js':'node_modules/lucide/dist/umd/lucide.min.js',
 '/markdown.js':'node_modules/marked/lib/marked.umd.js',
 '/safe.js':'node_modules/dompurify/dist/purify.min.js',
 '/pdf.js':'node_modules/pdfjs-dist/build/pdf.min.mjs',
 '/worker.js':'node_modules/pdfjs-dist/build/pdf.worker.min.mjs'
}))
await init()
console.log('Warming the model. The first GPU run may take a minute.')
await ask('What document is this?','baseline')
let busy=false
const port=4173
http.createServer(async(req,res)=>{
 const send=(status,data,type='application/json')=>{
  res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  res.end(typeof data==='string'?data:JSON.stringify(data))
 }
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return send(403,{})
 res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'")
 if(req.url==='/'&&req.method==='GET')return send(200,fs.readFileSync('index.html','utf8'),'text/html; charset=utf-8')
 if(assets.has(req.url)){
  res.writeHead(200,{'Content-Type':req.url.endsWith('.css')?'text/css':req.url.endsWith('.woff2')?'font/woff2':'text/javascript'})
  return fs.createReadStream(assets.get(req.url)).pipe(res)
 }
 if(req.url==='/results')return send(200,['baseline','structured','hybrid'].map(name=>JSON.parse(fs.readFileSync(name+'.json')).map(({id,question,answer,expected,seconds,peakMiB,mode})=>({id,question,answer,expected,seconds,peakMiB,mode}))))
 if(req.url==='/syllabus.pdf'){
  res.writeHead(200,{'Content-Type':'application/pdf','Content-Length':fs.statSync('syllabus.pdf').size})
  return fs.createReadStream('syllabus.pdf').pipe(res)
 }
 if(req.url==='/info')return send(200,{pages:pages.length})
 if(req.url!=='/ask'||req.method!=='POST'||req.headers['content-type']!=='application/json')return send(404,{})
 let body='',q,previous=''
 try{
  req.setEncoding('utf8')
  for await(const part of req){body+=part;if(body.length>3000) return send(413,{})}
  const data=JSON.parse(body)
  q=data.question.trim()
  if(typeof data.previous==='string')previous=data.previous.slice(0,450)
  if(!q||q.length>350)throw Error()
 }catch{return send(400,{error:'Enter a question of up to 350 characters.'})}
 if(busy)return send(429,{error:'Another answer is in progress. Try again shortly.'})
 busy=true
 const stream=req.headers.accept==='application/x-ndjson'
 const emit=data=>res.write(JSON.stringify(data)+'\n')
 try{
  if(stream)res.writeHead(200,{'Content-Type':'application/x-ndjson','Cache-Control':'no-store'})
  const result=await answerLive(q,previous,stream?chunk=>emit({chunk}):undefined)
  if(stream){emit({result});res.end()}else send(200,result)
 }catch(e){
  console.error(e.message)
  const error={error:'Inference failed. Try a shorter question.'}
  if(stream){emit(error);res.end()}else send(500,error)
 }finally{busy=false}
}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port))
