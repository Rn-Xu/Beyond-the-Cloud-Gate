// Positive and negative controls for the independent surface crossing check.
// A thin rigid bar first misses, then passes through the trunk mid-span.
// The bar's tip remains outside, so endpoints alone cannot detect this hit.
'use strict'
const path=require('node:path'),fs=require('node:fs'),T=require('three'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const parts=require('../dev/ridgeparts30.cjs')('.').out
const f=Function(fs.readFileSync('tests/treeblade30.js','utf8')+'\nreturn summitTrace')()
const masonry=parts.slice(0,3).map(({name,g})=>{const mesh=new T.Mesh(g);mesh.name=name==='crag'?'近岭 · 石壁':name==='limbs'?'飞来峰 · 松干与盘根':'other';return mesh})
const b={carrier:new T.Group(),o:new T.Group(),sheath:new T.Group()}
b.carrier.add(b.o,b.sheath);const spike=new T.Mesh(new T.BoxGeometry(.042,.042,5.66));b.o.add(spike);spike.position.set(0,0,-2.83)
const w={masonry,blade:b}
const {out,observe}=f({T,w})
for(let i=0;i<2;i++){b.carrier.position.set(-102,28.2,i?49:54);observe({pos:new T.Vector3(-102,28,49)},i);console.log(i,out.samples,out.hits,out.closest);if(!i)assert.equal(out.hits,0)}
console.log(out.first.slice(0,2));assert(out.hits>0)
