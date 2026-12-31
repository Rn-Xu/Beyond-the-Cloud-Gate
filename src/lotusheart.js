// Receptacle and two staggered rows of pollen-bearing filaments. Model
// units are flower radii. Each filament and its furrowed anther are a
// single closed surface, with continuous vertices through the shoulder.
import {T,tau,PI,sin,cos,pow,lerp,smooth,col,WHITE} from './base'

function body(b,work,n,rings,place){
   const p=[],uv=[],c=[],f=[],first=b.n,begin=b.faces,moved=[]
   let last=0,count=0
   for(let j=0;j<rings;j++){
      const apex=!j||j===rings-1
      const samples=apex?1:n,offset=p.length/3
      for(let i=0;i<samples;i++){
         const a=i*tau/n
         const [x,y,z,tone,shade,X=x,Y=y,Z=z]=place(j,a)
         const C=col(tone).multiplyScalar(shade)
         p.push(x,y,z);moved.push(X,Y,Z);c.push(C.r,C.g,C.b)
         uv.push(.5+.5*sin(a),j/(rings-1))
      }
      if(j)for(let i=0;i<n;i++){
         const k=(i+1)%n,l=last+i%count,u=offset+i%samples
         if(count>1)f.push(l,last+k,u)
         if(samples>1)f.push(last+k%count,offset+k,u)
      }
      last=offset;count=samples
   }
   const g=new T.BufferGeometry()
   for(let [key,data,stride] of [['position',p,3],['uv',uv,2],['color',c,3]]){
       g.setAttribute(key,new T.Float32BufferAttribute(data,stride))
   }
   g.setIndex(f);g.computeVertexNormals()
   b.add(g,WHITE,7)
   if(work)work.push([3*first,moved])
   return [begin,b.faces]
}

