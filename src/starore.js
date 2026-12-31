// A vein consists of a split geode, growth bands, basalt plates, faceted
// outcrops and one removable crystal at the heart of the formation.
import {T,PI,tau,half,sin,cos,abs,hypot,min,max,sqrt,smooth,clamp,lerp,rng,vec,col,tint,surface,group,mesh,shader,Batch,glow,WHITE,STONE,MOSS,WOOD} from './base'
import {weld,pair,leafRelief,wire,gilt,bronze,teal,malachite,turn,flourish,jewel,lotusBoss} from './craft'
import {plaque} from './insignia'
import {penumbra} from './penumbra'
export const metals=[
 {zh:'朱鳞金',en:'Ember scale',blade:'照夜',name:'Sunfire',x:-6.096,z:4.122,yaw:1.957,sky:0xffcd83,light:0xff6c23,base:0xbf3114,ice:0xffde80},
 {zh:'沧海髓',en:'Tide jade',blade:'听潮',name:'Tidesong',x:-7.017,z:.197,yaw:1.431,sky:0x92fff1,light:0x12e3d8,base:0x027579,ice:0x72f9f4},
 {zh:'紫微晶',en:'Astral quartz',blade:'斗转',name:'Nightfall',x:-6.106,z:-3.937,yaw:.98,sky:0xefd5ff,light:0xb483ff,base:0x6630bd,ice:0xecacff}
]
const clay=0x573a45,basalt=0x373442,rock=0x605568,red=0xa84429
const stone=(m,r)=>col(rock).lerp(col(m.base),r)
function fracture(b,p0,p1,w,metal,seed,r=1){
 const rnd=rng(seed)
 const origin=vec(...p0),axis=vec(...p1).sub(origin),length=axis.length()
 axis.normalize()
 const V=vec(.12,.913,.374).cross(axis).normalize(),U=axis.clone().cross(V).normalize()
 const k=5+(seed%3),rot=rnd(-PI,PI)
 const shift=rnd(.11,.56),lean=rnd(-.161,.17),D=rnd(.826,1.213)
 const rows=[[0,.612,.094],[.217,1,.412],[.767,.956,.783],[.889,.614,1],[1,0,.96]]
 const vertices=Array.from({length:k},(_,j)=>{
   const a=rot+j*tau/k+rnd(-.061,.061),R=rnd(.872,1.136)
   return rows.map(([h,m,n],i)=>{
     const t=h+(i===3?.053:i===2?.071:0)*sin(2*a)
     const A=a+h*.166
     return origin.clone().addScaledVector(axis,length*t)
       .addScaledVector(V,w*(m*R*sin(A)+lean*t))
       .addScaledVector(U,w*(m*R*D*cos(A)+shift*t*t)).toArray()
   })
 })
 for(let i=0;i<k;i++){
   const s=rnd(.34,1.252)
   for(let j=0;j<rows.length-1;j++){
      const K=side=>vertices[(i+side)%k]
      const c=col(metal.base),face=col(metal.light),tip=col(metal.sky)
      const span=j===3?.6:1
      b.add(surface(1,1,(u,v)=>{
         const value=rows[j+v][2],light=c.clone().lerp(face,clamp(value*1.216-.221))
         if(j>=2)light.lerp(tip,(j===3?.491:.142)+.223*v)
         light.multiplyScalar((.43+.526*value)*s*r)
         return [...K(u)[j+v],u,v,light]
      },true),WHITE)
   }
 }
}
function vermilion(f,l){
 // A pair of repoussé wings. Contours overlap from tail to leading edge.
 for(let d of pair){
    const map=(x,y,h=0)=>[d*x,y,.901+.048*sin(y*4.31)+h]
    if(d>0){lotusBoss(f,0,.647,1.104,.179,0,9);jewel(f,0,.647,1.136,.064,red)}
    for(let k=0;k<8;k++){
       const v=k/7,x=1.161+.274*v+.116*sin(5*v),y=2.247-v*1.119
       const P=[.239+.233*v,.644+.18*v]
       const wing=(x,y,h)=>map(x,y,h+.012*k)
       const C=k%2?[0xb05329,0x5e2631,0xf9bd59]:[0xc28746,0x6c331a,0xffdf86]
       leafRelief(f,wing,P,[x,y],.116-.021*v,C,.211+.089*v,11,.031)
       leafRelief(f,wing,[P[0]+.067,P[1]+.074],[x-.037,y-.043],.033,[0x731e10,red,0xf38b3e],.198+.086*v,11,.053)
    }
    const contour=[[0,.672],[.421,.737],[.798,1.152],[.738,1.416],[.626,1.452],[.538,1.374],[.612,1.339]]
    f.tube(gilt,contour.map(([x,y])=>map(x,y,.148)),.073,19,7,.018)
    for(let j=0;j<5;j++){
       const u=j/4
       leafRelief(f,(x,y,h)=>map(x,y,h+.164),[.396,.726],[.824+.076*u,1.286-u*.472],.057,[0xe4762f,clay,0xffc358],.115,7,.023)
    }
    f.egg(0x7b2317,...map(.679,1.436,.139),.099,.074,.064,0,16)
    f.tube(0x682721,contour.slice(0,5).map(([x,y])=>map(x-d*.007,y,.203)),.017,22,5,.004)
    jewel(f,...map(.696,1.44,.199),.036,0x29141c)
    f.rod(wire,map(.624,1.437,.177),map(.497,1.393,.183),.041,.004,0,7)
    for(let u of [0,.1,.197])f.tube(gilt,[[.68,1.47],[.781,1.66+u],[.946+u*.13,1.784+u]].map(([x,y])=>map(x,y,.171)),.023,10,5,.002)
    f.tube(0x324049,[[d*.121,.564,.43],map(.573,.87,-.094),map(.791,1.183,.029)],.077,8,6,.042)
 }
}
function tideFish(f,l){
 // Two curved carp, each with a forked caudal fin and embossed scales.
 for(let d of pair){
    const place=(u,a,w=1)=>{
       const angle=.377+1.959*u
       const scale=.198*sin(PI*u)**.619*(1.22-.535*u)*(1-.492*smooth(u,.552,.868))
       const r=.743+w*scale*cos(a)
       return [d*sin(angle)*r,1.356+cos(angle)*r,.702+.377*u*u+w*scale*.767*sin(a)]
    }
    f.add(weld(surface(14,28,(a,u)=>{
       const dot=.5+.5*cos(a*tau)
       let color=col(0xfbe0ba).lerp(col(teal),smooth(dot,.247,.873))
       if(u<.227)color=col(0x237370).lerp(col(0xf3d5a2),dot)
       return [...place(u,a*tau),a,u,color]
    }),14),WHITE)
    for(let a of [.447,.843,1.246,1.683,2.103,2.535]){
       for(let j=0;j<9;j++){
          const u=.258+.057*j+.013*sin(a*7.1+.742)
          const metal=j%3===0?0x24766e:a<1.349?teal:0x7eac93
          const at=(q,t,relief)=>{
             const y=sqrt(max(0,1-q*q))
             return place(u+(.044*y+.016)*t,a+q*.234,1.007+(.017+.038*y)*t+relief)
          }
          f.add(surface(6,2,(q,t)=>[...at(2*q-1,t,0),q,t,t===1?0xeab76b:metal]),WHITE)
          f.tube(a<1.4?wire:bronze,Array.from({length:6},(_,i)=>at(i*.4-1,1,.007)),.0046,7,4,.0031)
       }
    }
    f.tube(gilt,Array.from({length:11},(_,k)=>place(.216,.146+2.987*k/10,1.038)),.013,13,6,.012)
    const eye=place(.118,1.48,1.044)
    f.egg(0x1e3f43,...eye,.064,.057,.033,0,13)
    f.ring(wire,eye[0],eye[1],eye[2]+.021,.038,.009,0,0,0,18,6)
    f.egg(0x1b1627,eye[0],eye[1],eye[2]+.032,.03,.03,.012,0,12)
    l.egg(0xf8f5d9,eye[0]-.011,eye[1]+.009,eye[2]+.043,.007,.007,.005,0,8)
    f.egg(bronze,...place(.018,1.1,.89),.046,.067,.056,0,12,0,0,d*.651)
    const map=(x,y,h)=>[x*d,y,1.064+h],tail=[.607,.943]
    for(let i of pair){
       leafRelief(f,map,tail,[i>0?.731:.167,i>0?.469:.633],.139,[teal,malachite,gilt],i*.123,9,.051)
       const whisker=[[.315,2.037,.73],[.213,2.059,.754],[.144,2.079+i*.094,.813],[.112,2.161+i*.098,.797],[.173,2.187+i*.092,.791],[.184,2.151+i*.099,.782]]
       f.tube(0xf4c173,whisker.map(([x,y,z])=>[d*x,y,z]), .014,17,6,.003)
       for(let q=0;q<4;q++){
          let A=[.603,.938],B=[i>0?.72+.16*(q/3-.5):.228+.042*q,i>0?.531+.047*q:.64+.045*q]
          f.tube(0xc28a5b,[map(...A,.013),map((A[0]+B[0])*.5+.016*i,(A[1]+B[1])*.5,.036),map(...B,.012)],.006,8,4,.002)
       }
    }
    for(let j=0;j<4;j++)leafRelief(f,(x,y,h)=>map(x,y,h-.31),[.853,1.741-j*.113],[1.209+j*.013,1.576-.171*j],.076,[0x106674,malachite,wire],.098,8,.031)
    f.tube(malachite,[[d*.111,.521,.433],[d*.552,.613,.746],[d*.608,.94,1.082]],.081,7,6,.041)
 }
}
function orrery(f,l){
 const end=tau*.732,start=1.817
 const at=(u,v,h=0)=>{
    const a=start+end*u
    const s=sin(PI*u)
    const r=.837+.056*cos(a)+v*.219*s**3
    return [r*sin(a),1.709+r*cos(a),.726+h]
 }
 const edge=(u,v)=>at(u,v,.063+.042*sin(PI*u))
 for(let d of pair){
   f.add(surface(44,3,(u,v)=>[...at(u,v,.048*d+.061*sin(v*PI)),u,v,v===0?wire:v===1?0xbc7045:0x322235]),WHITE)
   f.tube(gilt,Array.from({length:42},(_,k)=>edge(k/41,d===1?1:0)),.018,46,5,.008)
 }
 const ast=[[.337,2.258],[.589,2.331],[.811,2.219],[.736,1.991],[.842,1.809],[.887,1.566],[.733,1.421]]
 for(let i=0;i<7;i++){
    const [x,y]=ast[i]
    if(i)f.rod(bronze,[...ast[i-1],.796],[x,y,.796],.016,.016,0,6)
    f.rod(malachite,[x,y,.251],[x,y,.774],.018,.018,0,5)
    f.ring(gilt,x,y,.796,.057,.014,0,0,0,10,5)
    l.egg(i%2?0xffda8b:0xc1c5ff,x,y,.809,.04,.04,.04,0,8)
 }
 for(let k=0;k<9;k++){
    const u=k/11+.089
    jewel(f,...at(u,.547,.108),.021+.03*sin(PI*u),k%2?0x9243bd:teal)
 }
}
function prize(core,metal,index,mat){
 const g=new Batch()
 const shape=[
   [[-.235,.097,.17],[-.158,.183,.218],[-.056,.221,.467],[.014,.249,.663],[.241,.204,.849],[.313,.124,.964],[.533,0,1]],
   [[-.253,.005,.147],[-.142,.197,.311],[-.031,.271,.561],[.082,.298,.937],[.162,.283,.773],[.291,.221,.846],[.423,.111,.933],[.579,0,1]],
   [[-.324,.001,.441],[-.162,.092,.371],[.036,.283,.167],[.087,.297,.991],[.116,.297,.484],[.391,.152,.763],[.491,.086,.997],[.641,0,1]]][index]
 const n=[7,13,9][index]
 const point=(a,k)=>{
    const q=a*tau/n,h=shape[k][0],r=shape[k][1]*(index===2&&a%3===0?.857:1),C=shape[k][2],s=q+(index===1?.106*k:index===2?.161*k:.071*k)
    let c=col(metal.base).lerp(col(metal.light),C)
    if(k>3)c.lerp(col(metal.sky),.111+(k-3)*.141)
    return [r*sin(s),h-.089,r*cos(s)*.94,0,0,c.multiplyScalar(.33+.169*cos(5*q)+.074*sin(3*q))]
 }
 for(let a=0;a<n;a++)for(let k=0;k<shape.length-1;k++)g.add(surface(1,1,(u,v)=>{
    const p=point(a+u,k+v);p[3]=u;p[4]=v;return p
 }),WHITE)
 g.add(surface(n,1,(u,v)=>{const q=point(Math.round(n*u),0);q[0]*=v;q[2]*=v;return q}),WHITE)
 const o=g.draw(core,mat);o.name=metal.zh+' · 矿心'
 g.release()
}
function bronzeHolder(b,f,l,m,P,i,alt){
 // A bronze lotus cup set into the split. Each petal curls around the foot
 // of the ore. A separate inscription marks the seam at standing height.
 const z=.549,y=alt-.311
 turn(b,0,.315,z,[[0,.16,bronze],[.211,.138,malachite],[.24,.161,gilt],[y-.493,.132,teal],
  [y-.474,.213,gilt],[y-.417,.26,malachite],[y-.391,.256,brass],[y-.337,.31,wire],[y-.289,.329,teal],[y-.272,.307,bronze]],12)
 for(let j=0;j<9;j++){
    const a=tau*j/9
    f.frame(0,y,z,a,p=>{
        const map=(x,h,k)=>[x,h-.108,.237+.118*h+k]
        leafRelief(p,map,[0,-.014],[0,.273],.071,[teal,malachite,gilt],0,7,.066)
        p.tube(gilt,[[0,-.111,.236],[.081,.019,.266],[0,.148,.287],[-.081,.019,.266],[0,-.111,.236]],.014,17,5,.013)
    })
 }
 l.ring(m.light,0,y+.04,z,.261,.017,half,0,0,19,5)
 ;[vermilion,tideFish,orrery][i](f,l)
 // Recessed base for the name plaque outside the natural rocks.
 for(let d of pair){
   turn(b,d*.337,.059,1.34,[[0,.13,clay],[.071,.127,bronze],[.092,.112,gilt],[.13,.084,malachite],[.46,.077,teal]],8)
   f.ring(wire,d*.337,.262,1.341,.088,.014,half,0,0,12)
 }
 b.box(0x40252a,0,.279,1.336,1.138,.089,.232,WOOD)
 f.box(gilt,0,.315,1.336,1.082,.033,.231)
}
const brass=0xad703a
function outcrop(site,m,i,mat){
 const {x,z,yaw}=m,{w,p}=site,root=group(p,x,0,z);root.rotation.y=yaw
 root.name=m.zh+' · 矿脉'
 const b=new Batch(),f=new Batch(),l=new Batch(),gem=new Batch()
 const random=rng(310084+i*5211)
 const {P,alt}=pocket(b,f,l,m,i,random)
 hostrock(b,f,gem,m,P,i,random)
 bronzeHolder(b,f,l,m,P,i,alt)
 const core=group(root,0,alt,.558)
 prize(core,m,i,mat)
 const shell=b.draw(root,w.pal.arch,true)
 shell.userData.walkSite=4
 w.masonry.push(shell)
 const fixed=gem.draw(root,mat)
 w.masonry.push(fixed)
 f.draw(root,w.pal.sculpt)
 l.draw(root,w.pal.light)
 for(let batch of [b,f,l,gem])batch.release()
 const X=x+sin(yaw)*1.384,Z=z+cos(yaw)*1.384
 plaque(site,X,.511,Z,m.zh,.896,.331,yaw)
 const shade=penumbra(root)
 shade.at(0,.091,.016,4.093,2.904,.869)
 shade.at(0,.096,.716,2.673,1.681,.691)
 shade.finish()
 const light=glow(root,w.maps.glow,m.light,0,alt,.647,1.475,.436)
 const gleam=glow(core,w.maps.glow,m.sky,.096,.181,.154,.348,.551)
 const at=core.getWorldPosition(vec())
 const origin=core.position.clone()
 const q=vec()
 function animate({t,pos}){
    root.visible=pos.distanceToSquared(at)<35**2
    if(!root.visible)return
    const v=sin(t*1.793+i*.536)
    light.material.opacity=.177+.048*v
    gleam.material.opacity=.494+.161*sin(t*2.774-i)
    core.rotation.y=.212*t+i*.871
    core.position.copy(origin)
    core.position.y+=.039*v+.11
    core.scale.setScalar(1)
    light.position.copy(core.position)
    q.copy(core.position)
 }
 w.actors.push(animate)
 return {at,origin,root,core,light,gleam,m,pivot:q,i}
}
export function mines(site){
 const mat=oreMat(site.w)
 return metals.map((m,i)=>outcrop(site,m,i,mat))
}
function pocket(b,f,l,m,i,jitter){
 const outline=[
    [0,-.66,basalt],[.681,-.737,basalt],[.96,-.414,clay],[1.09,-.023,rock],[1.037,.193,rock],
    [.982,.316,0x242139],[.959,.348,0x988172],[.928,.362,0xd7af77],[.91,.37,0x714533],
    [.858,.346,stone(m,.162)],[.827,.337,stone(m,.366)],[.813,.348,stone(m,.172)],
    [.797,.359,stone(m,.567)],[.755,.371,basalt],[.717,.343,stone(m,.517)],[.662,.305,stone(m,.793)],
    [.613,.184,stone(m,.428)],[.557,-.027,basalt],[.347,-.143,stone(m,.54)],[.193,-.198,m.base],[0,-.166,basalt]]
 const alt=i===0?1.546:i===1?1.396:1.642
 const P=(a,r,h)=>{
    const w=sin(a),c=cos(a),v=1+.058*cos(5*a+i*2.13)+.031*sin(9*a)+.028*cos(14*a+2.134*i)
    const axis=i===0?1-.177*c:i===1?1.118+.066*cos(11*a):.946+.148*sin(a)
    const x=1.209*r*v*w*axis+(i===0?.297:i===1?-.032:-.284)*c*r
    const y=alt+(i===1?1.14:i===0?1.446:1.293)*r*v*c+.053*sin(a*3)*r+(i===0?.314*max(0,c)**6:i===2?.17*w:0)*r
    return [x,y,h+.119*cos(a*3+i*.724)*r+.064*sin(a*7-i)*r]
 }
 const n=54
 b.add(weld(surface(n,outline.length-1,(u,v,q,j)=>{
    const a=tau*u,[r,h,color]=outline[j],C=tint(color,.623+.263*cos(a*7+v*4.557)+.196*cos(17*a-i)+.188*v)
    const pos=P(a,r,h)
    return [...pos,pos[0]+pos[2]*.36,(pos[1]+pos[2])*.773,C]
 },true),n),WHITE,STONE)
 for(let j=0;j<18;j++){
    const a=tau*(j+jitter(-.388,.301))/18
    let direction=P(a,.793,.32)
    let end=P(a+jitter(-.1,.1),jitter(.452,.678),jitter(.407,.527))
    l.tube(j%2?m.base:m.light,[direction,P(a+.018,.731,.382),P(a-.014,.693,.37),end],.012,6,5,.003)
 }
 // Fracture ridges follow the actual agate bands, never a flat decal.
 for(let j=0;j<7;j++){
    const a0=jitter(0,tau),g=jitter(.329,1.038)
    const points=Array.from({length:18},(_,j)=>{
       const a=a0+g*j/17
       return P(a,.876+.039*sin(11.67*a)+.017*cos(17*a),.382)
    })
    f.tube(j%2?gilt:0xc78053,points,.008,25,5,.003)
 }
 return {alt,P}
}
function oreMat(w){
 const mat=shader({vertexColors:true,uniforms:{clock:w.time,sky:w.maps.dawn,night:w.dark},vertexShader:`
    varying vec3 base,n,v;
    varying vec2 cell;
    varying vec3 local;
    void main(){
       n=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
       vec4 p=modelMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*viewMatrix*p;
       v=cameraPosition-p.xyz;
       local=position;
       base=color;cell=uv;
    }`,fragmentShader:`
    varying vec3 base,n,v;
    varying vec2 cell;
    varying vec3 local;
    uniform float clock,night;
    uniform sampler2D sky;
    float spark(vec3 s){
       vec3 q=fract(s*vec3(.2091,.1491,.1379));
       q+=dot(q,q.zxy+13.21);
       return fract((q.x+q.z)*q.y);
    }
    void main(){
       vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
       vec2 uv=vec2(fract(.406+atan(R.z,R.x)*.159),.29+.147*R.y);
       vec3 env=texture2D(sky,uv).rgb;
       float q=abs(dot(N,V)),k=abs(dot(R,normalize(vec3(.474,.892,.291))));
       float fres=pow(1.-q,2.);
       float sparkle=pow(k,58.);
       vec2 grid=min(cell,1.-cell);
       float f=max(.0006,fwidth(cell.x)+.35*fwidth(cell.y));
       float ridge=1.-smoothstep(.002,.023+f,min(grid.x,grid.y*2.7));
       vec3 a=local*3.67+R*.2;
       float layer=sin(a.y*4.17+a.x*4.53+a.z*6.7+cos(a.x*6.14+1.1*a.y));
       float grain=.5+.39*sin(2.914*layer+.7*R.y)+.127*cos(2.7*layer);
       float flash=pow(.5+.5*cos(1.827*clock-12.1*local.y-1.7*local.x+2.51*R.y),25.);
       float foil=pow(spark(floor((a+.01*N)*20.)),68.)*(.3+.67*flash);
       vec3 mineral=base*(.231+.706*grain+.569*q+.314*N.y);
       mineral+=sqrt(base)*(.021+.149*layer*layer+.293*fres);
       mineral+=env*(.166+.563*fres)*(.136+base);
       mineral+=mix(base,vec3(1.),.645)*(1.746*sparkle+.112*ridge+.157*flash+.259*foil);
       gl_FragColor=vec4(max(vec3(.001),mineral*(1.-.178*night)),1.);
       #include <colorspace_fragment>
    }`})
 return mat
}
function hostrock(b,f,gem,m,P,i,rnd){
 // Broken prismatic basalt spurs and low scree form the foot of the seam.
 for(let k=0;k<17;k++){
    const a=tau*(k+rnd(-.15,.133))/17
    const x=1.278*sin(a),z=.193+.693*cos(a)
    const Y=rnd(.321,.692)+.476*smooth(abs(x),.78,1.313),W=rnd(.29,.479)
    const n=k%2?6:7,lean=rnd(-.196,.274)
    const c=col(0x625468).lerp(col(m.base),.174)
    let jitter=Array.from({length:n},()=>rnd(.77,1.273))
    const shape=[[0,.732],[.24,1],[.724,.89],[.916,.843],[1,.692],[1,.001]]
    const vertex=(u,j)=>{
       const v=tau*u/n+a,[h,r]=shape[j],D=r*W*jitter[u%n]
       const L=.82+.216*sin(v*3+a)+.166*cos(v*2)
       return [x+D*sin(v)+lean*h,.014+Y*h*(.958+.101*sin(v)),z+D*cos(v)*.841-.116*h,
        u/n,h,c.clone().multiplyScalar(L*(.431+.481*h))]
    }
    for(let j=0;j<n;j++)b.add(surface(1,5,(u,v,s,k)=>vertex(j+s,k)),WHITE,STONE)
    const p=[x+lean*.61,Y*.391,z]
    if(k%2===1&&z<.246){
       const end=[p[0]+rnd(-.216,.314),p[1]+rnd(.201,.653),p[2]+rnd(-.069,.198)]
       fracture(gem,p,end,rnd(.074,.136),m,38761+51*k+17*i,.73)
    }
    if(k%3===0){
       const v=sin(a)
       f.tube(bronze,[[x+.037,.133,z+.143],[x+.347*v,Y*.613,z+.048],[x+lean,Y*.826,z-.111]],.046,6,5,.015)
    }
 }
 for(let k=0;k<69;k++){
   const a=tau*(k+rnd(.118,.879))/69
   const r=rnd(.599,.812),w=rnd(.041,.122)
   const p=P(a,r,-.081),t=P(a+rnd(-.118,.118),r-rnd(.023,.176),rnd(.354,.633))
   fracture(gem,p,t,w,m,5349+79*k+i,.271+rnd(.0,.496))
 }
 for(let side of pair){
    const x=1.031*side
    for(let k=0;k<5;k++){
       const h=[1.337,1.803,2.496,1.851,1.182][k]*(i===1?.647:i===2&&side<0?1.231:i===2?.521:.957)
       const z=.147+(k-2)*.153,d=side*[.267,.513,.344,.151,.064][k]
       const end=[x+d*(i===2?.487:1),h,z+rnd(-.131,.24)]
       fracture(gem,[.946*side,.154,z],end,k===2?.226:.173,m,30139+33*k+2*i+side,.537)
       if(i===0&&k>=1){
          const up=[x+d*1.29,h*.909-.039*k,.391]
          fracture(gem,[.827*side,.386,.365],up,.089,m,156+k+6*side,.917)
       }
    }
 }
}
