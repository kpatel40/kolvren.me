import fs from 'node:fs'
import assert from 'node:assert/strict'
const files=fs.readdirSync('.',{recursive:true}).filter(p=>p.endsWith('.html')&&!p.startsWith('.'))
let count=0
for(const file of files){
 const html=fs.readFileSync(file,'utf8')
 assert(!/http-equiv=["']?refresh/i.test(html),file+' must contain a real page')
 assert.equal(html.match(/<h1[ >]/g)?.length,1,file)
 for(const item of ['rel="canonical"','property="og:image"','name="description"'])assert(html.includes(item),file+' '+item)
 JSON.parse(html.match(/application\/ld\+json">([^<]+)/)[1])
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
for(const [alias,path] of Object.entries({about:'about',contact:'contact',services:'products',guide:'guides/pre-launch-security-checklist'})){
 assert(fs.readFileSync(alias+'.html').equals(fs.readFileSync(path+'/index.html')),alias+' must match its canonical page')
}
console.log(files.length+' HTML files and '+count+' local references verified')
const get=path=>fs.readFileSync(path,'utf8')
const sitemap=get('sitemap.xml')
const offer=get('agent-security-review/index.html')
const example=get('sample-report/agent/index.html')
const short=get('contact/index.html')
const priceLine='$3,500 fixed. One agent, up to five tools. Delivered in 5 business days after access is ready.'
for(const file of [offer,example,short,get('pricing/index.html')]){
 assert(file.replaceAll(/<[^>]+>/g,'').includes(priceLine),'Agent pricing and timing must agree')
}
for(const route of ['/agent-security-review/','/sample-report/agent/']){
 assert(sitemap.includes('<loc>https://kolvren.me'+route+'</loc>'),route)
}
assert.equal(offer.match(/href="\/contact\/\?plan=agent-review"/g)?.length,2)
assert(offer.includes('href="/sample-report/agent/"'))
assert.equal(example.match(/<h4>Retest status<\/h4>/g)?.length,3)
assert(get('assets/agent-example.txt').startsWith('Fictional example'))
assert(short.includes('name="topic" value="agent-review"'))
for(const [file,asset] of [[offer,'agent-review'],[example,'agent-example']]){
 const path='assets/'+asset+'.png'
 assert(file.includes('property="og:image" content="https://kolvren.me/'+path+'"'))
 const bytes=fs.readFileSync(path)
 assert.equal(bytes.readUInt32BE(16),1200)
 assert.equal(bytes.readUInt32BE(20),630)
}
console.log('Agent review paths, price, scope, report and previews verified')