function crown(b,k,q){
   const profile=[
     [0,-.081,0x40702b],[.053,-.034,0x648132],[.129,.063,0x8c9826],
     [.153,.113,0xc29329],[.158,.167,0xad7e23],[.151,.219,0xb7812c],
     [.142,.243,0x905122],[.134,.251,0x914b1a],[.113,.258,0x814919],
     [.088,.273,0x9f6116],[.083,.303,0xca8325],[.086,.347,0xecaa2c],
     [.097,.373,0xf3bc33],[.104,.387,0xf6ca41],[.105,.395,0xffe172],
     [.101,.401,0xffe57d],[.096,.403,0xc9bb4b],[.09,.401,0xb6b942],
     [.066,.404,0xa8ad36],[.04,.408,0xc1c342],[.019,.409,0xb8bc36],
     [0,.409,0xabb542]]
   const rows=q===2?[0,1,2,3,4,5,6,8,9,10,11,12,14,15,17,19,21]:profile.map((_,i)=>i)
   return body(b,null,[48,26,13][q],rows.length,(j,a)=>{
      const [r,y,c]=profile[rows[j]],f=smooth(y,.26,.41)
      const rib=cos(13*a+.27*k+.83*y)
      const R=r*(1+(.024-.009*f)*rib+.013*sin(4*a+.36)+.009*cos(7*a-.24*k))
      const uneven=.0023*smooth(y,.303,.41)*sin(3*a+.72*k)*r/.1
      return [R*sin(a),y+uneven,R*cos(a),c,.906+(.092-.038*f)*rib+.061*sin(6*a+2.2)+.043*cos(3*a-.721*k)]
   })
}
function kernels(b,k,q,report){
   if(q===2)return
   // A skewed phyllotactic spiral keeps the sockets separate without
   // the concentric, equally spaced look of a drilled metal plate.
   for(let i=0;i<16;i++){
      const r=.021*Math.sqrt(i+.24),a=2.399963*i+.3*k
      const s=.909+.076*cos(i*2.354+.61*k),L=.93+.072*sin(2.417*i+k)
      const h=.4098-.0096*pow(r/.10,1.62)+.00183*sin(3*a+.72*k)*r/.10
      const sizes=[0,.0137,.015,.0141,.0106,.0089,.0076,.0047,0]
      const rises=[-.014,-.006,.0006,.0028,.0034,.0023,.0056,.0079,.0088]
      const tone=[0x697216,0x57500c,0x9b952b,0xe7eb69,0x998d22,0x604c12,0xa8bd39,0xefd75e,0xffe99a]
      const loops=q?[0,2,3,5,7,8]:tone.map((_,i)=>i)
      const key=body(b,null,q?6:12,loops.length,(j,x)=>{
         const at=loops[j],d=sizes[at]*s*(1+.037*cos(x*3+a))
         const lift=sin(a*9.723)*(at>5?.0026:.0007)
         return [r*sin(a)+d*sin(x),h+rises[at]+lift+.064*d*sin(x+a),
              r*cos(a)+d*cos(x)*L,tone[at],.908+.094*sin(a-x)+.081*cos(i*4.917)]
      })
      if(__DEBUG__)report.seeds.push(key)
   }
}
export function lotusHeart(b,k,q){
   const work=[]
   const calyx=crown(b,k,q)
   const report=__DEBUG__?{calyx,seeds:[],stamens:[]}:null
   kernels(b,k,q,report)
   // Small and medium specimens use the same habit. The outer row
   // rises more than the inner one as it tucks underneath the anthers.
   const count=[24,15,8][q]
   for(let layer=0;layer<(q===2?1:2);layer++){
      for(let i=0;i<count;i++){
         const seed=4.931*k+1.926*i+layer*2.622
         const angle=tau*(i+.5*layer)/count+.307*k+.018*sin(seed)+.011*cos(7.6*i+k)
         const height=(layer?.396:.44)+.0111*cos(seed)+.0057*sin(angle*3)+.004*sin(2.39*i+k)
         const reach=(layer?.183:.152)+.0064*sin(seed)
         const tuck=(layer?.146:.132)+.0037*sin(seed)
         // Axial fraction, radius, colour, lobing of the anther.
         const rings=[
            [0,0,0x944922],[.036,.0047,0x99571b],[.126,.0045,0xb67520],
            [.236,.0044,0xe19327],[.393,.0036,0xffcc41],[.56,.0032,0xffde65],
            [.68,.0031,0xffec9a],[.782,.0029,0xffebb0],[.831,.003,0xffd973],
            [.855,.004,0xd68920],[.871,.0078,0xe39a17,1],[.909,.0094,0xffb319,1],
            [.961,.0093,0xffce36,1],[.988,.0063,0xffe579,.77],[1,0,0xffed96]]
         const ids=q===2?[0,2,4,7,10,12,14]:q?[0,1,3,5,7,9,10,12,13,14]:rings.map((_,j)=>j)
         const item=body(b,work,[10,6,4][q],ids.length,(j,a)=>{
            const [s,w,c,l=0]=rings[ids[j]],tip=smooth(s,.774,1)
            const twist=angle+.047*sin(PI*s)+(.017+.019*cos(seed))*tip
            const drift=.093+.008*layer
            const bend=sin(PI*s)
            const spread=lerp(drift,reach,s)+bend*(layer?.01:.007)
            const closed=lerp(drift,tuck,s)+.0031*bend
            const level=lerp(.233,height,s),lift=s*(.023+layer*.014)
            const furrow=cos(2*a)
            const size=w*(1+l*.273*furrow)*(.964+.085*cos(seed))
            const y=level+(tip*w*.27)*cos(a)
            const x=size*sin(a+angle),z=size*cos(a+angle)
            const shade=(.89+.11*sin(angle*3.18+seed))*(.95+.074*cos(a+.54)+.147*l*furrow)
            return [sin(twist)*spread+x,y,cos(twist)*spread+z,c,shade,
               sin(twist)*closed+x,y+lift,cos(twist)*closed+z]
         })
         if(__DEBUG__)report.stamens.push(item)
      }
   }
   return {work,report}
}
