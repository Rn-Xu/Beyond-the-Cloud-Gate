// 凌霄 · 一方剔犀嵌螺钿。Dimensions in metres. Keep the entire carving
// between the cut shaft and the fixed brass sill. All four sides are
// actual geometry. The changing highlight follows the travelling car.
import {T,PI,half,tau,abs,cos,sin,lerp,min,max,smooth,surface,col,tint,vec,rng,group,mesh,flat,Batch,WHITE} from './base'
const ink=0x182535,cinnabar=0x873c2c,bronze=0x7c482e,brass=0xb77743,glint=0xf4c877,ivory=0xffecc3
const SKY=0,JASPER=1,LEAF=2,LAMP=3,GLOW=4,FOAM=5,WING=6,MOON=7
const d=.879,stile=.805,breadth=.817
const shade=[
  [0x101629,0x294970,0xd68155,0x284975,0x3d8f90,0x9fcdb0,0x113445],
  [0x1a1427,0x483452,0xf6ac67,0x673448,0x955349,0xf1b775,0x44283c],
  [0x121729,0x32466b,0xa9d3cb,0x4c6692,0x6d9aab,0xc9e1da,0x1d354c],
  [0x111e2b,0x214855,0xdfb18b,0x335d65,0x6a8970,0xe3d391,0x183c3f]
]
const sq=n=>n*n
function field(b,n,m,fn,tag,rev=false){
  const g=surface(n,m,fn,rev)
  delete g.gridSize
  b.add(g,WHITE,tag)
}
// Swept strokes with a bevel, expressed as centre + normal. Tapering
// termini are rounded rather than degenerating to a duplicated point.
function vein(b,n,fn,z,w,c=glint,h=.00037,code=LEAF){
  const p=Array.from({length:n+1},(_,i)=>fn(i/n))
  field(b,n,b.compact?2:4,(u,v,i)=>{
     const [x,y,k=1]=p[i],a=p[max(0,i-1)],t=p[min(n,i+1)]
     const dx=t[0]-a[0],dy=t[1]-a[1],f=w*k*(v-.5)/max(.00001,Math.hypot(dx,dy))
     return [x-dy*f,y+dx*f,z+h*sin(PI*v),u,v,tint(c,.46+.51*sin(PI*v)+.23*v)]
  },code)
}
function sun(b,x,y,r,z,side){
   const n=b.compact?52:92,stages=[ [0,1,0x9c432e],[.002,.991,brass],[.005,.978,glint],[.005,.956,ivory],[.002,.949,bronze],[.002,.922,brass],[.005,.906,ivory],[.005,.897,brass],[.006,.887,glint],[.007,.814,glint],[.008,.63,ivory],[.009,.369,ivory],[.0095,.113,ivory] ]
   // Metres above the backplate. Use one polar centre for the fan.
   const p=[],rgb=[],uv=[],ix=[]
   for(let k=0;k<stages.length;k++){
      const [e,a,c]=stages[k]
      for(let i=0;i<n;i++){
         const A=i*tau/n,u=cos(A),v=sin(A),dx=r*a*u,dy=r*a*v
         const tone=k<7?col(c):col(side===2?0xebebb7:0xffe398).lerp(col(side===2?0x8fcbd1:0xea7248),.67*smooth(.5-.5*a*v,.27,1.))
         p.push(x+dx,y+dy,z+e*.102);uv.push(dx/r,dy/r)
         rgb.push(...tone.multiplyScalar(.948+.047*cos(A*5)).toArray())
         if(k){
            const j=n*k+i,h=n*k+(i+1)%n
            ix.push(j-n,h-n,j,j,h-n,h)
         }
      }
   }
   const v=p.length/3
   p.push(x,y,z+.001);uv.push(0,0);rgb.push(...col(side===2?0xd0e0be:0xffcf85).toArray())
   for(let i=0;i<n;i++)ix.push(v-n+i,v-n+(i+1)%n,v)
   const g=new T.BufferGeometry()
   for(let [key,a,k] of [['position',p,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(a,k))
   g.setIndex(ix);g.computeVertexNormals();b.add(g,WHITE,MOON)
   for(let i=0;i<2;i++){
      const radius=r+.019+i*.047
      vein(b,n,u=>[x+cos(tau*u)*radius,y+sin(tau*u)*radius],z,i?.0024:.0042,glint)
   }
}
function sky(b,H,side){
   const [midnight,dawn,flame]=shade[side]
   const R=rng(99333+side*179)
   field(b,6,17,(u,v)=>{
      const x=2*u-1
      const tone=col(midnight).lerp(col(dawn),1.-smooth(v,.31,.915))
      tone.lerp(col(flame),.65*(1.-smooth(v,.355,.594)))
      return [x*(d-.0004),v*H,-.87859,u,v,tone.multiplyScalar(1-.47*sq(x))]
   },SKY)
   for(let i=0;i<(b.compact?29:63);i++){
      const x=R(-.795,.795),y=R(.653,.968)*H,r=R(.0011,.0039)
      b.egg(i%4?0x889eaa:glint,x,y,-.87825,r,r,.00023,GLOW,4)
   }
   const offset=side===0?.11:side===2?-.07:.176*cos(1.769*side)
   const x=offset,y=H*(.528+side*.013),r=.34-.03*(side%2)
   sun(b,x,y,r,-.8781,side)
   for(let row of [0,1,2]){
      const n=b.compact?95:156,m=b.compact?4:7
      const beat=side*1.976+.23+row*3.719,z=-.8767+.00134*row
      const raw=Array.from({length:n+1},(_,k)=>{
         const u=k/n,t=2*u-1,hh=abs(t-offset*1.14)
         const peak=(s,a)=>Math.exp(-a*sq(t-s))
         const cusp=Math.pow(abs(sin(11.49*t+beat)+.317*cos(39.31*u-1.615*beat)),.37)
         const sum=.039*sin(17.17*t+beat)+.037*cos(32.43*t+.77*beat)+.021*sin(84.752*t+row)+.011*sin(183*t-beat)
         const high=.222*peak(-.614+.138*sin(beat),44)+.145*peak(.738+.081*cos(beat),135)+.096*peak(.469-.12*sin(beat),28)
         const hills=.104*cusp+sum+.19*Math.pow(hh,.86)+high
         const cuspLine=.39+.61*smooth(hh,.153,.611)
         return H*(.317-row*.053)+cuspLine*hills*(1-.219*row)-.106*peak(-.684,.895e2)*Number(!side)
      })
      const h=raw.map((x,i)=>x*.531+(raw[max(0,i-1)]+raw[min(n,i+1)])*.2345)
      const top=col(shade[side][row===0?5:row===1?4:3])
      const low=col(shade[side][row===0?3:6])
      const shape=(u,v,i)=>{
         const y=lerp(.124*H,h[i],v)
         const X=(2*u-1)*breadth
         const f=.383*cos(27*u+2.82*v+beat)+.22*sin(119*u-3.474*v)+.183*cos(56.2*u+v*3.417+beat)
         const crag=.57+.22*f+.059*sin(u*187+v*8)
         const taper=crag*smooth(v,.02,.98)
         const tint=low.clone().lerp(top,.192+.763*Math.pow(v,1.359))
         return [X,y,z+.00063*taper,u,v,tint.multiplyScalar(.818+.235*f+.163*v)]
      }
      field(b,n,m,shape,JASPER)
      field(b,n,3,(u,v,i,j)=>{
         const [x,y,q]=shape(u,1,i)
         return [x,y+[0,.0053,.0077,.0076][j],q-[0,0,.00029,.00075][j],u,v,
          tint([shade[side][5],glint,ivory,bronze][j],.71+.143*cos(41.13*u+beat))]
      },LEAF)
   }
   return x
}

// The body, tail lobes and flippers are independently profiled plates.
// The outer edges are finished in a different metal from the enamel face.
function rider(b,H,k){
   const mirror=k%2?-1:1,small=b.compact
   const x0=(k===0?-.053:.054*cos(k*3.147)),y0=H*.506
   function mark(x,y,z,u,v,C){return [x0+mirror*x,y0+y,z,u,v,C]}
   function back(u){return .018+.338*sq(u-.066)-.072*sin(PI*(u+.14))+.081*cos(u*PI*1.57)}
   function size(u){return .012+.139*Math.pow(max(0,sin(PI*Math.pow(u,.524))),.846)*(1.163-.614*u)}
   function blade(fn,w,z,c,rev=false){
      const n=small?17:31,m=small?4:8
      const pts=Array.from({length:n+1},(_,i)=>fn(i/n))
      field(b,n,m,(u,v,i)=>{
         const [x,y]=pts[i],f=pts[max(i-1,0)],g=pts[min(i+1,n)]
         const dx=g[0]-f[0],dy=g[1]-f[1]
         const rib=abs(v*2-1)
         const breadth=w*(.001+Math.pow(max(0,sin(PI*Math.pow(u,.779))),.598))*(.931+.285*u)
         const t=(rev?-1:1)*(v-.5)*breadth/Math.hypot(dx,dy)
         const shell=col(c).lerp(col(0x24496b),.378+.421*sin(u*PI))
         shell.lerp(col(ivory),.978*Math.pow(rib,5))
         return mark(x-dy*t,y+dx*t,z+.00063*(1-sq(rib)),u,v,shell)
      },WING,(mirror<0)!==rev)
   }
   const a0=.431,h0=back(.994)-.009
   // The flukes grow out of the caudal stock. The dorsal ridge is
   // part of the body surface, including the tiny hollow at its root.
   for(let dir of [-1,1]){
      const spine=t=>dir<0?[a0-.107*t+.078*t*t-.012*sin(t*PI),h0+.185*t]:
         [a0+.212*t,h0+.056*t+.036*sin(PI*t)]
      blade(spine,dir<0?.059:.071,dir<0?-.87309:-.87229,dir<0?0x8ce4c9:0x7ac6c4)
      for(let line of [-1,1])vein(b,26,u=>{
         const [x,y]=spine(.038+.941*u),w=line*sin(PI*u)*.0117
         return [x0+mirror*(x+(dir<0?w:0)),y0+y+(dir>0?w:0),.138+sin(PI*u)]
      },dir<0?-.87236:-.87159,.0024,glint,.00007)
   }
   blade(t=>[-.126+.104*t-.008*sin(PI*t),-.072-.185*t+.018*sin(PI*t)],.063,-.87243,0x76a7b0)
   const height=(u,v)=>{
      const w=size(u),y=back(u),p=(v-.5)*2
      const tooth=smooth(u,.448,.653)*(1-smooth(u,.654,.692))
      const h=y+p*w+.085*tooth*Math.pow(v,4.125)
      return [h,-.87164+.00127*(1-p*p)*Math.pow(max(0,sin(u*PI)),.347)]
   }
   const n=small?50:86,m=small?10:20
   const fx=u=>lerp(-.469,.446,u)
   const round=t=>.5-.5*cos(PI*t)
   field(b,n,m,(t,v)=>{
      const u=round(t)
      const [h,z]=height(u,v)
      const c=col(0xc7906f).lerp(col(0xf0ddac),smooth(v,.058,.24))
      c.lerp(col(0x183650),smooth(v,.239,.455))
      c.lerp(col(0x55809a),smooth(v,.512,.913))
      c.lerp(col(0x70cbb9),smooth(v,.831,.987))
      c.lerp(col(glint),.842*Math.pow(abs(v*2-1),11))
      return mark(fx(u),h,z,u,v,c)
   },WING,mirror<0)
   const line=(u,v)=>[x0+mirror*fx(u),y0+height(u,v)[0]]
   for(let a of [0,1])vein(b,n,t=>line(round(t),a),-.87154,.0046,glint,.00022)
   for(let j=0;j<5;j++){
      const p=.033+j*.029
      vein(b,small?12:23,t=>line(.008+.483*t,p+.021*sin(PI*t)),-.87059,.0025,0x955d49,.00024)
   }
   const stripe=(x,span,g,c,z,width)=>{
      vein(b,n,t=>[...line(x+t*span,g(t)),.013+Math.pow(max(0,sin(PI*t)),.6)],z,width,c,.000041,WING)
   }
   stripe(.011,.978,t=>.339+.069*sin(6*t-.135),ivory,-.87026,.0041)
   stripe(.108,.879,t=>.414+.084*sin(6*t+.279),0x97cdbe,-.87018,.0052)
   stripe(.04,.908,t=>.767+.064*sin(4*t+.16),0x96e2da,-.87013,.005)
   const [ex,ey]=line(.109,.489)
   for(let [r,z,c] of [[.016,-.87015,bronze],[.012,-.86984,ivory],[.0083,-.86953,ink]])b.egg(c,ex,ey,z,r,r,.00025,LEAF,small?8:14)
   b.egg(ivory,ex-.003*mirror,ey+.0035,-.86927,.003,.003,.00012,GLOW,7)
   for(let j=0;j<20;j++){
      const u=.177+.0295*j
      const [x,y]=line(u,.572+.148*cos(j*.543+.16))
      const r=.0016+.0028*sq(sin(1.743*j))
      b.egg(j%4?glint:ivory,x,y,-.87015,r,r,.00016,GLOW,small?4:7)
   }
   blade(t=>[-.157+.362*t+.014*sin(PI*t),.023-.237*t-.037*sin(PI*t)],.109,-.86989,0x8db8ae)
   vein(b,31,t=>[x0+mirror*(-.152+.337*t),y0+.017-.216*t-.052*sin(PI*t),.023+sin(PI*t)],-.86918,.0051,glint)
   if(!small)for(let j=0;j<2;j++)vein(b,34,t=>{
      const size=sin(t*PI*.758)
      return [x0+mirror*(-.42-.174*t-.028*j),y0+.063+t*(.061+j*.036)+.019*sin(6*t-.491*j),.238+.689*size]
   },-.86945,.0027,ivory)
}
function tide(b,H,side,x){
   const R=rng(7239+side*5471),n=b.compact?54:98,h=H*.292
   const high=col(shade[side][4]),low=col(shade[side][6])
   field(b,28,10,(u,v)=>{
      const X=(2*u-1)*breadth
      const c=low.clone().lerp(high,v*.517)
      c.lerp(col(glint),.59*Math.pow(max(0,1-abs(X-x)*1.336),9)*v*v)
      return [X,.033+(h-.033)*v,-.87319,u,v,c]
   },FOAM)
   for(let k=0;k<22;k++){
      const v=(k+.5)/22,y=h-.406*v,a=.079+.113*sin(PI*v),width=R(.263,.937)
      const x0=x+R(-.041,.041)
      vein(b,7,t=>[x0+width*a*(2*t-1),y+.00148*sin(9*t+k),.043+.959*sin(PI*t)],-.87284,.0054+.0044*(1-v),k%4?glint:ivory,.00014)
      for(let j of [-1,1]){
         const from=R(.196,.746),to=R(from+.03,min(.793,from+.396))
         vein(b,7,t=>[j*lerp(from,to,t),y-.004+.002*cos(7*t+j),.18+.812*sin(PI*t)],-.87284,.0049,k%3?shade[side][4]:shade[side][5],.00014)
      }
   }
   // Nested combed waves. Carry the junction between the crest and the
   // trough through the same indexed skin.
   for(let row of [0,1,2]){
      const z=-.87229+.00118*row
      const phase=side*.57+row*.361
      const shape=(u,v)=>{
          const x=(2*u-1)*breadth
          const q=sin(13.54*x+phase*13)+.53*cos(23.13*x-row*1.355)
          const p=.274+.15*abs(x)-.069*row+.072*q+.014*sin(41*x+phase)
          const color=low.clone().lerp(high,.326+.46*v+.124*q)
          color.multiplyScalar(.627+.274*sin((v+.114)*11.83)+.232*v)
          color.lerp(col(shade[side][5]),.851*Math.pow(v,5))
          return [x,.027+max(.065,p-.027)*v,z+.00052*v,u,v,color]
      }
      field(b,n,b.compact?5:9,shape,FOAM)
      vein(b,n,u=>shape(u,1).slice(0,2),z+.00054,.0061,glint,.000256)
   }
}

function heavens(b,H,side){
   // A different arc in each quarter, one star for each light.
   const signs=[
      [[-.627,.774],[-.301,.896],[.065,.809],[.314,.854],[.586,.703]],
      [[-.524,.771],[-.192,.735],[.074,.896],[.416,.861],[.537,.744]],
      [[-.653,.822],[-.334,.886],[.035,.748],[.239,.804],[.644,.866]],
      [[-.451,.741],[-.327,.866],[-.109,.742],[.248,.885],[.502,.757]]
   ][side]
   let last
   for(let k=0;k<5;k++){
      let [x,y]=signs[k];y*=H
      const r=k===2?.041:k===1?.027:.022
      if(last){
         const [a,t]=last
         vein(b,8,u=>[lerp(a,x,u),lerp(t,y,u)],-.8774,.0034,brass,.00007)
      }
      last=[x,y]
      for(let a of [0,PI/4]){
         const s=a?.794:1.375
         for(let l of [a,a+half])vein(b,10,t=>{
            const k=(2*t-1)
            return [x+k*cos(l)*s*r,y+k*sin(l)*s*r,.027+Math.pow(1-abs(k),1.92)]
         },-.8768+a*.0003+l*.00008,r*.519,glint,.00007)
      }
      vein(b,b.compact?20:27,u=>[x+r*.822*cos(u*tau),y+r*.822*sin(u*tau)],-.8762,.0036,glint,.00023)
      b.egg(glint,x,y,-.87546,.439*r,.439*r,.00073,LAMP,7)
   }
   const R=rng(14619+side)
   for(let j=0;j<4;j++){
      const s=j%2?-1:1
      const cx=(j<2?.631:.623)*s,y=(j<2?.618:.924)*H
      const r=j<2?.059:.039
      for(let k=0;k<2;k++){
         const K=R(.483,.621),phase=(k===0?0:1.536)*PI
         const scale=r*(1-k*.237)
         const span=.192+R(.03,.064)+.012*k
         const depth=-.87632+.00052*k
         vein(b,b.compact?29:44,t=>{
            const a=phase+t*2.021*tau,f=Math.pow(.031+.914*t,1.13)
            return [cx+s*scale*cos(a)*f,y+.764*scale*sin(a)*f,.268+.672*t]
         },depth,.0047,brass,.00016)
         vein(b,15,t=>[cx+s*(.021-t*span),y-.036*k-.014+.009*sin(PI*t*2.059+K),.092+.927*sin(PI*t)],depth+.000256,.0059,glint,.00016)
      }
   }
}
function border(b,H){
   // An integral walnut channel, brass return, blue-black shadow gap.
   const profile=[[.0,.00054,ink],[.0,.0058,cinnabar],[.008,.0088,brass],[.016,.0112,cinnabar],[.034,.0114,bronze],[.041,.0124,glint],[.048,.0126,ivory],[.053,.0125,brass],[.055,.0088,ink],[.068,.0088,ink],[.071,.0115,brass],[.075,.0113,glint],[.079,.0112,glint],[.081,.0068,ink],[.081,.0011,ink]]
   for(let i=0;i<4;i++){
      const axis=i%2===0,s=i<2?1:-1
      field(b,1,profile.length-1,(u,v,k,j)=>{
         const [T,Z,c]=profile[j],x=d-.0129-T,y=T+.029
         return axis?[s*x,y+(H-2*y)*u,-d+Z,u,v,c]:[(2*u-1)*x,s===1?y:H-y,-d+Z,u,v,c]
      },LEAF,s===-1)
   }
}
export function carvedSky(H,compact){
   const b=new Batch()
   b.compact=compact
   for(let k=0;k<4;k++)b.frame(0,0,0,half*k,()=>{
      const x=sky(b,H,k)
      tide(b,H,k,x)
      rider(b,H,k)
      heavens(b,H,k)
      border(b,H)
   })
   return b.geo()
}

function inlay(w,H,rise){
   const m=flat(WHITE,{vertexColors:true})
   m.name='剔犀 · 月涌潮生'
   m.customProgramCacheKey=()=>'carved-tide-1'
   m.onBeforeCompile=q=>{
      q.uniforms.levelY=rise
      q.uniforms.extent={value:H}
      q.uniforms.clay={value:w.maps.earth}
      q.uniforms.evening=w.dark
      q.vertexShader='attribute float atlas;varying vec2 inset;varying vec3 viewM,carvePos,metalN;varying float stone;\n'+q.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      inset=uv;viewM=-(modelViewMatrix*vec4(position,1.)).xyz;
      carvePos=position;stone=atlas;metalN=normalMatrix*normal;
      `)
      q.fragmentShader='varying vec2 inset;uniform float levelY,extent,evening;uniform sampler2D clay;varying float stone;varying vec3 viewM,carvePos,metalN;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 P=abs(carvePos.x)>abs(carvePos.z)?vec2(carvePos.z,carvePos.y):carvePos.xy;
         vec3 N=normalize(metalN),V=normalize(viewM);
         vec3 g=texture2D(clay,fract(P*.683+vec2(.27,.117))*.467+.517).rgb;
         vec3 fine=texture2D(clay,fract(P*2.356+.671)*.467+.517).rgb;
         float grain=clamp((g.g+.619*fine.r)*.96,.117,1.176);
         float sweep=levelY+1.536;
         float delta=P.y-sweep;
         float loom=1.-smoothstep(.068,1.233,abs(delta));
         float rim=smoothstep(.717,.851,abs(P.x))+.52*(1.-smoothstep(.049,.137,min(P.y,extent-P.y)));
         vec3 R=reflect(-V,N);
         vec3 r=(vec4(R,0.)*viewMatrix).xyz;
         float cosNV=clamp(dot(N,V),0.,1.);
         float glint=pow(max(0.,1.-abs(.374-r.y)),9.);
         vec3 light=vec3(1.,.693,.341)*(.276+.514*loom)+vec3(.296,.557,.721)*(.326+.11*evening);
         float oil=1.-smoothstep(.1,.4,abs(stone-2.));
         float weight=stone<.5?.18:oil>.5?.481:.382;
         vec3 lin=outgoingLight*((.851+.318*light)+.138*loom)*(1.-weight+weight*(grain*.63+.47));
         if(stone>.5){
            float soft=pow(max(0.,1.-cosNV),2.0);
            lin+=mix(vec3(.077,.164,.192),vec3(.617,.339,.087),oil)*(.331+.416*loom)*(.421+grain)*(glint*.373+soft*.44);
            if(stone<1.5){
               // Raking strokes follow the local coordinate from valley to
               // peak. Their spacing is independent of the eye position.
               float v=inset.y;
               float warp=P.x+.026*cos(15.*P.x+v*4.)+.011*cos(41.*P.x-3.*v)+.017*v;
               float cut=pow(clamp(.514+.483*sin(warp*286.+fine.r*8.),0.,1.),5.);
               float band=sin(P.x*64.+6.217*v+4.31*g.r);
               lin*=clamp(.823+.159*band+.331*grain-.362*cut,.416,1.25);
               lin+=vec3(.233,.16,.043)*cut*.318*smoothstep(.573,1.,v);
            }
            if(stone>2.5&&stone<4.5){
               float alive=smoothstep(-.281,.024,sweep-P.y);
               float signet=1.-smoothstep(.016,.28,abs(delta));
               lin*=.724+.368*alive+signet*1.413;
            }
            if(stone>4.5&&stone<5.5){
               float groove=.5+.5*cos(188.*P.y+4.17*sin(37.*P.x+8.*P.y));
               lin*=.816+.246*groove;
            }
            if(stone>5.5&&stone<6.5)lin+=vec3(.043,.082,.093)*(.329+.621*glint)*loom;
            if(stone>6.5)lin*=.881+.107*loom;
         }
         lin*=.767+.087*loom+.068*grain;
         outgoingLight=lin*(1.-.511*min(1.,rim));
         #include <opaque_fragment>`)
   }
   return m
}
export function seaWell(s,X,Z,h,H){
   const {p,w}=s,rise={value:-6}
   const art=mesh(p,carvedSky(H,w.compact),inlay(w,H,rise),X,h-H,Z)
   art.name='游衡穿月 · 四面海天图'
   const world=vec()
   const centre=art.getWorldPosition(world)
   art.geometry.computeBoundingBox()
   const bounds=art.geometry.boundingBox.clone().applyMatrix4(art.matrixWorld).expandByScalar(.021)
   ;(w.stageCells??=[]).push({o:art,bounds,reflect:false})
   let lift
   w.actors.push(({pos})=>{
      lift??=w.lifts?.find(a=>a.key==='hallW')
      if(lift)rise.value=lift.root.position.y-(h-H)
      art.visible=pos.distanceToSquared(centre)<56*56
   })
   w.tideWell={art,rise,h,H}
}
