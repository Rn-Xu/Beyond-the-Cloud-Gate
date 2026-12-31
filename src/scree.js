import {PI,tau,sin,cos,abs,rng,tint,surface,PAVE,MOSS,HERB,WHITE} from './base'
import {fine,leafRelief} from './craft'

// A split sill, a ledge undercut by the spring, then a broken cap.
// The crown keeps the existing socket where the pine roots bind.
export const terraces=[
 [0,0],[.068,.269],[.153,.425],[.21,.566],[.314,.569],[.375,.661],
 [.447,.624],[.518,.69],[.528,.773],[.579,.806],[.617,.738],
 [.691,.815],[.717,.868],[.773,.796],[.826,.851],[.862,.935],[.9,.967],
 [.928,.851],[.973,.78],[.989,.646],[1,.474],[1.009,0]
]

// Low creeping flowers. The folded corollas respond to the same light
// as the architecture. A stem and both lower leaves share a single root.
function aster(b,x,y,z,r,a,hue){
 const dx=sin(a),dz=cos(a)
 for(const d of [-1,1]){
    b.add(surface(2,2,(u,v)=>{
      const side=(u-.5)*r*.343*sin(v*PI)
      return [x+r*d*.471*v*dx+side*dz,y+r*(.114+.254*v+.157*sin(PI*v)),z+r*d*.471*v*dz-side*dx,
        u,v,tint(d>0?0x95a838:0x6a9429,.482+v*.685)]
    }),WHITE)
 }
 const X=x+dx*r*.196,Z=z+dz*r*.196,Y=y+r
 b.rod(0x8ba25a,[x,y-.018,z],[X,Y,Z],r*.024,r*.012,0,3)
 b.add(surface(10,2,(u,v,i)=>{
   const t=tau*u+a
   const s=r*v*(i%2?.092:.192)
   return [X+sin(t)*s,Y+s*(i%2?.276:.624)+r*sin(t-a)*.061*v,Z+cos(t)*s,u,v,v===0?0xffbc36:hue]
 },true),WHITE)
}

// Iris clusters in the sheltered corners of the meadow. Leave an opening
// for every dock, the steps, the stone perimeter and each shrine's landing.
export function mountainMeadow(b,t,y,inner,outer,seed){
 const rand=rng(seed)
 const n=b.site===4?55:41
 const hues=[0xfff8c7,0xe0cdfa,0xfaca6e,0xd1e2ff]
 for(let i=0;i<n;i++){
   const a=(i+rand(-.43,.43))*tau/n
   const r=rand(inner+.31,outer-.407),sn=sin(a),cs=cos(a)
   const X=r*sn,Z=r*cs,side=abs(X)
   if(Z>5&&side<3.64||side>8&&side<12.57&&abs(Z+1)<3.412||Z<-7.8&&b.site===4)continue
   const h=rand(.265,.62),color=hues[i%4]
   const dense=rand()>.39
   const limit=rand(.619,1.683)
   for(let j=0;j<(dense?10:4);j++){
     const s=rand(-1,1),along=s*limit,across=rand(-.41,.379)
     const x=X+cs*along+sn*across,z=Z-sn*along+cs*across,k=h*(1-.463*abs(s))
     if(Math.hypot(x,z)>outer-.142||z>8.54&&abs(x)<3.02)continue
     const tilt=rand(-.19,.211),yaw=rand(0,tau)
     const hue=tint(dense?0xc6d779:0x97be69,rand(.713,1.184))
     for(let l=0;l<3;l++)t.plane(hue,x,y+k*.273,z,k*1.056,k*.673,HERB,tilt,yaw+l*1.049)
     if(dense&&j%2===0)fine(b,f=>aster(f,x,y,z,k*.79,yaw,color))
   }
   if(i%3===1){
      const w=rand(.31,.681)
      b.egg(0x919867,X,y-.078,Z,w,.142,w*.713,MOSS,7,0,-a)
   }
 }
}

