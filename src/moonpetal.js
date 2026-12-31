// 月见草 · two concentric whorls of tepals, a nectary, a comb of
// filaments and three styles. Bud and half-open shapes store their own
// normals. Curl is integrated along the midrib to avoid shrinking petals.
import {T,PI,tau,abs,cos,sin,max,min,clamp,lerp,smooth,vec,col,tint,lit,surface,Batch,WHITE} from './base'
import {ramp,sweep,X} from './carving'
import {turn} from './craft'

const palettes=[
  [0x8b4138,0xf4946c,0xffdcc4,0xf3c3dd,0xb192ce,0x8065b1],
  [0xcf542d,0xf8ab58,0xffddab,0xfff1db,0xffedf1,0xf1b9d6],
  [0x496638,0x648446,0x74996d,0x828c84,0x7c7596,0xd5afce],
  [0x91502a,0xffcb4e,0xffea8b,0xffe8ca,0xfff0df,0xffe4ae]
].map(ramp)
function petal(b,a,layer,k,fold,small){
 const m=small?4:12,n=small?6:layer===3?9:15,outer=layer===0,sepal=layer===2,lip=layer===3
 const noise=sin(a*13.2+k*2.6),phase=fold*fold
 const height=[.204,.162,.113,.076][layer]*(1+noise*.041),wide=[.061,.052,.014,.017][layer]
 const rad=[.016,.012,.014,.01][layer],base=[.012,.021,-.003,.028][layer]
 const drift=(.013+.005*sin(3*a))*(1-.661*fold)
 const tilt=t=>lerp(
   [.661+1.389*t+.308*sin(3.17*t),.344+1.18*t+.276*sin(PI*t),.676+1.465*t,.289+.921*t+.431*sin(PI*t)][layer]+.069*noise,
   [.742-1.4*t,.621-1.054*t,.755-.654*t,.288-.299*t][layer],fold)
 let x=rad,y=base
 const paint=palettes[layer]
 const g=surface(m,n,(u,v,i,j)=>{
   if(i===0&&j>0){
      const p=tilt(v-.5/n)
      x+=height*sin(p)/n;y+=height*cos(p)/n
   }
   const q=u*2-1,l=abs(q),edge=l**5,t=tilt(v)
   const wave=sin(PI*v),fan=wave**(sepal?.732:lip?.91:outer?.798:.591)*(.723+.572*v),ridge=(1-l)**5
   const breadth=lerp(wide*fan,min(.482*x,wide*fan),phase)
   const width=(.0022*(1-v)+.00052+breadth)*(1+.068*sin(13.37*v+a+k)*edge)
   const twist=(.022*noise+.254*sin(a*3.1+k)*v)*wave*(.96-.636*fold)
   const tip=sin(14*v+q*3.2+a)*edge*(1-phase)
   const roll=width*(.327*l*l+.053*ridge+.058*tip+.03*cos(q*PI*4)+q*twist)-.004*wave
   const r=x-roll*cos(t),U=width*q+drift*wave*noise
   const shine=(lip?1.17:1.036)+.188*ridge+.092*cos(q*PI*4.84+v*.451)*wave+.058*tip+.233*edge
   const c=paint(v+edge*.034+.047*noise-.118*ridge*wave,shine)
   if(!sepal){
      const line=(.72+.28*cos(18*v+a))*(1-smooth(l,.002,.139))*wave
      c.lerp(col(lip?0xffae49:outer?0xbd568d:0xf4958e),.318*line)
      if(l>.932)c.lerp(col(outer?0xe3d4f2:0xfff3d6),.604)
   }
   return [r*sin(a)+U*cos(a),y+roll*sin(t),r*cos(a)-U*sin(a),u,v,c]
 },true)
 b.add(g,WHITE)
}
function filament(b,a,k,fold,small){
 const inside=k%2===1,R=lerp(inside?.033:.051,inside?.013:.023,fold)
 const Y=(inside?.112:.097)+.009*sin(9*a)+.012*fold
 const axis=(r,h,f=0)=>[r*sin(a)+f*cos(a),h,r*cos(a)-f*sin(a)]
 const pt=axis(R,Y,.008*(1-fold))
 const p=[axis(.003,.03),axis(.011,.064,.002),axis(R*.735,Y*.979,.011*(1-fold)),pt]
 sweep(b,p,[.0031,.00189,.00148],[0xc4743b,0xf7bd53,0xffe099],1,small?4:5,small?4:7,X)
 b.egg(inside?0xf4a02e:0xe68826,...pt,.009,.0051,.0044,0,small?5:8,.418,a,.362)
 if(!small)b.egg(0xffec97,pt[0],pt[1]+.0027,pt[2],.008,.003,.0048,0,6,.48,a,.29)
}
export function attitude(spec){
 const [x,y,z,k,pitch,roll]=spec
 return new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,0,roll,'ZXY')).scale(vec(k,k,k)).setPosition(x,y,z)
}
export function corolla(list,fold,small,ranges=null){
 const b=new Batch()
 list.forEach((spec,h)=>{
    ranges?.push(b.faces)
    const bud=h>=3,a=spec[6],v=bud?1:fold
    b.matrix=attitude(spec)
    turn(b,0,0,0,[[-.023,.007,0x335639],[-.002,.019,0x506c32],[.011,.025,0x80a547],[.019,.02,0xdbc059],[.032,.013,0xe09335],[.034,0,0xffdd93]],small?7:12)
    for(let i=0;i<5;i++){
       const A=a+tau*i/5
       petal(b,A,0,h,v,small)
       if(!bud)petal(b,A+PI/5,1,h,v,small)
       if(!small)petal(b,A-.094,2,h,v,small)
       if(!small&&!bud)petal(b,A+PI*.05,3,h,v,small)
    }
    if(bud)return
    for(let i=0;i<(small?6:10);i++)filament(b,a+tau*i/(small?6:10),i,v,small)
    turn(b,0,.028,0,[[0,.011,0xa65b2a],[.034,.006,0xf8c764],[.075,.003,0xffeead],[.09,.007,0xd48d2c],[.094,0,0xffdc77]],small?6:9)
    for(let i=0;i<3;i++)b.egg(0xffefb6,.003*sin(i*tau/3),.12,.003*cos(i*tau/3),.007,.005,.0062,0,6)
 })
 ranges?.push(b.faces)
 const g=b.geo()
 b.release()
 return g
}
export function flowerMesh(list,small){
 const g=corolla(list,0,small),mid=corolla(list,.531,small),bud=corolla(list,1,small)
 for(let id of ['position','normal'])g.morphAttributes[id]=[mid.attributes[id],bud.attributes[id]]
 g.computeBoundingSphere()
 return g
}
export function moonGlaze(){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:17,specular:0x140f14})
 m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      // Soft back-scatter along the folded edges, with a little
      // retained colour in the throat when the moon is up.
      float rim=1.0-abs(dot(normalize(vViewPosition),normal));
      outgoingLight+=diffuseColor.rgb*vec3(.177,.135,.199)*(.616+rim*rim);
      #include <opaque_fragment>`)
 }
 return m
}
