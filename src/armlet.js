import {T,PI,tau,sin,cos,abs,smooth,col,tint,lit,Batch,surface,WHITE} from './base'
import {turn,weld,leafRelief} from './craft'

const gold=0xe0a250,light=0xffdf91,copper=0x9a602f,shade=0x633a23
// All pattern coordinates are in millimetres of arc length and axial
// height. Convert to radians only after computing the relief's width.
export function bracer(root,main){
 const b=new Batch(),base=main?0x113340:0x581d2a,lining=main?0x1a6864:0x932d31
 const stone=main?0x138890:0xe14a20,heart=main?0x7cf8dd:0xffc158
 const ring=[
  [-65,37,base],[-66,45,shade],[-65,47,gold],[-63.7,47.6,light],
  [-62,47.6,gold],[-61,46,copper],[-59,45.6,base],[-56,45.6,lining],[-55,45.4,base],
  [-53,45.5,shade],[-52,45.7,gold],[-51,45.6,light],[-49.9,44,copper],
  [-48,43.7,base],[-41,42,base],[-39,41.8,shade],[-38,42.5,gold],
  [-36,43.1,light],[-34.2,42.4,copper],[-33,41,shade],[-32,40.4,base],
  [-30,40,lining],[-16,38.6,base],[-12,38.2,lining],[-11,38.2,shade],
  [-9.5,39.3,copper],[-8.4,40.3,gold],[-7.2,40.3,light],[-5,39.6,copper],
  [-4,38,shade],[-2,37.9,lining],[1,37,base],[3,36.9,shade],[4,37,gold],
  [5.1,36.1,light],[6,35,copper],[6.6,31,base],[6.6,4,base]]
 turn(b,0,0,0,ring.map(([y,r,c])=>[y*.001,r*.001,c]),56)
 function point(angle,shift=0){
    return (x,y,h=0)=>{
       const a=angle+x/39.2
       let k=2
       while(k+1<ring.length&&y>ring[k][0])k++
       const [v0,r0]=ring[k-1],[v1,r1]=ring[k]
       const radius=r0+(r1-r0)*(y-v0)/(v1-v0)
       const r=(radius+h+shift)*.001
       return [r*sin(a),y*.001,r*cos(a)]
    }
 }
 // A continuous seed-pearl border and mirrored ruyi scrolls. Both edges
 // tuck into the lacquer, with the vein raised less than a millimetre.
 for(let k=0;k<12;k++){
   const at=point(k*tau/12,-.24)
   if(k%6){
      for(const d of [-1,1]){
         leafRelief(b,at,[d*.35,-28.7],[d*8.94,-14.5],1.83,[copper,gold,light],d*1.73,9,.94)
         const scroll=[[1,-20.6],[2.2,-17.2],[5,-15.6],[5.8,-17.6],[4.23,-17.8]]
         b.tube(gold,scroll.map(([x,y])=>at(d*x,y,.47)),.00044,10,5,.00028)
      }
      b.egg(gold,...at(0,-26,0),.0029,.004,.0029,0,9)
      b.egg(stone,...at(0,-26,1.55),.00191,.00266,.00191,0,9)
   }
   for(const d of [-1,1]){
      const a=(k+.243*d)*tau/12
      const q=point(a,-.194)
      leafRelief(b,q,[-4.52,-47.4],[4.41,-41.4],.654,[copper,gold,light],.693,6,.78)
      leafRelief(b,q,[-4.52,-41.4],[4.41,-47.4],.611,[copper,gold,light],-.647,6,.75)
   }
 }
 for(const f of [1,-1]){
    const at=point(f>0?0:PI)
    const rings=[[12,-.32,shade],[11.6,.76,gold],[10.9,1.31,light],[10.1,1.24,gold],
       [9.6,.44,shade],[8.9,.58,base],[8.4,1.36,lining],[7.7,2.06,gold],
       [7.2,2.13,light],[6.53,1.48,shade],[6.16,1.84,stone],[5.43,2.81,stone],
       [4.68,3.61,stone],[3.43,4.361,heart],[1.88,4.839,heart],[0,5.06,heart]]
    const n=40
    const g=surface(n,rings.length-1,(u,v,i,j)=>{
       const a=(i%n)*tau/n,[r,h,c]=rings[j]
       const fold=.5+.5*cos(8*a),petal=j<8?fold:0
       const radius=r*(1+.191*petal),height=-22+radius*1.037*cos(a)
       const glow=.806+.286*petal+.186*cos(a-.49)
       return [...at(radius*.867*sin(a),height,h+.626*petal*(j>0?1:0)),u,v,tint(c,glow)]
    },true)
    const top=(n+1)*(rings.length-1),idx=Array.from(g.index.array.slice(0,-6*n))
    for(let j=0;j<n;j++)idx.push(top-n-1+j,top,top-n+j)
    g.setIndex(idx);g.computeVertexNormals()
    b.add(weld(g,n),WHITE)
 }
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:48,specular:0x794934})
 m.customProgramCacheKey=()=> 'enamel-cuff'
 m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=normalize(vViewPosition);
       float rim=pow(1.-clamp(abs(dot(normal,v)),0.,1.),3.1);
       vec3 reflectWorld=(vec4(reflect(-v,normal),0.)*viewMatrix).xyz;
       float streak=exp(-14.*abs(reflectWorld.y-.217));
       float amber=smoothstep(.08,.39,diffuseColor.r-diffuseColor.g);
       vec3 metal=mix(vec3(.103,.354,.348),vec3(1.,.591,.167),amber);
       float sun=pow(max(0.,dot(reflectWorld,normalize(vec3(.43,.672,.712)))),43.);
       outgoingLight*=.846;
       outgoingLight+=diffuseColor.rgb*(.136+.131*reflectWorld.y);
       outgoingLight+=metal*(.191*rim+.174*streak+.514*sun);
       #include <opaque_fragment>`)
 }
 const o=b.draw(root,m)
 o.name=main?'碧霄护腕':'朱霞护腕'
 return o
}
