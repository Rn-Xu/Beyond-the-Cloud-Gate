// Continuous water-cut stones. The moss line, wet line and all attached
// plants are sampled in the same coordinates as the walkable surface.
import {T,tau,PI,abs,rng,min,max,lerp,smooth,clamp,pow,sin,cos,sqrt,col,vec,mesh,WHITE,STONE,surface} from './base'
import {weld} from './craft'
import {pa} from './carving'
import {herbarium,reed,fern,broadleaf,bogIris,starflower} from './herbarium'
const charcoal=col(0x505966),quartz=col(0xc6c3ae),lichen=col(0x828950)
const height=[-.711,-.668,-.573,-.441,-.291,-.171,-.061,.074,.169,.273,.352,.447,.533,.613,.72,.801,.879,.944,.978,.995,1]
const width=[.0004,.34,.633,.793,.881,.966,1.008,.99,.938,.926,.914,.894,.93,.924,.877,.81,.703,.57,.391,.211,.0004]
function bankShape(x,z,rx,h,rz,seed,tree){
 const roll=rng(941*seed+3),a0=roll(.27,6.24),w=roll(.37,.77)
 const bend=roll(-.171,.171),slip=roll(.031,.122)
 const k0=roll(-.087,.176),k1=roll(-.074,.114)
 const wet=roll(.16,.333),fold=roll(.19,.278)
 const toe=tree?.431:max(.242,h-.057)
 // No open seam and no faked stone cap. Small flutes propagate
 // continuously over the lip and taper before arriving at either pole.
 function at(a,t){
    const sn=sin(a),cs=cos(a),u=pa(height,t),d=pa(width,t)
    const skirt=sin(t*PI),ripple=sin(4*a+a0)*.052+sin(7*a-a0*1.54)*.033
    const broad=sin(3*a+a0*.779)*.081+cos(2*a+.318*a0)*.062
    const tilt=d*(sn*k0+cs*k1)
    const basin=.094*sin(a*3+u*3.688+a0)+.059*cos(2*a-5.514*u+a0*1.826)
    const line=u+tilt+.048*sin(a*2+.943*u+a0)*d
    const seam=abs(cos((.78*line+.146)*PI/fold-.67))
    const planes=smooth(seam,.009,.416)*.041-.022
    const creep=abs(sin(a*4.+2.476*line+4.741*cs))
    const nick=(1-smooth(creep,0,.334))*.034*smooth(t,.319,.841)
    const wave=.039*cos(14*a+.816*u+1.767*a0)+.014*sin(28*a-4.653*u)
    const k=1+(ripple+planes+wave-nick)*skirt+broad+basin*.344
    const X=x+rx*(sn*d*k+slip*u*.77+bend*d*cs)
    const Z=z+rz*(cs*d*k*.967+u*bend*.326)
    const U=u*toe+(u<0?u*(.697-.281*toe):0)
    const Y=U+d*(.424*tilt+.254*basin+.116*ripple+.107*wave)*min(.973,.55+toe*.62)
    return [X,Y,Z,planes,nick,basin]
 }
 const n=52,m=30,cache=[]
 const g=surface(n,m,(u,t,i,j)=>{
    if(i===n)return cache[j]
    const a=u*tau,[X,Y,Z,seam,nick,basin]=at(a,t)
    const submerged=1-smooth(Y,.092,.143)
    const tideLine=1-smooth(abs(Y-.112),.004,.046)
    const grain=sin(a*4+11.61*t+a0)*.541+sin(11.3*X+5.41*Z-3.91*Y)*.286+.143*cos(Z*17.34+X*13.87)
    const shade=clamp(.56+seam*6.77-nick*4.42+.669*basin+grain*.141)
    const patch=smooth(t+grain*.166+seam*2.361,.502+.11*w,.836+.121*w)
    const green=patch*(.156+.844*smooth(Y,.064,.234))
    const c=charcoal.clone().lerp(quartz,shade).lerp(lichen,.462*green)
    c.multiplyScalar((.668+.307*t-.106*submerged-.074*tideLine)*(1-.453*smooth(nick,.001,.033)))
    const entry=[X,Y,Z,green,.667+.29*t,c]
    if(!i)cache[j]=entry
    return entry
 })
 weld(g,n);delete g.gridSize
 g.setAttribute('atlas',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(STONE),1))
 g.computeBoundingSphere()
 return {g,at}
}
export function stoneMargin(s){
 const {w,p}=s,herbs=herbarium(s),m=w.pal.arch.clone()
 m.specular=col(0x111519);m.shininess=16
 m.customProgramCacheKey=()=> 'ling-bi-shi'
 m.onBeforeCompile=shader=>{
    w.pal.arch.onBeforeCompile(shader)
    shader.fragmentShader='#define GARDEN_STONE\n'+shader.fragmentShader
 }
 const margin=[]
 function stone(x,z,r,h,d,seed,tree=false){
    // At both stair exits there is a landing. Clear that lane on the
    // flat as well as at the water line. No enclosing ellipse is added.
    const exit=abs(abs(x)-4.495)<.18&&z>5
    const bell=z< -6&&abs(x)<4.1
    if(exit){d*=.679;z+=.296}
    if(bell){d*=.718;z-=.114}
    const {g,at}=bankShape(x,z,r,h,d,seed,tree)
    const o=mesh(p,g,m)
    o.name='汀石 · '+(tree?'抱根 ':'水痕 ')+seed
    o.userData.walkSite=s.data.id
    o.receiveShadow=true
    w.masonry.push(o);margin.push(o)
    const rnd=rng(9563+seed)
    const sprouts=tree?4:rnd()<.371?3:6
    for(let n=0;n<sprouts;n++){
       const k=rnd(),a=tau*(n*.38197+k*.523)
       const t=tree?rnd(.612,.835):rnd(.598,.974)
       const [X,Y,Z]=at(a,t)
       if(Y<.129||abs(X)<1.38&&Z>0)continue
       const species=n===3&&seed%4===1?bogIris:seed%7===3&&n===0?starflower:
          n===0?broadleaf:n%3===1?reed:fern
       const scale=rnd(.187,.529)*(species===bogIris?1.38:species===fern?.737:1)
       herbs.place(species,vec(X-.023*sin(a),Y-.014,Z-.023*cos(a)),scale,a+.17*seed,
          n%3===0?0xf9f1ca:n%2===0?0xc2e2cf:0xd9dda9,.13*cos(a),.16*sin(a))
    }
    return o
 }
 function commit(){
    herbs.commit()
    w.actors.push(({pos})=>{
       for(let o of margin){
          const c=o.geometry.boundingSphere.center
          o.visible=(pos.x-p.position.x-c.x)**2+(pos.y-p.position.y-c.y)**2+(pos.z-p.position.z-c.z)**2<(w.compact?52:85)**2
       }
    })
    if(__DEBUG__)w.waterMargins=margin
 }
 return {stone,commit}
}