// Dressed stone rim, laid in separate fan-shaped voussoirs with a weathered
// inner bevel. Its high point is less than two centimetres above the paving.
export function apron(b,r,y,total,offset,open){
 const step=tau/total,rand=rng(total*176)
 for(let n=0;n<total;n++){
    const a=n*step
    if(open(a))continue
    const rock=tint(n%4?0xccc1a7:0xa9b8ba,rand(.87,1.068))
    const cols=[[-.411,-.004,.61],[-.392,.006,.87],[-.371,.016,1.091],[-.086,.016,1.027],
       [-.045,.003,.971],[-.042,-.112,.641]]
    const map=(u,rad,H)=>[sin(a+u*step)*(r+rad),y+H,offset+cos(a+u*step)*(r+rad)]
    b.add(surface(5,cols.length-1,(u,v,i,j)=>{
      const [dr,h,k]=cols[j],c=rock.clone().multiplyScalar(k*(i===0||i===5?.796:1))
      return [...map((u-.5)*.993,dr,h),u*.427,v*.24,c]
    },true),WHITE,PAVE)
    for(const sign of [-1,1]){
      b.add(surface(1,cols.length-1,(u,v,i,j)=>{
        const [dr,h,k]=cols[j]
        return [...map(.4965*sign,dr,i?h:-.114),u*.1,v*.24,rock.clone().multiplyScalar(.716)]
      },sign===1),WHITE,PAVE)
    }
    if(n%2===0)fine(b,f=>{
      const face=(x,z,H)=>map(x,z-.231,.0168+H)
      // A cloud bud between two bronze ribs, set flush into the curb.
      for(const d of [-1,1])leafRelief(f,face,[.012*d,0],[.379*d,0],.046,[0x6c5b36,0x3b5c5a,0xc89c52],d*.035,5,.005)
      f.egg(0xba9355,...face(0,0,0),.065,.009,.065,0,7)
    })
 }
}

// Fissure vines rooted on the actual rock surface. Follow the changing
// radius along the split sill. The oldest leaf hangs below the lip.
export function hangingFern(b,g,columns,seed){
 const q=g.attributes.position,rand=rng(57431+seed)
 const count=b.compact?2:5
 for(let i=0;i<count;i++){
   const k=Math.floor((i+rand(.041,.928))*columns/count),j=i%2?16:12
   const idx=(j*(columns+1)+k),x=q.getX(idx),y=q.getY(idx),z=q.getZ(idx)
   const u=q.getX(idx+1)-x,v=q.getZ(idx+1)-z,mag=Math.hypot(u,v)||1
   const sn=-v/mag,cs=u/mag,s=rand(.524,1.321)
   const part=(t,e,l)=>[x+sn*e+cs*l,y-t,z+cs*e-sn*l]
   b.egg(0x8a9b66,...part(.038,-.081,0),.401*s,.159*s,.233*s,MOSS,7,.073,Math.atan2(sn,cs),.121)
   fine(b,f=>{
      for(let d of [-1,1]){
         const h=s*(d===1?1.164:.657)
         const p=(t,side=0,lift=0)=>part(h*t-lift,.116+.187*sin(t*2.24),s*(d*(.13+.126*t)+.047*sin(i+7*t))+side)
         f.tube(0x566535,[[x,y,z],p(-.084),p(.13),p(.484),p(.739),p(1)],.021,7,4,.005)
         for(let l=0;l<10;l++){
            const a=(l%2?1:-1),t=.016+.094*l,w=(1-.683*t)*s*.246
            f.add(surface(2,2,(u,v)=>{
               const d=(u-.5)*sin(PI*v)*w*.661
               const P=p(t,v*w*a,d-w*v*.538)
               P[0]+=sn*(v*w*.34+d);P[2]+=cs*(v*w*.34+d)
               return [...P,u,v,tint(l%3?0x709438:0xb7c45a,.68+.41*v)]
            }),WHITE)
         }
      }
   })
 }
}
