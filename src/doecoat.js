import {T,PI,abs,min,max,sqrt,hypot,sin,cos,exp,clamp,lerp,smooth,vec,col,lit,rng,WHITE} from './base'
import model from '../assets/jiuqiu.skin'

export const snow=0xffefcd,cream=0xffdf9c,biscuit=0xd7a370,sandal=0xa86b3e,walnut=0x633534,
       dark=0x271b2b,ink=0x15283c,night=0x164357,deep=0x116373,fern=0x349282,
       leaf=0x70c8a9,haze=0xb9dbbc,frost=0xeefaf1,azure=0x9bffeb,iris=0x35999a,
       brass=0x98511a,gold=0xe29a40,champagne=0xffdf84,pale=0xfff7bb
const base=col(night),dusk=col(ink),mid=col(fern),f=col(leaf),warm=col(snow),bright=col(frost),silk=col(haze)
const spots=[]
function dapple(){
 const rnd=rng(9364)
 for(let row=0;row<4;row++)for(let j=0;j<(13-row);j++){
    let z=-763+100*j+row*42+rnd(-14,14)
    const y=1330-78*row+sin(z/136-row*.5)*21+rnd(-11,13)
    const r=rnd(18,35)*(1-.13*row)
    spots.push([z,y,r,r*rnd(.64,1.062),rnd(.56,1)])
 }
 for(let [z,y] of [[-709,964],[-618,947],[-744,891],[439,1258],[537,1190],[81,1034],[217,1022]]){
    spots.push([z,y,16.4,25,rnd(.57,1)])
 }
}
dapple()
const paNeck=t=>386+371*clamp(t)+32*sin(6.27*t+.686)
export function coat(tint,x,y,z){
 const X=abs(x)
 const tufts=sin(y*.033+z*.012)*7+5.3*sin(z*.075)
 const front=smooth(z,321,627)
 const up=smooth(y,1050,1394)
 const line=1217+sin(z*.0061)*44+.061*z
 const height=smooth(y,1253,1741)
 const bib=smooth(z-.57*(y-1308)+tufts,621,743)
 tint.copy(mid).lerp(base,.676*up+.146).lerp(f,.783*(1-up))
 tint.lerp(dusk,.679*up*(1-smooth(X,7,164)))
 tint.lerp(silk,.623*smooth(line-y,64,157))
 const girth=1-smooth(X,62,193)
 tint.lerp(warm,(1-smooth(y+tufts,945+girth*88,1123+girth*91))*(1-.438*front))
 tint.lerp(bright,.41*smooth(X,70,245)*(1-up))
 const collar=smooth(z,244,451)*smooth(y,1098,1437)
 if(collar>0){
     tint.lerp(mid,.864*height)
     tint.lerp(silk,clamp(bib*.818+height*.729)*collar)
     tint.lerp(warm,bib*.968*collar)
     tint.lerp(bright,.423*height*(1-bib*.57))
 }
 if(y>1286&&z>284&&z<1021){
    const line=paNeck((y-1348)/528)
    const strip=smooth(y,1286,1421)*(1-smooth(y,1837,1926))*
        (1-smooth(z-line+.76*(X-77)+tufts,15,194))
    tint.lerp(mid,.481*strip).lerp(silk,.254*strip)
    tint.multiplyScalar(1-.196*strip)
 }
 if(z>414)tint.lerp(warm,smooth(z+tufts,632,746)*.89*(1-smooth(y,1260,1390)))
 if(z< -627)tint.lerp(warm,smooth(-z-.46*X,682,829)*(1-smooth(y,1184-.261*X,1364-.241*X)))
 if(y>836&&y<1420&&X>85){
    for(const [u,v,w,h,k] of spots){
       const dx=abs(z-u)/w
       if(dx>1.36)continue
       const dy=(y-v-.114*(z-u))/h,R=dx*dx+dy*dy
       if(R<1.589)tint.lerp(warm,k*(1-smooth(R,.512,1.437))*smooth(X,85,128))
    }
 }
 if(y<1010){
     const elevation=y+tufts-76*cos(z*.021)
     const edge=1-smooth(elevation,465,783)
     const run=1-smooth(y,348,589)
     tint.lerp(bright,(1-smooth(y,621,977))*.862)
     tint.lerp(mid,edge*.887).lerp(base,run*.96)
     tint.lerp(dusk,(1-smooth(y,186,392))*.852)
     tint.lerp(warm,1-smooth(y+tufts,84,127))
 }
 return tint.multiplyScalar(.978+.018*cos(3.452*y+4.37*z)+.029*sin(z*.243-y*.093))
}
export function hairSurface(){
 const mat=lit(WHITE,{vertexColors:true,side:T.DoubleSide,specular:0x282523,shininess:27})
 mat.customProgramCacheKey=()=> 'stag-dappled-silk'
 mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 pelage;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npelage=position;')
    s.fragmentShader='varying vec3 pelage;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=pelage.xyz;
      float leg=1.-smoothstep(750.,984.,p.y);
      float shaft=mix(p.y+.117*p.z-.064*p.x,p.x*.57+p.z*.95,leg);
      float root=mix(.52*p.z+.73*p.x,p.y,leg);
      float w=shaft+.47*root+.00185*p.x*p.y;
      float a=shaft*1.74+.66*sin(w*.327+p.z*.047)+.98*cos(p.x*.167+root*.049);
      float b=shaft*3.22+1.86*cos(w*.712+p.x*.123+p.y*.019)+1.347*sin(p.x*.79+a);
      float grain=.023*sin(a)*(1.-smoothstep(.53,2.83,fwidth(a)))+.083*cos(b)*(1.-smoothstep(.49,2.86,fwidth(b)));
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight*=1.+grain;
      outgoingLight+=vec3(.099,.146,.151)*rim;
      #include <opaque_fragment>
    `)
 }
 return mat
}
export function deerSkin(skin){
 const {buffer,byteOffset}=model
 const [nv,ni]=new Uint32Array(buffer,byteOffset,2)
 const data=new Int16Array(buffer,byteOffset+8,nv*3),faces=new Uint16Array(buffer,byteOffset+8+nv*6,ni)
 const pos=new Float32Array(nv*3),colors=new Float32Array(nv*3)
 const indices=new Uint16Array(nv*4),weights=new Float32Array(nv*4),shade=col(0)
 for(let i=0;i<nv;i++){
    const j=i*3,x=pos[j]=data[j]/13,y=pos[j+1]=data[j+1]/13,z=pos[j+2]=data[j+2]/13
    coat(shade,x,y,z).toArray(colors,j)
    skin(x,y,z,indices,weights,4*i)
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(new T.BufferAttribute(faces,1))
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
 geo.setAttribute('skinIndex',new T.BufferAttribute(indices,4))
 geo.computeVertexNormals()
 return geo
}
