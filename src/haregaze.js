import {T,PI,tau,sin,cos,abs,min,max,lerp,smooth,clamp,hypot,col,vec,Batch,surface,lit,pow,WHITE,mod} from './base'
import {weightLids} from './lids'
import {ramp} from './carving'
import {pair,weld} from './craft'
import {G,harePoint,angle,width,horizon} from './hareface'

// Both lids travel over the same polished amber lens. The pupil occupies
// a slightly nasal portion of the dome, which keeps the two eyes convergent.
const irisX=-.071,irisY=-.011,A=.839,B=.88
const opening=x=>pow(max(0,1-x*x),.531)
export function glassPoint(d,x,y,h=0){
 const f=max(0,1-x*x-pow(abs(y),2/.531))
 return harePoint(d*(angle+x*width),horizon(x)+y*.088,.0045+.039*pow(f,1.071)+h)
}
function lens(b,d,compact){
 const n=compact?60:112,m=compact?22:36,i0=compact?7:12,i1=compact?16:29
 const amber=ramp([0x20111a,0x4d1f1b,0x9c4630,0xd7782c,0xffb553,0xda842f,0x884020,0x341721,0x1e1422])
 const sugar=ramp([0xecbd95,0xf5d8ac,0xab6f5e,0x532833,0x2b1b29])
 const g=surface(n,m,(u,v,i,j)=>{
    const a=tau*(i%n)/n,r=sin(a),s=cos(a)
    let x,y,c
    const sx=s*.613,sy=r*.683
    if(j<=i0){
       x=irisX+sx*j/i0;y=irisY+.123+sy*j/i0
       c=col(0x1d121e).lerp(col(0x110c1b),.326+.36*cos(PI*v))
       c.lerp(col(0x6e2523),.302*smooth(-y,.089,.576))
    }else if(j<=i1){
       const t=(j-i0)/(i1-i0)
       x=irisX+lerp(sx,s*A,t);y=irisY+lerp(sy+.123,r*B,t)
       const f=.079*sin(17*a+3.736*t)+.133*sin(35*a-4.33*t)+.129*cos(51*a+1.866*t)+.21*sin(8*a+1.21*t)
       const strength=1.368-.935*smooth(y,-.71,.61)
       c=amber(t,(1+f)*strength)
       c.lerp(col(0xffcf75),.227*G(y+.75,.168)*G(t-.531,.241))
       c.lerp(col(0x231221),.929*smooth(y,-.25,.516))
    }else{
       const t=(j-i1)/(m-i1)
       x=lerp(irisX+A*s,s,t);y=lerp(irisY+B*r,opening(s)*Math.sign(r),t)
       c=sugar(.337+.36*y,.657+.343*x*x)
       c.lerp(col(0x301b27),.331+max(.658*smooth(t,.387,1),.669*(1-smooth(t,0,.46))))
    }
    if(j===m){x=s;y=opening(x)*Math.sign(r)}
    const rel=x*x+pow(abs(y),2/.531)
    c.lerp(col(0x0e0b13),.721*smooth(rel,.784,.955))
    const X=(x-irisX)*d,Y=y-irisY
    const high=G(X+.258,.084)*G(Y-.388,.093)
    const low=G(X-.356,.044)*G(Y+.57,.043)
    c.lerp(col(0xfffee4),clamp(1.783*high+1.52*low))
    return [...glassPoint(d,x,y,-.018*smooth(rel,.829,.974)),X,Y,c]
 },d>0)
 const index=g.index.array,trim=new index.constructor(index.length-n*3)
 let at=0
 for(let k=0;k<index.length;k+=3)if(k>=n*6||k%6===3){
    trim[at++]=index[k];trim[at++]=index[k+1];trim[at++]=index[k+2]
 }
 g.setIndex(new T.BufferAttribute(trim,1))
 const N=g.attributes.normal,dir=vec(),p=vec()
 for(let i=0;i<n;i++)dir.add(p.fromBufferAttribute(N,n+1+i))
 dir.normalize()
 for(let i=0;i<=n;i++)N.setXYZ(i,dir.x,dir.y,dir.z)
 b.add(weld(g,n),WHITE)
}
function cornea(){
 const m=lit(WHITE,{vertexColors:true,side:T.FrontSide,specular:0x31212a,shininess:98})
 m.name='桂香 · 琥珀';m.customProgramCacheKey=()=> 'Hare amber'
 m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 hareEye;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhareEye=uv;')
    s.fragmentShader='varying vec2 hareEye;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 V=normalize(vViewPosition),N=normalize(normal);
       vec3 R=reflect(-V,N);
       vec3 sky=normalize((vec4(R,0.)*viewMatrix).xyz);
       float rim=pow(1.-clamp(abs(dot(V,N)),0.,1.),3.);
       vec2 h=hareEye+vec2(.258,-.388);
       float disk=1.-smoothstep(.111,.128,length(h*vec2(1.,.951)));
       float star=1.-smoothstep(.048,.056,length(h-vec2(.192,.125)));
       float spark=1.-smoothstep(.041,.056,length(h-vec2(.614,-.958)));
       float ring=exp(-43.*abs(length(hareEye)-.765));
       float relief=exp(-abs(sky.y-.075)*7.6-abs(hareEye.y-.417)*1.421);
       float theta=atan(hareEye.y,hareEye.x);
       float spoke=sin(37.*theta+.791*sin(17.*theta))+cos(51.*theta-19.14*length(hareEye));
       float mask=exp(-36.*abs(length(hareEye)-.749))*(1.-smoothstep(-.428,.113,hareEye.y));
       float flank=smoothstep(.176,.811,sky.y)*smoothstep(-.53,.784,hareEye.y);
       outgoingLight=outgoingLight*.632+diffuseColor.rgb*.419+vec3(.102,.145,.181)*(.57*flank+.44*rim+.38*relief);
       outgoingLight+=vec3(.059,.017,.007)*ring*(1.-smoothstep(-.866,-.21,hareEye.y));
       outgoingLight*=1.+.118*spoke*mask;
       outgoingLight=mix(outgoingLight,vec3(1.,.981,.89),clamp(disk+star+.912*spark,0.,1.));
       #include <opaque_fragment>
    `)
 }
 return m
}

// Rolling lids traverse the wide front and fold inward at the two canthi.
const blush=ramp([0xffe4c1,0xffebd0,0xffe1bc,0xf0c297,0xe3a27b,0xb86956,0x582526,0x341420,0x201021,0x180f18])
const cheek=ramp([0xffdfbf,0xffe4c3,0xffdfba,0xf9ca9f,0xeeab84,0xb56248,0x8f3d36,0x642430])
function shroud(f,compact){
 const b=new Batch(),n=compact?52:77
 const levels=[0,.032,.074,.13,.203,.281,.371,.479,.584,.682,.764,.824,.865,.914,.957,1]
 for(const d of pair)for(const sign of pair){
    const patch=surface(n,levels.length-1,(u,v,i,j)=>{
       const chord=sin(PI*(u-.5)),H=opening(chord),t=levels[j],x=chord*(1+.006*chord**4)
       const seam=f*(.039-.231*H)
       const edge=seam+sign*((sign<0?.916:.842)*(1-f)-.021*f)
       const travel=sign>0?.345:.392,slack=sign>0?1.21:.924
       const y=(edge+sign*(travel*(1-t)+f*slack*(1-t)**1.744))*H
       const tuck=lerp(.0095*(1-smooth(t,.012,.376)),j===0?.0137:.00651*(1-smooth(t,0,.199)),f)
       const h=.0032+.00071*sin(t*PI)+.00043*sin(t*PI*3.591)
       const c=(sign>0?blush:cheek)(clamp(t*(.944+.056*H)+.076*f*(1-t)),.878+.127*H-.042*cos(2.63*chord))
       return [...glassPoint(d,x,y,h-tuck-.0042*(1-smooth(H,.012,.181))),u,v,c]
    },d*sign>0)
    // Where a lid rolls back into the face its normals follow the cheek.
    // Keep the forward portion and lash rim at their sculpted incidence.
    const p=patch.attributes.position,N=patch.attributes.normal
    const A=vec(),B=vec(),C=vec(),U=vec(),V=vec(),D=vec()
    for(let j=0;j<levels.length;j++){
       const blend=1-smooth(levels[j],.024,.413)
       if(blend<.0001)break
       for(let i=0;i<=n;i++){
          const id=j*(n+1)+i,chord=sin(PI*(i/n-.5))
          const t=d*(angle+width*chord*(1+.006*chord**4)),y=p.getY(id)
          A.set(...harePoint(t+.0001,y));B.set(...harePoint(t-.0001,y))
          C.set(...harePoint(t,y+.0001));U.set(...harePoint(t,y-.0001))
          V.crossVectors(A.sub(B),C.sub(U)).normalize()
          D.fromBufferAttribute(N,id).lerp(V,blend).normalize()
          N.setXYZ(id,D.x,D.y,D.z)
       }
    }
    b.add(patch,WHITE)
 }
 return b.geo()
}
export function sugarBlink(t){
 const q=mod(t,14.178)
 for(let a of [.88,4.531,5.023,10.97]){
    const u=q-a
    if(u>-.115&&u<.225)return smooth(u,-.115,-.019)*(1-smooth(u,.035,.225))
 }
 return 0
}
export function sugarEyes(head,kit,compact){
 const b=new Batch()
 for(let d of pair)lens(b,d,compact)
 const eyes=b.draw(head,cornea());eyes.name='团雪 · 琥珀'
 const g=shroud(0,compact),n=6
 for(let k of ['position','normal'])g.morphAttributes[k]=[]
 for(let i=1;i<=n;i++){
    const part=shroud(i/n,compact)
    for(let k of ['position','normal']){
       part.attributes[k].name='眨眼 '+i
       g.morphAttributes[k].push(part.attributes[k])
    }
 }
 const lid=new T.Mesh(g,kit.brow)
 lid.name='团雪 · 眼睑';head.add(lid)
 return {eyes,lid,blink:b=>weightLids(lid.morphTargetInfluences,clamp(b))}
}
