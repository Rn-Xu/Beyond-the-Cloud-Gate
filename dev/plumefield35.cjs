'use strict'
// Authored scalar fields in the local front projection of the body.
// R,G = derivatives of the very shallow pearl grooves in metres / metre.
// B = density of the blue-green/ivory film. Full geometric swells live
// in the hull. No lighting, shadows or highlights are baked into this map.
const es=require('esbuild'),fs=require('fs'),z=require('zlib')
const code=es.buildSync({stdin:{contents:"export {left,right} from './src/kunplume'",resolveDir:process.cwd()},write:false,bundle:true,platform:'node',format:'cjs'}).outputFiles[0].text
const m={}
Function('module',code)(m)
const {left,right}=m.exports
const {min,max,exp,abs,sqrt,cos,sin,floor}=Math
const w=1024,h=448,dx=.0025
const field=new Float64Array(w*h),cover=field.slice()
const soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
let seed=36977135
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function pebble(d,x,y,rx,ry,slope,drop,load,sharp=.47){
 const xx=w/2+d*x/dx,yy=(.48-y)/dx,span=(rx+ry+rx*abs(slope))*1.692/dx
 for(let j=max(0,floor(yy-span));j<min(h,yy+span);j++)for(let i=max(0,floor(xx-span));i<min(w,xx+span);i++){
    const u=(i+.5-xx)*dx*d/rx,v=((yy-j-.5)*dx-slope*rx*u)/ry
    const hy=1+sharp*u
    const r=sqrt(u*u+v*v*hy*hy)
    if(r>=1.61)continue
    const k=j*w+i
    const rim=exp(-((r-.96)**2)/.038)
    const cusp=exp(-(r*r)/.296)
    field[k]+=drop*(.56*exp(-(r*r)/.639)-.231*rim-.183*exp(-((u+.228)**2+(v+.08)**2)/.039))*(1-soft((r-1.194)/.413))
    const lapis=.493*soft((1.211-r)/.549)+.553*cusp+.197*v*soft((1-r)/.294)+.112*rim
    cover[k]=max(cover[k],load*lapis)
 }
}
for(let d of [-1,1]){
 const row=d<0?left:right
 for(let [k,[x,y,rx,ry,tilt]] of row.entries()){
    pebble(d,x,y,rx*.613,ry*.544,tilt,.00581,[.732,.848,.912,.791,.841,.687][k])
    // One small half-ring below each long spot, opening towards the brow.
    for(let j=0;j<17;j++){
       let p=(j/16-.5)*2.11
       let shift=sin(p)*rx*1.072,level=-cos(p)*ry*.919
       pebble(d,x+shift,y+level+tilt*shift,rx*.123,.00277+.00182*cos(p),tilt+ry/rx*sin(p),.000079,.108+.143*cos(p),.16)
    }
    for(let j=0;j<6+(k%3);j++){
       const b=(j<3?1:-1)*(.83+rand()*.703)
       const shift=(rand()-.48)*rx*1.56
       const r=.00347+rand()**2*.00591
       pebble(d,x+shift,y+tilt*shift+b*ry,r*1.419,r,tilt+.525-rand(),.00092,.177+rand()*.324)
    }
    if(k<5){
       const [x2,y2]=row[k+1]
       const s=(x2-x)*.433
       const cy=y+(y2-y)*.432+.019*rand()
       pebble(d,x+s,cy,.0122,.0086,tilt,.0017,.576)
       pebble(d,x+s+.018,cy+.019,.006,.0048,tilt,.00076,.384)
    }
 }
 // A second tide of smaller markings descends towards the lip, following
 // the upturned corners of the mouth. A few remain almost transparent.
 for(let k=0;k<71;k++){
    let x=.076+rand()*.936
    let y=-.214+.046*sin(x*3.056-.619)+.014*sin(x*8.3+d*.24)+(rand()-.44)*.069
    const r=.0026+.0078*rand()**3
    pebble(d,x,y,r*1.372,r,.174+rand()*.293,.00085,.116+.272*rand())
 }
}
const dst=Buffer.alloc((3*w+1)*h)
const q=x=>max(0,min(255,Math.round(x)))
let count=0,grad=0,clipped=0
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const k=j*w+i,b=(3*w+1)*j+3*i+1
 const gx=i===0||i===w-1?0:(field[k+1]-field[k-1])/(2*dx)
 const gy=j===0||j===h-1?0:(field[k-w]-field[k+w])/(2*dx)
 if(cover[k]>.02)count++
 if(max(abs(gx),abs(gy))>.635)clipped++
 grad=max(grad,abs(gx),abs(gy))
 dst[b]=q(128+gx*199);dst[b+1]=q(128+gy*199);dst[b+2]=q(cover[k]*255)
}
function chunk(name,b=Buffer.alloc(0)){
 const row=Buffer.alloc(12+b.length)
 row.writeUInt32BE(b.length);row.write(name,4);b.copy(row,8)
 row.writeUInt32BE(z.crc32(row.subarray(4,8+b.length)),8+b.length)
 return row
}
const header=Buffer.alloc(13)
header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=8;header[9]=2
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',z.deflateSync(dst,{level:9})),chunk('IEND')])
console.log({w,h,count,grad,clipped,bytes:png.length})
fs.writeFileSync('assets/plume35.png',png)
