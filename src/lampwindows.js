// A second, tighter visibility bound when the visitor is inside a lamp
// room. Outward rays can leave through the whole door bay, the side moon
// windows, the open well or even small gaps between the timber panels.
// The top plane is deliberately treated as open to the storey above.
import {T,vec,min,max,abs} from './base'
// map X -> ZY, Y -> XZ, Z -> XY. Each mouth is a rectangle enlarged
// past the geometry; take the union across eyes and projecting corners.
function aperture(axis,c,side,p,q,u,v){
 const box=new T.Box3()
 const [a,b]=axis===0?['z','y']:axis===1?['x','z']:['x','y']
 const key=axis===0?'x':axis===1?'y':'z'
 box.min[key]=c-.049;box.max[key]=c+.049
 box.min[a]=p;box.max[a]=q;box.min[b]=u;box.max[b]=v
 return {box,c,side,p,q,u,v,axis}
}
function shell({p,x,h,z,rx,rz,well,X,Z,rear,W,H}){
 const cx=x+p.position.x,cz=z+p.position.z,y=h+p.position.y
 const back=p.position.z+rear,front=cz+(cz-back)
 const l=cx-.5*W+.083,r=cx+.5*W-.083
 const floor=y-.047,top=y+H-.14,slit=y+.195,open=y+H-.233
 const a=X+p.position.x,b=Z+p.position.z,d=well+.069
 const all=[
    aperture(1,floor,-1,a-d,a+d,b-d,b+d),
    aperture(1,top,1,l-.049,r+.049,back-.053,front+.057),
    aperture(2,front,1,l-.061,r+.061,floor-.06,top+.056),
    aperture(2,back,-1,l-.054,r+.054,floor-.06,y+.085),
    aperture(2,back,-1,l-.054,r+.054,y+H*.903,top+.062)
 ]
 const radius=min((front-cz)*.727,H*.493*.649)+.058,mid=y+H*.493+.019
 for(let side of [-1,1]){
    const bar=side===1?r:l
    // Include the full square containing the aperture, the small upper
    // and lower chamfers and the gaps left for the ceiling. No bars used.
    all.push(aperture(0,bar,side,cz-radius,cz+radius,mid-radius,mid+radius),
       aperture(0,bar,side,back-.064,front+.064,floor-.064,slit),
       aperture(0,bar,side,back-.064,front+.064,open,top+.064))
 }
 const safe=new T.Box3(vec(l+.235,floor+.269,back+.266),vec(r-.235,top-.249,front-.282))
 const extent=new T.Box3(vec(l-.045,floor-.044,back-.045),vec(r+.045,top+.044,front+.045))
 return {all,extent,safe}
}
function mask(face,eye,t){
 const {axis,c,side,p,q,u,v}=face
 const a=axis===0?eye.z:eye.x,b=axis===1?eye.z:eye.y
 const d=(c-(axis===0?eye.x:axis===1?eye.y:eye.z))*side
 t.axis=axis;t.near=d-.022;t.side=side;t.c=side*c;t.origin=t.c-d
 t.a=a;t.b=b;t.l=(p-a)/d;t.r=(q-a)/d;t.lo=(u-b)/d;t.hi=(v-b)/d
}
function fan(f,d,D,a,A,b,B){
 const far=D-f.origin,near=max(f.near,d-f.origin)
 return far>=f.near&&A>=f.a+f.l*(f.l<0?far:near)&&a<=f.a+f.r*(f.r>0?far:near)&&
     B>=f.b+f.lo*(f.lo<0?far:near)&&b<=f.b+f.hi*(f.hi>0?far:near)
}
function couldReach(f,a,b){
 const s=f.side
 if(f.axis===0)return fan(f,s>0?a.x:-b.x,s>0?b.x:-a.x,a.z,b.z,a.y,b.y)
 if(f.axis===1)return fan(f,s>0?a.y:-b.y,s>0?b.y:-a.y,a.x,b.x,a.z,b.z)
 return fan(f,s>0?a.z:-b.z,s>0?b.z:-a.z,a.x,b.x,a.y,b.y)
}
export function lampWindows(w,view){
 const list=(w.axisPlanks||[]).filter(q=>{
    if(!q.well)return false
    const m=q.p.matrixWorld.elements
    return m[0]===1&&m[5]===1&&m[10]===1&&!m[1]&&!m[2]&&!m[4]&&!m[6]&&!m[8]&&!m[9]&&
       m[12]===q.p.position.x&&m[13]===q.p.position.y&&m[14]===q.p.position.z
 }).map(shell)
 const angles=Array.from({length:24},()=>({}))
 let visible=null,n=0
 function update(){
    visible=null;n=0
    for(const r of list){
       if(!r.safe.containsPoint(view.positions[0])||view.count===2&&!r.safe.containsPoint(view.positions[1]))continue
       visible=r
       for(let j=0;j<view.count;j++)for(let f of r.all){
          if(view.box(f.box))mask(f,view.positions[j],angles[n++])
       }
       return true
    }
    return false
 }
 function covered(box){
    if(!visible||visible.extent.intersectsBox(box))return false
    for(let j=0;j<n;j++)if(couldReach(angles[j],box.min,box.max))return false
    return true
 }
 return {update,covered,get count(){return n}}
}
