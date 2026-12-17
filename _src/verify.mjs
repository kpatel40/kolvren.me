import fs from 'node:fs'
import assert from 'node:assert/strict'
const files=fs.readdirSync('.',{recursive:true}).filter(p=>p.endsWith('.html')&&!p.startsWith('.'))
let count=0
for(const file of files){
 const html=fs.readFileSync(file,'utf8')
 if (!html.includes('http-equiv="refresh"')){
   assert.equal(html.match(/<h1[ >]/g)?.length,1,file)
   for(const item of ['rel="canonical"','property="og:image"','name="description"'])assert(html.includes(item),file+' '+item)
   JSON.parse(html.match(/application\/ld\+json">([^<]+)/)[1])
 }
 assert(!/kolvren\.com|copilot adoption|undefined/i.test(html),file)
 for(const [,path] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  const u=new URL(path,'https://kolvren.me/'+file)
  if(u.origin!=='https://kolvren.me')continue
  const dest=u.pathname.slice(1)+(u.pathname.endsWith('/')?'index.html':'')
  assert(fs.existsSync(dest),file+' '+path)
  if(u.hash)assert(fs.readFileSync(dest,'utf8').includes('id="'+u.hash.slice(1)+'"'),file+' '+path)
  count++
 }
}
console.log(files.length+' HTML files and '+count+' local references verified')
