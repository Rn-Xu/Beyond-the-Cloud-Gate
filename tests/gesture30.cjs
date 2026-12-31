const {recognise,classify}=require('../src/gesture.js')
const assert=require('node:assert/strict')
let k=401
function rand(){return ((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296)}
const shapes={cut:t=>[.3+.4*t,.1+.68*t],circle:t=>[.5+.32*Math.cos(6.283*t),.5+.41*Math.sin(6.283*t)],wind:t=>[.1+.8*t,.14+.65*(1-Math.abs(2*t-1))]}
let count=0
for(const [shape,stroke] of Object.entries(shapes)){
 let ok=0
 for(let i=0;i<120;i++){
  const N=12+i%76,samples=[]
  for(let n=0;n<=N;n++){
    const u=(n/N)**(1+(i%4)*.191),[x,y]=stroke(i%2?u:1-u)
    samples.push([x+(rand()-.5)*.019,y+(rand()-.5)*.019])
  }
  if(recognise(samples)===shape)ok++
  const yaw=i*.91,pitch=.5*Math.sin(i),s=Math.sin(yaw),c=Math.cos(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
  const points=samples.map(([x,y])=>{
    const z=.271+rand()*.02
    return {x:32+.25*(c*x-s*b*y+s*a*z),y:8+.25*(a*y+b*z),z:-91+.25*(s*x+c*b*y-c*a*z)}
  })
  const symbol=classify(points,{x:s*a,y:b,z:-c*a},true)
  assert.equal(symbol,shape,'VR '+i+' '+shape)
  count++
 }
 console.log(shape,ok+'/'+120)
 assert.ok(ok>115)
}
for(const v of [[],[[0,0]],[[1,1],[1,1]],[[1,0],[1,.011]],[[1,2],[2,4],[1,2]],[[0,0],[1,.62],[0,1],[1,1],[0,.62],[1,0]],[[0,1],[.5,0],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,1],[NaN,0]]])assert.equal(recognise(v),null,JSON.stringify(v))
console.log(count+' world-space paths, 9 invalid traces rejected')
