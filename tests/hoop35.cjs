// Test each actual bronze section, both meridians, winding and seam normals.
'use strict'
const {scan}=require('./incense34.cjs'),{build,margins}=require('./orbitfit35.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs')
const report=[]
for(let compact of [false,true]){
 const world=build(compact),clear=margins(world)
 for(let [i,assembly]of world.starProps.gears.slice(0,4).entries()){
    const g=assembly.children[0].geometry,n=[120,96,84,72][i],m=compact?28:60
    const a=scan(g,0,n*m*6)
    assert.deepEqual([a.unpaired,a.badWinding,a.flat,a.chi,a.components],[0,0,0,0,1])
    const p=g.attributes.position,N=g.attributes.normal
    const measurements={normal:0,seam:0}
    function pair(A,B){
       for(const [tag,attr] of [['seam',p],['normal',N]]){
          const len=Math.hypot(...[0,1,2].map(k=>attr.array[3*A+k]-attr.array[3*B+k]))
          measurements[tag]=Math.max(measurements[tag],len)
       }
    }
    for(let j=0;j<=m;j++)pair(j*(n+1),j*(n+1)+n)
    for(let j=0;j<=n;j++)pair(j,m*(n+1)+j)
    assert(measurements.normal<1e-6&&measurements.seam<1e-6)
    assert(N.getZ(0)>.96)
    report.push({compact,band:i,...a,...measurements,radial:clear.rows[i]})
 }
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/hoop35.json',JSON.stringify(report,null,1))
console.log('PASS',report.length,Math.max(...report.map(v=>v.seam)),Math.max(...report.map(v=>v.normal)))
