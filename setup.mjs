import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'

const assets = {
 'syllabus.pdf': 'https://cac.annauniv.edu/aidetails/afug_2021_fu/Revised/IandC/B.Tech.AIDS--.pdf',
 'model.gguf': 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf'
}
for(const [file,url] of Object.entries(assets)){
 if(process.argv.includes('--pdf') && file==='model.gguf') continue
 if(!fs.existsSync(file)){
  console.log('Downloading',file)
  execFileSync('curl',['-fL','--retry','3','--retry-all-errors','-C','-','-o',file+'.part',url],{stdio:'inherit'})
  fs.renameSync(file+'.part',file)
 }
 const hash=createHash('sha256')
 for await(const chunk of fs.createReadStream(file)) hash.update(chunk)
 const digest=hash.digest('hex')
 console.log(file,digest)
 if(fs.existsSync('checksums.json') && JSON.parse(fs.readFileSync('checksums.json'))[file]!==digest)
  throw Error('Unexpected file contents. Check the upstream version of '+file)
 if(file==='syllabus.pdf'){
  const doc=await getDocument({data:new Uint8Array(fs.readFileSync(file)),verbosity:0,isEvalSupported:false}).promise
  const pages=[]
  for(let i=1;i<=doc.numPages;i++){
   const p=await doc.getPage(i)
   const {items}=await p.getTextContent()
   pages.push(items.map(x=>x.str+(x.hasEOL?'\n':'')).join('').replace(/[ \t]+/g,' ').trim())
   p.cleanup()
  }
  console.log(pages.length,'pages')
  fs.writeFileSync('pages.json',JSON.stringify(pages))
  await doc.destroy()
 }
}
