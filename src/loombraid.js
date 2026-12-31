// A pentagram made from one braided strip between each pair of settings.
// The first crossing goes over, the second under. All five links share
// the front of the same mounting and the guiding spark follows the cut.
import {T,PI,tau,sin,cos,abs,pow,min,max,smooth,vec,col,tint,lerp,Batch,surface,WHITE} from './base'
import {weld} from './craft'
import {radius,starAt} from './starneedle'

// Colours are keyed to the five feet on the altar, in drawing order.
const stones=[0x1dbdb1,0xe3872c,0x4a9846,0xc9412f,0x8372d3]
const silk=[0x9bffef,0xffe792,0xbcff95,0xff9d74,0xf4c8ff]
const gold=0xc68434,rim=0xffde97,old=0x774122,lacquer=0x093847,dark=0x082134,jade=0x14636d
const socket=.0321,rise=.0137

function mount(batch,k,lite){
 const [dx,dy]=starAt(k),gem=stones[k],shine=silk[k]
 // The back, tapered cloud shoulder, rolled edge, enamel inner band,
 // hammered seat, star cut in the stone and its polished table are
 // consecutive sections on one closed surface. Work locally in mm.
 const profile=[
    [0,-10.8,old,0,0],[10,-10.8,gold,0,0],[14,-11,rim,0,0],
    [16,-9.5,old,0,0],[23,-9.5,jade,0,0],[25,-9.3,lacquer,0,0],
    [27,-10.1,gold,.07,0],[30,-11,rim,.16,0],[33,-10.4,old,.26,0],
    [39,-9.3,jade,.61,0],[42,-8.2,dark,.82,0],[44,-6,gold,.97,0],
    [45,-3,old,1,0],[46,2,gold,1,0],[45,4,rim,1,0],
    [43,5.4,gold,.98,.09],[41,5,lacquer,.91,0],[39,4,jade,.86,0],
    [36,6,gem,.66,.14],[34.6,7,old,.53,0],[33,9.2,rim,.35,.2],
    [31.4,8.5,gold,.26,.2],[29.5,6.4,lacquer,.21,0],[28,6.2,dark,.11,0],
    [27,9.5,old,0,0],[26,11.6,rim,0,.21],[24.2,12.8,gold,0,.12],
    [23.1,12.7,old,0,0],[21.1,10.3,dark,0,0],[19.7,11.3,gem,0,.24],
    [17.1,16.6,gem,0,.46],[15,18.7,shine,0,.78],[11.9,19.9,gem,0,.71],
    [8.4,20.6,shine,0,1],[6.8,21.1,rim,0,1],[4,22.3,shine,0,1],[0,22.4,0xfff5db,0,1]]
 const n=lite?40:64,m=profile.length-1
 const g=surface(n,m,(u,v,i,j)=>{
    const [r,z,c,motif,lit]=profile[j],theta=(i%n)*tau/n,s=sin(theta),t=cos(theta)
    const crest=pow(max(0,t),11),ear=pow(max(0,s*s*.82+t*.365),6)
    const lobes=.124*cos(theta*5)-.026*cos(theta*10)
    // The leading cusp points out of the diagram. The recessed forks
    // nest into the shoulder and stop short of the outer gold thread.
    const bloom=1+motif*(.545*crest+.217*ear+.163*pow(max(0,-t),7)+lobes)
    const flame=pow(abs(cos(theta*2)),13),table=smooth(j,30,33)*(1-smooth(j,34,36))
    const R=r*bloom*(1+table*(.61*flame-.137))*.001
    const X=R*s,Y=radius+R*t
    const Z=.001*(z+motif*(1.08*sin(theta*5)+.82*cos(theta*11)))
    const cut=1+(j>28?.092*cos(8*theta)+.094*t:.04*cos(theta*11))+.05*sin(2*theta+.61*k)
    return [X*dy+Y*dx,Y*dy-X*dx,Z,u,lit,tint(c,cut)]
 },true)
 // Remove the second, collapsed triangle at each end of both fans.
 const src=g.index.array,out=new Uint16Array(src.length-n*6)
 for(let i=0,j=0;i<src.length;i+=3){
    if(i<n*6&&i%6===0||i>=src.length-n*6&&i%6===3)continue
    out[j++]=src[i];out[j++]=src[i+1];out[j++]=src[i+2]
 }
 g.setIndex(new T.BufferAttribute(out,1))
 for(let i=0;i<=n;i++){
    g.attributes.normal.setXYZ(i,0,0,-1)
    g.attributes.normal.setXYZ(i+m*(n+1),0,0,1)
 }
 batch.add(weld(g,n),WHITE,k+1)
}
// One path definition for solid, halo and moving cursor. No pair of
// intersecting coplanar lines, including the central pentagon.
export function locus(k,u,out){
 const a=starAt(k),b=starAt((k+1)%5)
 const left=smooth(u,.122,.374),right=smooth(u,.637,.899)
 const z=rise*(left-2*smooth(u,.421,.579)+right)
 return out.set(lerp(a[0],b[0],u)*radius,lerp(a[1],b[1],u)*radius,z)
}
function braid(b,k,lite){
 const a=starAt(k),v=starAt((k+1)%5),step=1/(2*sin(tau*.2))
 const nx=(a[1]-v[1])*step,ny=(v[0]-a[0])*step,along=vec()
 const trim=socket*step/radius
 const profile=[
    [-11,-1,dark,0],[-10,2.1,old,0],[-8.2,3.8,rim,.24],[-7.1,3.6,gold,.21],
    [-6.3,2.6,lacquer,0],[-4.4,2.8,jade,.16],[-2.8,4.1,silk[k],1],[0,4.8,0xfff3cd,1],
    [2.8,4.1,silk[k],1],[4.4,2.8,jade,.16],[6.3,2.6,lacquer,0],[7.1,3.6,gold,.21],
    [8.2,3.8,rim,.24],[10,2.1,old,0],[11,-1,dark,0],[8,-4.4,jade,.16],
    [2,-5.3,gold,.41],[-2,-5.3,gold,.41],[-8,-4.4,jade,.16]]
 const n=profile.length,m=lite?26:42
 const g=surface(n,m,(u,t,i,j)=>{
    const [x,z,c,lit]=profile[i%n],q=lerp(trim,1-trim,t)
    const p=locus(k,q,along),spread=.691+.086*pow(abs(2*t-1),4)+.047*sin(9*tau*q)
    return [p.x+nx*x*spread*.001,p.y+ny*x*spread*.001,p.z+z*.001,q,lit,c]
 },true)
 b.add(weld(g,n),WHITE,11+k)
}
export function loomModel(lite){
 const b=new Batch()
 for(let k=0;k<5;k++)braid(b,k,lite)
 for(let k=0;k<5;k++)mount(b,k,lite)
 const g=b.geo()
 g.parametric=null
 return g
}
