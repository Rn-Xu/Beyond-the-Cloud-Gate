import {T,PI,sin,cos,hypot,min,max,clamp,floor,ceil,smooth,col} from './base'
// One mipmapped mask per active blade, replaced in place when it is reforged.
// R is raised wire, G is the broad chased recess, B retains stroke order.
export function wireImage(mark){
 const L=256,A=new Uint8Array(L*L*4)
 const P=mark.map(([x,y])=>[22.5+.827*x,22.5+.827*y])
 for(let i=1;i<P.length;i++){
    const [u,v]=P[i-1],[x,y]=P[i],dx=x-u,dy=y-v,k=dx*dx+dy*dy
    if(!k)continue
    const j0=floor(min(v,y)-15),j1=ceil(max(v,y)+15),i0=floor(min(u,x)-15),i1=ceil(max(u,x)+15)
    for(let b=j0;b<=j1;b++)for(let a=i0;a<=i1;a++){
       const t=clamp(((a-u)*dx+(b-v)*dy)/k)
       const h=(i-1+t)/(P.length-1)
       const width=3.81+2.89*sin(PI*h)+.523*sin(23.8*h)
       const d=hypot(u+t*dx-a,v+t*dy-b)
       if(d>width+6)continue
       const offset=(b*L+a)*4
       const r=255*(1-smooth(d,width-.88,width+.84))
       const g=255*(1-smooth(d,width+2.69,width+5.29))
       if(r>=A[offset]){
          A[offset]=Math.round(r)
          A[offset+2]=Math.round(255*h)
       }
       A[offset+1]=max(A[offset+1],Math.round(g))
       A[offset+3]=255
    }
 }
 return {data:A,width:L,height:L}
}
export function fitBrand(rig,alloy,mark){
 if(!rig?.steel)return
 const u=rig.steel.material.uniforms
 if(u.sunsteel.value===(mark?alloy+1:0)&&rig.mark===mark)return
 const enabled=mark&&alloy>=0&&alloy<=2
 const v=enabled?alloy+1:0
 rig.mark=mark;u.sunsteel.value=v
 if(rig.oldTrim)for(let p of rig.oldTrim)p.visible=!enabled
 if(rig.frame)rig.frame.visible=!!enabled
 u.fired.value.set([0x20baba,0xf1440d,0x02b4ad,0x8430d3][v])
 const color=[0x83fff8,0xff8f21,0x4bfff0,0xcf82ff][v]
 rig.lights?.[0]?.material.color.set(color)
 rig.center?.material.color.set(color)
 const stamp=u.signature
 if(!enabled){stamp.value?.dispose();stamp.value=null;return}
 const pixels=wireImage(mark)
 if(!stamp.value){
    const texture=new T.DataTexture(pixels.data,pixels.width,pixels.height)
    texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
    texture.generateMipmaps=true;texture.anisotropy=4
    texture.name='本命纹'
    stamp.value=texture
 }else stamp.value.image=pixels
 stamp.value.needsUpdate=true
}
// X is signed blade width and Z measures length from guard to point. The
// longer figures compensate for the player's shallow angle above the blade.
export const surfaceBrand=`
   if(sunsteel>.5){
      vec3 hot=sqrt(fired+vec3(.009));
      vec3 base=vec3(.017,.019,.024)+fired*(.111+.059*R.y+.034*wave*polish);
      float metal=smoothstep(.178,.711,x);
      vec3 shade=base+.212*hot*metal+env*(.063+.141*(1.-d))+.086*hot*streak;
      vec2 p=vec2(.5+.815*v.x,.5-(z-.514)*7.783);
      float key=abs(p.y-.5);
      float shape=abs(v.x)*1.146+pow(key*1.473,2.);
      float drop=1.-smoothstep(.856,.934,shape);
      float border=(1.-smoothstep(.031,.097,abs(shape-.892)))*smoothstep(.562,.68,key);
      float plate=step(.105,z)*(1.-smoothstep(.786,.877,z));
      float inset=1.-smoothstep(.054,.074,x);
      vec2 sampleUV=p;
      vec3 mark=texture2D(signature,clamp(sampleUV,vec2(0.),vec2(1.))).rgb;
      vec3 arc=mix(mix(hot,fired,.72),vec3(1.31,1.056,.781),.147+.613*pulse);
      float highlight=pow(max(0.,cos(6.2831853*mark.b-2.183*clock)),9.);
      vec3 field=shade+vec3(.411,.372,.221)*spark;
      field=mix(field,gold,.731*gilt);
      field=mix(field,arc,.742*inset);
      vec3 black=vec3(.021,.014,.012)+.031*fired;
      vec3 metalWire=mix(vec3(.687,.314,.067),vec3(1.414,1.371,.621),.42+.439*highlight);
      if(x<.759)c=mix(c,field,.948);
      c=mix(c,vec3(.017,.026,.048)+fired*(.096+.091*R.y)+env*.061,drop);
      c=mix(c,gold,border);
      if(x<.733&&key<.562){
         c=mix(c,black,mark.g*.936);
         c=mix(c,metalWire+.273*highlight*hot,mark.r);
      }
      c+=hot*(.068+.162*pulse)*smoothstep(.93,.991,x);
      c=mix(c,arc,.674*inset*(1.-plate));
      c+=fired*(.039+.176*streak);
   }
   c=mix(c,vec3(2.923,.407,.041)+vec3(.291,.569,.083)*x,hotBlank);
`
