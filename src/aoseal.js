// 五曜藏山. Five separate cloisonné settings over a pierced lotus crest.
// Each setting is also the endpoint for the matching messenger at the
// market. One draw for the moving colour, no screen-space flare.
import {T,PI,tau,sin,cos,pow,abs,max,smooth,clamp,vec,col,lit,WHITE,Batch,surface} from './base'
import {pair,weld,leafRelief,flourish} from './craft'
import {pa,ramp,sweep,Y} from './carving'
import {at} from './aoskull'
import {nape} from './aonape'
const brass=ramp([0x233337,0x774227,0xf0c570,0xb0692b,0x52332a,0x9d5b2d,0xe0ad54,0xf3ca80,0x87512a,0x211e21])
const ore=ramp([0x465440,0x307b70,0x7bcc9d,0x2d887b,0x46b092,0x68b492,0x266357,0x14343a])
const center=(x,y,h=0)=>at(.29+.0552*y,.239*x,h)
const jewels=[0x65e9df,0xffba64,0x93e687,0xea7856,0xb093d5]
const locations=[[0,1.886],[.951,.886],[-1.334,.219],[1.334,.219],[-.951,.886]]
function vermeil(parts){
 const {metal:m,tiles,fine}=parts
 for(let d of pair){
    const f=(x,y,h=0)=>center(x*d,y,h)
    const spine=[[.031,-.968],[.392,-.668],[.664,-.37],[1.046,-.229],[1.543,-.278],[1.709,-.111],[1.721,.344],[1.339,.845],[1.018,1.399],[.512,1.943],[.029,2.143]]
    const main=spine.map(([x,y])=>f(x,y,.019))
    sweep(m,main,[.001,.108,.138,.09,.138,.11,.094,.148,.132,.085,.002],[0x9b5b30,0xdea95b,0x8e522b,0xd69438,0x86512d],.691,10,33,Y,.573*d)
    const jade=(u,v,h)=>f(u,v,.034+h)
    const petal=(xy,end,w,c,tone)=>leafRelief(tiles,jade,xy,end,w,tone?[0x236058,0x16474a,0x6ab394]:[0xbc8642,0x6c4226,0xfac969],c,11,.151)
    petal([.021,.297],[.681,1.621],.358,-.128,true)
    petal([.071,.39],[1.164,1.018],.291,.148,true)
    petal([.312,.121],[1.61,.251],.303,-.111,true)
    petal([.216,-.364],[1.433,-.266],.134,-.057,false)
    petal([.147,-.647],[.837,-.354],.172,-.03,false)
    petal([.039,.511],[.174,1.946],.127,-.012,false)
    const branch=[[.217,.246],[.697,.312],[1.193,.72],[1.366,1.279],[1.231,1.569],[.976,1.463],[1.039,1.261]]
    sweep(fine,branch.map(([x,y])=>f(x,y,.119)),[.042,.092,.069,.052,.046,.023,.002],[0xe9ba6f,0xb98436,0xe6b062,0xe9bd67],.779,8,23,Y,.277*d)
    const hook=[[.444,-.296],[.994,-.003],[1.391,-.031],[1.512,.236],[1.364,.453],[1.039,.328],[.845,.338]]
    sweep(fine,hook.map(([x,y])=>f(x,y,.134)),[.039,.067,.043,.086,.041,.021,.001],[0xe6a64c,0x9f5d28,0xe1aa54,0xf5d07c],.844,8,23,Y)
    for(let i=0;i<7;i++){
       const y=.917+.142*i
       const p=f(.938-.739*i/6+.134*sin(PI*i/6),y,.169)
       fine.egg(i===3?0xffd66d:0xb48046,...p,.041,.052,.047,0,10)
    }
 }
}
function jewel(parts,b,i,x,y,w,l,dye){
 const k=i<0?1:.527,N=i<0?42:21
 const ring=(a,r,h)=>{
    const v=sin(a),u=cos(a)
    const turn=1+(i<0?.033:.059)*cos(6*a)
    return center(x+w*r*turn*u*(1-.263*v),y+r*l*v*turn,h*k+(i<0?0:.104))
 }
 parts.metal.add(weld(surface(N,10,(u,t)=>{
    const r=pa([1.428,1.421,1.296,1.222,1.149,1.101,1.049,.993,.936,.89,.809],t)
    const h=pa([-.053,.029,.125,.117,.08,.139,.22,.246,.211,.138,.003],t)
    return [...ring(tau*u,r,h),u,t,brass(t,.887+.16*cos(8*tau*u))]
 }),N),WHITE)
 const R=i<0?28:16,V=11,gem=col(dye)
 b.add(weld(surface(R,V,(u,t,j)=>{
    const a=tau*u
    const r=pa([.002,.23,.427,.553,.711,.812,.906,.966,.987],t)
    const h=pa([.487,.477,.459,.432,.379,.333,.268,.22,.087],t)
    const f=.849+.069*sin(3*a+.798)+.174*cos(6*a+1.213)+.073*cos(11*a)
    const c=i<0?ore(t,f):gem.clone().multiplyScalar(.693*f*(1-.479*t))
    c.lerp(col(0xf9ffd8),.81*smooth(-cos(a),.05,.93)*smooth(sin(a),.27,.796)*smooth(t,.039,.367)*(1-smooth(t,.46,.699)))
    return [...ring(a,r,h),t,i,c]
 }),R),WHITE)
 return vec(...ring(0,0,.492))
}
function enamel(w){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:78,specular:0x638166})
 m.customProgramCacheKey=()=> 'fivefold'
 m.onBeforeCompile=s=>{
    s.uniforms.sealPhase=w.sealPhase
    s.uniforms.sealTime=w.time
    s.uniforms.collarMist={value:w.maps.lace??null}
    s.uniforms.collarGuest=w.collarGuest
    s.uniforms.collarDark=w.dark
    s.vertexShader='varying vec2 star;varying vec3 setPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstar=uv;setPoint=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader='varying vec2 star;varying vec3 setPoint;uniform vec3 collarGuest;uniform sampler2D collarMist;uniform float sealPhase,sealTime,collarDark;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float row=floor((star.y-23.)*.5);
       bool jewel=star.y>22.;
       vec2 q=vec2(star.x,(star.y-24.-row*2.)/.813);
       float rad=jewel?min(1.,length(q)):star.x;
       float waitFor=star.y<-.5?4.681:4.10+.12*star.y;
       if(star.y>7.95)waitFor=4.132+.12*floor(star.y-8.+.001)+.696*fract(star.y+.001);
       if(jewel)waitFor=4.786+.12*row;
       float v=sealPhase-waitFor;
       float pulse=smoothstep(-.127,.024,v);
       float t=max(v,0.);
       float light=.413+.117*sin(1.547*sealTime+star.y)+1.263*exp(-t*3.33);
       float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),1.761);
       outgoingLight*=.87;
       outgoingLight+=vec3(.085,.157,.168)*rim;
       float farFoot=length((setPoint-collarGuest)*vec3(1.,.649,1.));
       float answer=1.-smoothstep(.8,2.985,farFoot);
       if(jewel){
          // Two depths of opaque mineral inclusions behind one polished
          // face. Keep the procedural veins in the setting's own chart.
          vec3 eyeDir=normalize(vViewPosition);
          vec3 worldEye=(vec4(eyeDir,0.)*viewMatrix).xyz;
          vec3 R=(vec4(reflect(-eyeDir,normal),0.)*viewMatrix).xyz;
          vec2 deep=q+.242*(1.-rad*rad)*worldEye.xz;
          vec4 a=texture2D(collarMist,.162*deep+.218*row);
          vec4 b=texture2D(collarMist,.338*q+.532+.276*a.rg);
          float streak=smoothstep(.505,.819,b.g*.566+b.r*.263+a.b*.228);
          float vein=pow(max(0.,cos(18.36*deep.y+4.31*deep.x+8.3*a.g+6.51*b.r)),6.);
          vein*=1.-smoothstep(.071,.391,fwidth(deep.y));
          float edge=1.-smoothstep(.754,.965,rad);
          float core=pow(max(0.,1.-length(deep*vec2(1.,.97))),1.73);
          float sky=smoothstep(.032,.806,R.y+.039*b.r);
          float whitecap=smoothstep(.631,.875,dot(R,normalize(vec3(-.76,.931,.421))));
          float starPoint=pow(max(0.,dot(R,normalize(vec3(-.52,.883,.582)))),38.);
          float day=1.-.47*collarDark;
          vec3 gemLight=diffuseColor.rgb;
          outgoingLight*=.649+.341*edge-.173*streak+.137*b.g;
          outgoingLight+=edge*(.037+.621*gemLight)*(.061+.527*core+.221*streak+.113*vein);
          outgoingLight+=day*(vec3(.108,.152,.184)*(.484*sky+.806*whitecap)+vec3(1.,.937,.688)*starPoint*.521);
          outgoingLight+=vec3(.041,.072,.108)*rim*edge;
          float wave=.68+.32*cos(2.137*sealTime-.823*row-3.669*rad);
          outgoingLight+=pulse*(light*(.281+.244*core)+answer*.527*wave)*edge*(.117+1.12*gemLight);
       }else{
          float response=star.y>7.95?.248*answer:0.;
          outgoingLight+=pulse*(light+response)*(.991-.746*rad*rad)*(.153+diffuseColor.rgb);
       }
       #include <opaque_fragment>
    `)
 }
 return m
}
export function starCrest(s,parts){
 const {w}=s,b=new Batch()
 vermeil(parts)
 parts.brow=jewel(parts,b,-1,0,0,.435,.549,0x5fcda4)
 parts.stations=locations.map(([x,y],i)=>jewel(parts,b,i,x,y,.143,.174,jewels[i]))
 w.sealPhase={value:-4}
 w.collarGuest={value:vec(0,10000,0)}
 nape(s,parts,b,jewels)
 const o=b.draw(parts.parent,enamel(w));b.release()
 o.name='负春 · 五曜';o.userData.walkSite=-4
 parts.trim.push(o)
 w.masonry.push(o)
 w.actors.push(({pos}={})=>{
    if(pos)w.collarGuest.value.copy(pos)
    const wake=w.realm.has('awaken')
    w.sealPhase.value=wake?(w.realm.elapsed?.('awaken')??6):-4
 })
}
