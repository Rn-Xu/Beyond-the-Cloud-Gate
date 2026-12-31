'use strict'
// Two actual accepted strokes exported from the public entry, same session.
// No player history is read from the visitor's browser.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const root=path.resolve(process.argv[2]||'final/叩天门-XR-3.0-五曜入剑-H35')
const load=n=>fs.readFileSync(path.join(root,n))
const hex=b=>crypto.createHash('sha256').update(b).digest('hex')
const data=JSON.parse(load('Records/Axis/Walk/story.json'))
assert(!data.rehearsal&&!data.mobile&&data.complete&&data.gifted&&data.foot)
assert.deepEqual(data.entry.slice(0,2),['undefined',null])
assert.equal(data.sha,hex(load('叩天门.html')))
assert(data.templates.length===2&&data.states.at(-1).marks.includes('return-kun'))
const {gift,star}=data.promise
assert.notDeepEqual(gift,star)
const trace=q=>{
 assert(q.length===49&&q.every(t=>t.length===2&&t.every(n=>Number.isInteger(n)&&n>=0&&n<256)))
 return 'M'+q.map(t=>t.join(' ')).join('L')
}
let page=fs.readFileSync('dev/welcome35.html','utf8').replace('@MARKGIFT@',trace(gift)).replace('@MARKBLADE@',trace(star))
assert.equal(page.split('@STEPJSON@').length,2)
page=page.replace('@STEPJSON@',()=>require('./steps35.cjs')(root))
const links=new Set([...page.matchAll(/(?:src|href)="([^"#]+)(?:#[^"]*)?"/g)].map(m=>m[1]))
for(const file of links){
 assert(!/:|\\|\.\./.test(file),file)
 assert(fs.statSync(path.join(root,file)).size>0,file)
}
assert(!/@MARK|[CD]:\\|file:\/\/\//i.test(page))
const result=path.resolve(root,'先看这里.html')
if(process.argv.includes('--check'))assert.equal(hex(load('先看这里.html')),hex(page))
else fs.writeFileSync(result,page)
console.log(links.size,'direct links',Buffer.byteLength(page),hex(page))
