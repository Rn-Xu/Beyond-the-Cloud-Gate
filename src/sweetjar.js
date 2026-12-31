// 桂月坊 • 月下游. A single hollow vessel from the recessed foot to
// the inside floor. The glaze drawing is continuous over the rear seam.
import {T,PI,tau,half,min,max,sin,cos,abs,lerp,smooth,clamp,pow,sqrt,exp,hypot,vec,col,tint,rng,group,lit,surface,Batch,WHITE,gridNormals} from './base'
import {weld} from './craft'
import {guiFlower} from './harepin'
import {kiln,H} from './kilnware'
const honeyR=.096,level=.433
export const sugarX=.362,sugarZ=1.133
// Thrown section in mm. Keep an unbroken cylinder inside the shoulder
// for the narrow meniscus. The edge vertices coincide, including in LOD.
const shoulder=[
   [33,125],[50,147],[81,180],[117,203],[151,214],[186,217],
   [229,213],[268,201],[303,182],[329,161],[353,136],
   [374,120],[391,114],[405,113]
]
function profile(small){
   const knots=shoulder,n=small?2:3,N=knots.length
   const slope=knots.slice(1).map(([y,r],i)=>(r-knots[i][1])/(y-knots[i][0]))
   const m=knots.map((_,i)=>!i?slope[0]:i===N-1?0:slope[i]*slope[i-1]<=0?0:2*slope[i]*slope[i-1]/(slope[i]+slope[i-1]))
   const rows=[knots[0]]
   for(let i=1;i<knots.length;i++){
      const [y0,x0]=knots[i-1],[y1,x1]=knots[i]
      for(let k=1;k<=n;k++){
         const t=k/n,r=lerp(x0,x1,t*t*(3-2*t))+(y1-y0)*t*(1-t)*(m[i-1]*(1-t)-m[i]*t)
         rows.push([lerp(y0,y1,t),r])
      }
   }
   const clay=0x976041,blue=0x153c56,iron=0x334950,deep=0x285968,bronze=0xc17f33,cream=0xffeac6
   const base=[
      [6,0,0x834d31],[6,79,0x986442],[5,84,clay],[1,89,clay],[0,91,clay],[0,108,clay],
      [1,112,clay],[3,115,clay],[6,116,deep],[9,116,0x748682],[11,115,0xcfaa69],
      [14,114,iron],[17,114,blue],[18,117,0x36677a],[23,122,0x829a9a],[27,123,0xadb3a7],[29,122,blue]
   ]
   const bell=rows.map(([y,r])=>{
      let c=col(0x386872).lerp(col(0xd4e7d8),smooth(y,27,114))
      c.lerp(col(0xfff5de),.846*smooth(y,106,239))
      c.lerp(col(0x5b9391),smooth(y,351,383))
      c.lerp(col(0x174853),smooth(y,377,405))
      return [y,r,c,1]
   })
   const rim=[
      [406,114,blue],[407,117,bronze],[410,118,cream],[411,118,bronze],[412,116,blue],
      [414,114,deep],[421,114,0x8db6a3],[428,115,0xfdf0c2],[433,118,0xe6e4c5],
      [440,124,0x77988c],[445,126,0x416d72],[448,126,blue],[451,125,bronze],
      [454,123,0xf4cd7d],[457,120,cream],[459,115,0xfff5d6],[459,109,0xeed9ad],
      [458,104,bronze],[456,101,0x6c5736],[452,98,0xdec590],[446,96,0x718d83],
      [433,96,0x42513e],[421,96,0x5b5630],[405,96,0x29332a]
   ]
   const inner=rows.filter(([h],i)=>h>=63&&h<405&&i%2===0).reverse().map(([h,r])=>[h,r-16.4,0x3d544f])
   return [...base,...bell,...rim,...inner,[59,123,deep],[42,102,iron],[36,88,0x182d2b],[34,62,0x232d26],[34,0,0x232d26]]
}
function cutAxis(g,n,poles){
   // Replace coincident-vertex cap quads by true triangle fans.
   const src=g.index.array,idx=new src.constructor(src.length-poles*n*3)
   let j=0
   for(let i=0;i<src.length;i+=3){
      if(i<n*6&&i%6===0)continue
      if(poles===2&&i>=src.length-n*6&&i%6===3)continue
      idx[j++]=src[i];idx[j++]=src[i+1];idx[j++]=src[i+2]
   }
   g.setIndex(new T.BufferAttribute(idx,1))
}
function join(g,n,poles){
   weld(g,n)
   const N=g.attributes.normal
   for(let i=0;i<=n;i++){
      N.setXYZ(i,0,poles===2?-1:1,0)
      if(poles===2)N.setXYZ(N.count-1-i,0,1,0)
   }
}
export function cassiaClay(small=false){
   const rows=profile(small),n=small?48:80
   const vessel=surface(n,rows.length-1,(u,v,i,j)=>{
      const [h,r,c,outer]=rows[j],a=tau*((i%n)/n-.5)
      const body=outer?smooth(h,33,85)*(1-smooth(h,316,352)):0
      const flutes=outer?smooth(h,322,356)*(1-smooth(h,384,405)):0
      const t=cos(a*16+.29*sin(h*.074))
      const flute=(.189+.811*pow(max(0,t),2.06))*flutes
      const foot=outer?smooth(h,33,53)*(1-smooth(h,65,87)):0
      const d=r+.71*body*sin(3*a+h*.017)+2.86*flute+1.01*foot*cos(a*24)
      const shade=.991+body*(.017*sin(a*3.741+h*.126)*sin(a+PI)+.015*cos(7*a+h*.031))+.074*flute-.108*flutes*(1-flute)
      const color=tint(c,shade)
      color.lerp(col(0x4c8790),.056*body*pow(.5+.5*sin(h*.264+.231*cos(5*a)),3))
      if(flutes>0)color.lerp(col(0x284762),.516*flutes*(1-flute))
      return [sin(a)*d*.001,h*.001,cos(a)*d*.001,u,outer?clamp((h-49)/303):(j<17?0:1),color]
   })
   cutAxis(vessel,n,2);join(vessel,n,2)
   return {vessel,n,rows}
}
// Meniscus follows the actual facets of the inner wall. The top moves
// by a few millimetres when the table is struck. Waves travel from the
// bowl side, then reflect against the far wall and damp out.
const tauEnd=1.293
export function syrupHeight(x,z,elapsed){
   const d2=x*x+z*z,fringe=d2/(honeyR*honeyR)
   let h=level+.00321*pow(min(fringe,1),14)
   if(!(elapsed>=0&&elapsed<tauEnd))return h
   const t=elapsed
   const p=t-1.367*hypot(x+.091,z-.008)
   const u=t-.248-1.157*hypot(x-.089,z+.007)
   const j=p>0?.00486*sin(p*39.1)*exp(-3.673*p)*smooth(p,0,.032):0
   const w=u>0?.00245*sin(36.88*u)*exp(-4.854*u)*smooth(u,0,.036):0
   const tilt=-x*.038*sin(23.775*t)*exp(-4.927*t)
   return h+(j+w+tilt)*(1-smooth(t,.892,tauEnd))*(1-smooth(fringe,.806,1))
}
export function syrupDisc(small=false){
   const n=small?48:80,m=small?10:17,mat=col(0xa94b0e),glint=col(0xf5991a)
   const g=surface(n,m,(u,v,i,k)=>{
      const a=tau*((i%n)/n-.5),r=honeyR*(1-pow(1-v,1.25)),x=r*sin(a),z=r*cos(a)
      let shade=0
      for(let [u,w,scale] of rafts){
         const k=((x-u-.0015)**2+(z-w-.0025)**2)/(scale*scale)
         shade=max(shade,exp(-1.081*k))
      }
      const c=mat.clone().lerp(glint,.351+.282*sin(x*43+z*26)+.208*cos(x*21-z*38))
      c.lerp(col(0x492306),.691*smooth(r,.066,.095)).multiplyScalar(.859-.538*shade)
      return [x,syrupHeight(x,z,-1),z,shade,r/honeyR,c]
   },true)
   cutAxis(g,n,1)
   function levels(time){
      const p=g.attributes.position
      for(let j=0;j<p.count;j++)p.setY(j,syrupHeight(p.getX(j),p.getZ(j),time))
      p.needsUpdate=true
      gridNormals(g,true);weld(g,n)
      const N=g.attributes.normal,P=vec(),V=vec()
      for(let i=0;i<n;i++)P.add(V.fromBufferAttribute(N,n+1+i))
      P.normalize()
      for(let i=0;i<=n;i++)N.setXYZ(i,P.x,P.y,P.z)
   }
   g.attributes.position.setUsage(T.DynamicDrawUsage)
   levels(-1)
   return {g,n,m,levels}
}
const rafts=[
  [-.047,.022,.015,.467],[-.023,.047,.0126,1.783],[.038,-.028,.014,2.42],[.014,-.007,.0114,1.874],
  [.055,-.051,.0093,.612],[-.033,-.047,.0097,1.13],[.019,.041,.0087,.559]
]
export function floatingCassia(small=false){
   const b=new Batch(),spans=[]
   for(let [x,z,r,a] of rafts){
      const j=b.n
      guiFlower(b,x,level-.00143,z,r,a,-half,.013*sin(a),true)
      spans.push([j,b.n,x,z])
   }
   for(let [x,z,a] of [[-.011,-.051,1.4],[-.038,.066,.71],[-.058,-.017,2.1],[.047,.041,1.12],[.014,-.049,.637],[.003,.032,2.6],[.033,.019,.617],[-.01,-.072,2.9],[.057,.007,.43]]){
      const j=b.n
      b.add(surface(4,4,(u,v)=>{
         const d=(u*2-1)*.00413*pow(.011+sin(v*PI),.712),f=(v-.5)*.0128
         const h=level+.00031+.00154*cos(PI*v)+d*d*105
         return [x+d*cos(a)+f*sin(a),h,z+f*cos(a)-d*sin(a),u,v,tint(0xffc865,.72+.38*v)]
      },true),WHITE)
      spans.push([j,b.n,x,z])
   }
   const g=b.geo(),p=g.attributes.position,N=g.attributes.normal
   const pigment=g.attributes.color
   for(let i=0;i<pigment.count;i++){
      const t=smooth(p.getY(i),level-.001,level+.0051)
      pigment.setXYZ(i,1.174*pigment.getX(i),1.32*pigment.getY(i)+.216*t,pigment.getZ(i)*1.05+.122*t)
   }
   const coord=p.array.slice(),norm=N.array.slice()
   for(let a of [p,N])a.setUsage(T.DynamicDrawUsage)
   const q=new T.Quaternion(),up=vec(0,1,0),v=vec(),axis=vec()
   function drift(t){
      for(let [i,n,x,z] of spans){
         const rise=syrupHeight(x,z,t)
         const hx=syrupHeight(x-.004,z,t)-syrupHeight(x+.004,z,t)
         const hz=syrupHeight(x,z-.004,t)-syrupHeight(x,z+.004,t)
         q.setFromUnitVectors(up,axis.set(hx,.008,hz).normalize())
         for(let j=i;j<n;j++){
            v.set(coord[3*j]-x,coord[3*j+1]-level,coord[3*j+2]-z).applyQuaternion(q)
            p.setXYZ(j,x+v.x,rise+v.y,z+v.z)
            v.fromArray(norm,3*j).applyQuaternion(q)
            N.setXYZ(j,v.x,v.y,v.z)
         }
      }
      p.needsUpdate=N.needsUpdate=true
   }
   drift(-1)
   return {g,spans,drift}
}
function syrupGlaze(w){
   const m=lit(WHITE,{vertexColors:true,shininess:93,specular:0x735534})
   m.customProgramCacheKey=()=> 'Cassia infusion'
   m.onBeforeCompile=s=>{
      s.uniforms.laceSugar={value:w.maps.lace}
      s.vertexShader='varying vec2 potXZ; varying float shadeCassia;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npotXZ=position.xz;shadeCassia=uv.x;')
      s.fragmentShader='uniform sampler2D laceSugar; varying vec2 potXZ; varying float shadeCassia;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       {
          vec3 V=normalize(vViewPosition);
          vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
          float edge=length(potXZ);
          vec3 grain=texture2D(laceSugar,potXZ*3.7).rgb-.5;
          float crown=smoothstep(.061,.096,edge);
          float light=pow(max(.0,dot(R,normalize(vec3(.735,.691,-.317)))),58.);
          float ember=pow(max(.0,dot(R,normalize(vec3(-.491,.717,.44)))),91.);
          float sky=pow(1.-clamp(dot(V,normal),0.,1.),3.);
          float windowLight=1.-smoothstep(.01,.21,abs(R.x+.044*R.z+.178));
          float streak=.69*windowLight*smoothstep(.064,.664,R.y)*(1.-smoothstep(.62,.73,R.y));
          float halo=pow(1.-smoothstep(.00015,.0014,abs(edge-.09448)),1.16);
          float foam=smoothstep(.208,.26,grain.r+.214*grain.g);
          vec3 amb=vec3(.276,.081,.003)*(1.-.93*crown)*(.668+.414*grain.r+.194*grain.g);
          outgoingLight=outgoingLight*vec3(.872,.741,.238)*(1.-.429*crown)+amb+vec3(.36,.16,.032)*foam;
          outgoingLight+=vec3(1.,.834,.52)*(.921*light+.841*ember+.62*streak);
          outgoingLight+=vec3(.43,.618,.755)*(.037+.707*sky)*(.763+.272*R.x);
          outgoingLight*=1.-.659*shadeCassia;
          outgoingLight+=vec3(.86,.576,.268)*halo*(.462+.31*sin(32.*R.x)+.223*R.z);
       }
       #include <opaque_fragment>
      `)
   }
   return m
}
export function sweetJar(p,w){
   const base=group(p,sugarX,H,sugarZ)
   base.name='桂花蜜 · 月下游'
   base.rotation.y=-.205
   const {vessel}=cassiaClay(w.compact),liquid=syrupDisc(w.compact),flowers=floatingCassia(w.compact)
   const glaze=kiln(w,false,true)
   glaze.map=w.maps.guihua
   // Two lantern reflections and the bright mullions of the open booth.
   // Evaluate after the mineral glaze and before the shared local lights.
   const firing=glaze.onBeforeCompile
   glaze.customProgramCacheKey=()=> '月下游 · white slip'
   glaze.onBeforeCompile=s=>{
      firing(s)
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        {
           vec3 R=normalize((vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz);
           vec2 t=vec2(R.z,R.y-.092);
           float frame=(1.-smoothstep(.17,.266,abs(t.x+.235)))*(1.-smoothstep(.116,.256,abs(t.y)));
           float panel=smoothstep(.2,.54,cos((t.x+.094)*42.))*frame;
           float lamp=pow(max(0.,dot(R,normalize(vec3(.38,.637,1.)))),68.);
           float near=1.-smoothstep(.73,2.81,length(vViewPosition));
           outgoingLight+=near*(vec3(.93,.542,.27)*.342*lamp+max(0.,R.x)*vec3(.074,.107,.152)*(.56*frame+.86*panel));
        }
        #include <opaque_fragment>
      `)
   }
   const body=new T.Mesh(vessel,glaze)
   const brew=new T.Mesh(liquid.g,syrupGlaze(w))
   const buds=new T.Mesh(flowers.g,lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:34,specular:0x493321}))
   body.name='青花 · 玉兔与游衡';brew.name='桂花蜜 · 涟漪';buds.name='糖桂花'
   base.add(body,brew,buds)
   let active=false
   function press(t){
      t-=.409
      // Leave it completely still between strikes. Offscreen cooking is
      // resumed from the kitchen clock on re-entry, never an extra timer.
      let decay=t>=0&&t<tauEnd
      if(!active&&!decay)return
      active=decay
      liquid.levels(t);flowers.drift(t)
   }
   return {base,body,brew,buds,press}
}
