// Two low embroidered cushions. The crown and piping follow the creases
// at the edge of the stuffed silk, in the same metre scale as the rug.
import {tau,PI,sin,cos,abs,min,max,lerp,smooth,tint,col,WHITE,surface} from './base'
import {weld} from './craft'
import {spun,FIBRE,COPPER} from './springclay'
const gold=0xd6a153,bright=0xffdf93,low=0x743b2b
export function brocadeSeat(b,sign=1,R=.431,record=null){
 const pearl=sign>0,dyed=pearl?0xa83731:0x24545a
 const glint=pearl?0xe17b4c:0x57a394,wax=pearl?0xb96942:0x387575
 const n=b.compact?40:72
 const wave=(a,t)=>.019*cos(8*a-.19)*t*t+.007*sin(16*a)*t*t
 const p=(r,a,y,c)=>{
    const f=r*R*(1+wave(a,r))
    return [f*sin(a),y,f*cos(a),.5+r*sin(a)*.5,.5+r*cos(a)*.5,c]
 }
 const loft=(r,a)=>.114+.033*smooth(r,.02,.38)+.004*sin(PI*r)
   -.029*smooth(r,.67,1)+.0048*r*r*cos(8*a-.19)
 const tone=(r,a)=>col(dyed).lerp(col(glint),.12+.19*sin(7*r+sin(8*a)*.166)**2)
    .multiplyScalar((.638+.36*smooth(r,0,.27))*(1+.066*cos(8*a)))
 b.contact?.(0,.001,0,1.462,1.462,.741)
 const P=[[.002,0,0x2c1c20],[0,.689,0x2c1c20],[.001,.773,0x432325],[.012,.868,dyed],
  [.026,.94,dyed],[.044,.99,wax],[.052,1,low],[.057,1.009,gold],
  [.061,1.011,bright],[.066,1.007,wax],[.074,1.013,dyed],[.096,1.003,dyed],
  [.11,.983,wax],[.119,.961,dyed]]
 const rows=b.compact?10:17
 const g=surface(n,rows+P.length-1,(u,v,i,j)=>{
   const a=tau*u
   if(j<P.length){
      const [h,r,c]=P[j]
      return p(r,a,j===P.length-1?loft(r,a):h,c)
   }
   const r=.961*(1-(j-P.length+1)/rows)
   return p(r,a,loft(r,a),tone(r,a))
 })
 record?.('silk',b.faces)
 const indices=[]
 for(let j=0;j<rows+P.length-1;j++)for(let i=0;i<n;i++){
    const a=(j*n+i)*6
    if(j>0)indices.push(...g.index.array.slice(a,a+3))
    if(j<rows+P.length-2)indices.push(...g.index.array.slice(a+3,a+6))
 }
 g.setIndex(indices)
 delete g.gridSize
 for(let i=0;i<=n;i++){
    g.attributes.normal.setXYZ(i,0,-1,0)
    g.attributes.normal.setXYZ(i+(n+1)*(rows+P.length-1),0,1,0)
 }
 b.add(weld(g,n),WHITE,FIBRE)
 const f=b.detail||b,mat=f.matrix
 f.matrix=b.matrix
 function face(g){
    delete g.gridSize;f.add(g,WHITE,FIBRE)
 }
 const band=(r,sway,w,dye)=>{
   const geo=surface(n,4,(u,v)=>{
     const a=u*tau,x=r+.021*sway*cos(a*8-.19)+(v-.5)*w
     return p(x,a,loft(x,a)+.0018+.0019*sin(v*PI),tint(dye,.751+.41*sin(v*PI)))
   },true)
   face(weld(geo,n))
 }
 band(.868,0,.013,gold);band(.822,1,.019,bright);band(.168,0,.017,bright)
 for(let i=0;i<16;i++){
    const center=i*tau/16+.02375,big=i%2===0
    const span=big?.156:.096,len=big?.503:.268,base=big?.204:.478
    const leaf=surface(f.compact?4:7,f.compact?6:12,(u,v)=>{
       const a=center+(u-.5)*span*2*(.043+.957*sin(v*PI)**.694)+.026*sin(PI*v)*sign
       const r=base+v*len
       const fill=col(big?gold:glint).lerp(col(big?bright:gold),.1+.76*u)
       const h=loft(r,a)+.0019+.0026*sin(v*PI)*sin(PI*u)
       return p(r,a,h,fill.multiplyScalar(.65+.37*abs(2*u-1)+.132*sin(v*PI)))
    },true)
    face(leaf)
    const a=center,r=i%2?.797:.762
    if(big)f.egg(0xebc585,...p(r,a,loft(r,a)+.002).slice(0,3),.009,.0027,.009,FIBRE,7)
 }
 spun(f,[[.111,0,low],[.116,.031,low],[.123,.043,gold],[.127,.044,bright],
    [.131,.037,gold],[.132,.029,low],[.14,.02,glint],[.142,0,dyed]],20,null,FIBRE)
 f.matrix=mat
}
