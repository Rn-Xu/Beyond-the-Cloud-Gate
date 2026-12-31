const es=require('esbuild'),assert=require('assert/strict')
const esm=es.buildSync({entryPoints:['src/gesture.js'],bundle:true,format:'cjs',write:false})
const scope={exports:{}}
Function('module',esm.outputFiles[0].text)(scope)
const {recogniseEars,castEars}=scope.exports
const {sin,cos,PI}=Math
let seed=36733
const random=()=>((seed=Math.imul(seed,48271)+17>>>0)/4294967296)
function route(P,n=16,jitter=0){
 const out=[]
 for(let i=0;i<P.length-1;i++){
    let cnt=Math.max(2,Math.round(n*(.421+random()*1.16)))
    for(let j=0;j<cnt;j++)out.push(P[i].map((a,q)=>a+(P[i+1][q]-a)*j/cnt+jitter*(random()-.5)))
 }
 out.push(P.at(-1));return out
}
let ok=0,bad=0
for(let i=0;i<880;i++){
 const H=.35+.62*random(),P=[[0,0],[.04+.247*random(),H],[.451+.12*random(),H*(.096+.41*random())],[.725+.211*random(),H*(.824+.256*random())],[1,0]]
 const raw=route(i%2?P:P.reverse(),5+23*random(),.011)
 const k=i*.494,a=sin(k),b=-cos(k),scale=.114+.336*random()
 const points=raw.map(([x,y])=>({x:4-b*x*scale+a*random()*.03,y:-.8+y*scale,z:8+a*x*scale+b*random()*.03}))
 if(recogniseEars(raw)&&castEars(points,{x:a,y:0,z:b},true))ok++
}
for(const v of [
   [[0,0],[.5,.7],[1,0]], [[0,0],[1,1]],[[0,0],[.5,-1],[1,0]],[[0,0],[.5,.6],[0,0]],
   [[0,0],[.12,.7],[.45,.62],[.94,.7],[1,0]],[[0,0],[.02,.7],[.35,-1],[.73,.7],[1,0]],
   [[0,0],[.2,-.8],[.5,0],[.8,-.8],[1,0]],[[0,0],[.19,.52],[.79,0],[.52,.64],[.31,-.24],[1,0]],
   Array.from({length:41},(_,i)=>[cos(i*PI/20),sin(i*PI/20)]),
   Array.from({length:41},(_,i)=>[sin(i*PI/20),sin(i*PI/10)]),
   Array.from({length:6},(_,i)=>[sin(i*4*PI/5),cos(i*4*PI/5)])
])for(let j=0;j<70;j++)if(recogniseEars(route(v,9+random()*13,.011)))bad++
console.log({ok,attempted:880,bad,totalInvalid:770})
assert(ok>856&&bad===0)
