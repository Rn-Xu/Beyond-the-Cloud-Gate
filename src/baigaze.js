import {T,PI,tau,sin,cos,sqrt,pow,abs,min,max,smooth,lerp,mod,clamp,col,vec,Batch,surface,lit,WHITE} from './base'
import {ramp} from './carving'
import {weld} from './craft'
import {weightLids} from './lids'
import {mark,foxArc,centerEye,halfEye,G} from './baimask'

// x,y are chords on the curved face. The outside lid rises towards
// the temple. Cornea, lash roots and closing lids share one surface.
const xp=-.231,rx=.557,ry=.898
const opening=x=>pow(max(0,1-x*x),.787)
function globe(d,x,y,up=0){
 const a=centerEye+x*halfEye
 const h=.014+.0159*x+.0023*x*x+.0394*y
 const lens=max(0,1-x*x-pow(abs(y),2/.787))
 const iris=max(0,1-((x-xp)/rx)**2-(y/ry)**2)
 return foxArc(d*a,h,.0027+.0166*lens+.0031*iris*iris+up)
}
function crystal(eyes,d,small){
 const n=small?72:124,m=small?21:32,p=small?5:8,k=small?15:24
 const jade=ramp([0x16172a,0x986737,0xffd784,0x9dcc94,0x49b699,0x139284,0x0e726b,0x0c3540,0x141122])
 const glass=ramp([0x381c2c,0x2d4d50,0x8fb1a3,0x698384,0x392636,0x21182f])
 const g=surface(n,m,(u,v,i,j)=>{
    const theta=tau*(i%n)/n,q=cos(theta),r=sin(theta)
    const sx=.223*q*(.691+.309*abs(q)),sy=.795*r
    let x,y,c
    if(j<=p){
       const a=j/p
       x=xp+sx*a;y=sy*a
       c=col(0x080c1a).lerp(col(0x371423),.371*a+.412*smooth(-y,.196,.76))
    }else if(j<=k){
       const t=(j-p)/(k-p)
       x=xp+lerp(sx,rx*q,t);y=lerp(sy,ry*r,t)
       const striae=.106*cos(theta*32+.814*t)+.161*cos(theta*17-1.827*t)+.137*sin(49*theta-.839*t)
       const thread=.122*sin(11*theta+.676*t)+.079*cos(theta*7-t*.53)
       const lower=.809+.266*smooth(-y,-.31,.71)-.587*smooth(y,.043,.833)
       c=jade(.948*t,lower*(1+striae+thread))
       c.lerp(col(0xffd476),clamp(.038+.828*thread+.581*striae)*G(t-.479,.211))
       c.lerp(col(0xe0f2b7),.629*G(t-.546,.157)*G(y+.712,.132))
       c.lerp(col(0x181427),.338*smooth(y,.01,.693))
    }else{
       const t=(j-k)/(m-k)
       x=lerp(xp+rx*q,q,t);y=lerp(ry*r,opening(q)*Math.sign(r),t)
       c=glass(y*.49+.485,.833-.351*x*x)
       c.lerp(col(0x421a2a),.939*smooth(abs(x),.631,1))
       c.lerp(col(0x151221),1-smooth(t,.003,.227))
    }
    if(j===m){x=q;y=opening(q)*Math.sign(r)}
    const edge=abs(y)/max(.0001,opening(x))
    c.multiplyScalar(1-.446*smooth(edge,.796,.997))
    const flash=G((x-xp)*d+.136,.088)*G(y-.328,.148)
    const glint=G((x-xp)*d-.193,.039)*G(y+.44,.072)
    c.lerp(col(0xfffbef),clamp(1.67*flash+1.24*glint))
    // Bury the limbus under the skin. A cut tangent to the face
    // reveals a glint through the outer corner on oblique views.
    const socket=smooth(x*x+pow(abs(y),2/.787),.697,.997)
    return [...globe(d,x,y,-.00587*socket),d*(x-xp),y,c]
 },d>0)
 const ix=g.index.array,out=new ix.constructor(ix.length-n*3)
 let at=0
 for(let j=0;j<ix.length;j+=3)if(j>=n*6||j%6===3){out[at++]=ix[j];out[at++]=ix[j+1];out[at++]=ix[j+2]}
 g.setIndex(new T.BufferAttribute(out,1))
 const a=vec(),b=vec(),N=g.attributes.normal
 for(let i=0;i<n;i++)a.add(b.fromBufferAttribute(N,n+1+i))
 a.normalize()
 for(let i=0;i<=n;i++)N.setXYZ(i,a.x,a.y,a.z)
 eyes.add(weld(g,n),WHITE)
}
function glass(){
 const m=lit(WHITE,{vertexColors:true,side:T.FrontSide,specular:0x302528,shininess:73})
 m.customProgramCacheKey=()=> 'Jade pools'
 m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 iris;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\niris=uv;')
    s.fragmentShader='varying vec2 iris;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=normalize(normal);
       vec3 V=normalize(vViewPosition);
       vec3 R=reflect(-V,N);
       vec3 ray=normalize((vec4(R,0.)*viewMatrix).xyz);
       vec2 eye=vec2(iris.x*1.782,iris.y);
       vec2 h=eye+vec2(.234,-.331);
       float sky=smoothstep(.276,.581,ray.y);
       float rim=pow(1.-clamp(abs(dot(V,N)),0.,1.),3.);
       float light=1.-smoothstep(.121,.158,length(h));
       float moon=1.-smoothstep(.043,.065,length(eye-vec2(-.021,.536)));
       float glint=1.-smoothstep(.046,.066,length(eye-vec2(.331,-.441)));
       float lake=1.-smoothstep(.019,.068,abs(length(eye)-.766));
       float horizon=exp(-abs(9.*ray.y-.51)-3.6*abs(eye.y-.252));
       float pearly=horizon*.136+sky*.046+.111*rim;
       outgoingLight=outgoingLight*.582+diffuseColor.rgb*(.391+.273*smoothstep(-.221,.721,-eye.y));
       outgoingLight+=vec3(.66,.849,1.)*pearly;
       outgoingLight+=vec3(.74,.97,.92)*lake*.201*smoothstep(.41,.716,-eye.y);
       outgoingLight=mix(outgoingLight,vec3(1.27,1.218,1.081),min(1.,light+.98*moon+.78*glint));
       #include <opaque_fragment>
    `)
 }
 return m
}
export function lunarBlink(t){
 const phase=mod(t,28.817)
 for(const [a,len] of [[4.271,.936],[8.76,1.21],[9.274,.744],[15.52,1.062],[20.332,.984],[25.361,1.17]]){
    const q=(phase-a)/len
    if(q>-.089&&q<.149)return smooth(q,-.089,-.016)*(1-smooth(q,.019,.149))
 }
 return 0
}
const brow=ramp([0xf9d7bf,0xffe5cd,0xffdec5,0xf0bd9f,0xb05b47,0x43202b,0x20111e,0x170e19,0x140e18])
const lash=ramp([0xffe6c5,0xffe0c2,0xe8b69f,0xffceb0,0xb85d53,0x842e35,0x421729,0x321421])
function closeEyes(q,small){
 const b=new Batch(),div=small?40:64
 const levels=[0,0,.026,.064,.101,.142,.176,.217,.269,.332,.403,.49,.578,.665,.741,.807,.873,.93,.968,1]
 for(let d of [-1,1])for(let sign of [-1,1]){
    const dye=sign>0?brow:lash
    b.add(surface(div,levels.length-1,(u,v,i,j)=>{
       const chord=(u*2-1)*.999956,x=chord*(1+.034*chord**4),t=levels[j],h=opening(chord)
       const close=q*(.017-.216*h)
       const edge=close+sign*(.965-.993*q)
       const width=sign>0?.388:.289
       const spread=sign>0?1.166:.774
       const y=(edge+sign*(width*(1-t)+q*spread*(1-t)**2.62))*h
       const h0=(.00362+.00061*sin(PI*t)+.00046*sin(t*3*PI))*(.872+.128*h)
       // Return the outside rim into the cheek along the surface normal.
       // Keep the lash band above the lens even when the eye is shut.
       const fall=j===0?.01462:.00381*(1-smooth(t,0,.133))
       const c=dye(t,.886+.132*h-.107*cos(2.71*x))
       return [...globe(d,x,y,h0-fall),u,t,c]
    },sign*d>0),WHITE)
 }
 return b.geo()
}
export function yueGaze(head,kit,compact){
 const eyes=new Batch(),edge=new Batch()
 for(const d of [-1,1]){
    crystal(eyes,d,compact)
    mark(edge,d,[[.8,.058],[.893,.039],[.991,.05],[1.053,.075]],[0,.00483,.0028,0],[0x2a1422,0x1f1020,0x46222a],.0052,18)
    mark(edge,d,[[.888,.037],[.971,.04],[1.012,.051]],[.00326,.00216,0],[0x1c0e1c,0x3e2022,0x81302f],.0038,16)
 }
 const body=eyes.draw(head,glass());body.name='月白 · 碧瞳'
 edge.draw(head,kit.mark).name='月白 · 睫'
 const rest=closeEyes(0,compact),count=5
 rest.morphAttributes.position=[];rest.morphAttributes.normal=[]
 for(let i=1;i<=count;i++){
    let g=closeEyes(i/count,compact)
    for(const k of ['position','normal']){
       g.attributes[k].name='闭目 '+i
       rest.morphAttributes[k].push(g.attributes[k])
    }
 }
 const lid=new T.Mesh(rest,kit.mark)
 lid.name='月白 · 眼睑'
 head.add(lid)
 return t=>weightLids(lid.morphTargetInfluences,lunarBlink(t))
}
