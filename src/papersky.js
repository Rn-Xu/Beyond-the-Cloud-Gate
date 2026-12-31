// 纸上千山 · An ink relief of Star Pavilion grows from the actual letter.
// The positions and colours of the four lanterns follow the two towers.
// The sculpture only reads exploration progress. It cannot grant a lamp.
import {T,PI,tau,half,sin,cos,abs,max,min,pow,lerp,smooth,clamp,col,vec,rng,group,mesh,flat,glow,canvasMap,Batch,surface,WHITE} from './base'
import {pair,weld} from './craft'
import {spun} from './springclay'
import {silkCentre,silkY} from './scrollpainting'
const ink=0x132e3b,carbon=0x17354a,pale=0xc0d1b8,azure=0x326072,celadon=0x549994,grass=0x154a49,
 wine=0x943929,cinnabar=0xc44c29,ecru=0xffdf9a,copper=0xd39a54,haze=0x90b8aa,peach=0xff9c86
const NAMES='春夏秋冬'
const side=.167,base=.031,bank=-.008,tiers=[.058,.129,.2]
export const unfold=(e,k)=>smooth(e,.591+.216*k,1.397+.216*k)*(1-smooth(e,8.51+.161*(1-k),9.382+.161*(1-k)))
export const widen=v=>.468+.532*smooth(v,.454,.849)
export const scrollDuration=10.4
export const spill=e=>smooth(e,.114,.903)*(1-smooth(e,8.516,scrollDuration))
const lampPoint=k=>[(k<2?-1:1)*side,base+tiers[1+k%2]-.031,bank+.003]
function ridge(b,X,Z,rx,rz,H,dx,dz,shade,seed,coarse){
 const n=coarse?20:30,L=coarse?13:19
 const g=surface(n,L,(u,v)=>{
    const a=u*tau
    const strata=.176*sin(5*a+seed)+.072*sin(9*a-seed+.3*v)+.078*cos(3*a+v)
    // Yuan-style faceted ridges with short shelves of stone. Asymmetric
    // lips and offset summits keep silhouettes distinct under a turn.
    const tier=Math.floor(v*5+.18),crease=((tier+seed)*11.4)%tau
    const level=.062*sin(tier*17.1+seed)+.033*cos(3*a+tier*.525)+.043*sin(v*17.531+seed)
    const shelf=(1.-.81*v**(1.06+.67*abs(sin(seed))))*(.968+strata+level)
    const taper=shelf*(.99-.361*smooth(v,.87,1.))
    const h=H*v*(1.+.021*cos(5*a+seed+v*5)+.036*sin(3*a+seed-2*v))
    const p=sin(tau*v*.847)*.126*sin(seed+.73)*H
    const x=X+dx*v+rx*sin(a)*taper+p+.043*rx*cos(crease)*sin(PI*v),z=Z+dz*v+rz*cos(a)*taper+rz*.077*sin(8*v)
    let t=col(shade).lerp(col(ink),.466*v).lerp(col(pale),.489*(1-v)**4)
    t.lerp(col(0x95b093),.29*smooth(v,.69,.95)*smooth(cos(6*a+seed),-.12,.94))
    t.multiplyScalar(.852+.265*cos(5*a+seed)+.124*sin(10*a-v)+.102*cos(3*a)+.139*sin(crease))
    return [x,h,z,u,v,t]
 })
 b.add(weld(g,n),WHITE)
 // Cap the rocks as a fan around the weathered summit.
 const q=g.attributes.position,pt=i=>[q.getX(i),q.getY(i),q.getZ(i)]
 const peak=[X+dx+sin(tau*.847)*.126*sin(seed+.73)*H,H*1.018,Z+dz+rz*.077*sin(8)]
 const lid=surface(n,1,(u,v,i)=>v?peak:pt(L*(n+1)+i))
 const idx=lid.index.array
 lid.setIndex(Array.from({length:n},(_,i)=>[idx[6*i],idx[6*i+1],idx[6*i+2]]).flat())
 b.add(lid,shade)
 return peak
}
function pine(b,x,y,z,S,k){
 b.frame(x,y,z,k,()=>{
    const stem=[[0,0,0],[.002,.014,0],[-.007,.027,0],[-.004,.042,.002],[-.012,.049,.003]]
    b.tube(ink,stem,.0033,9,5,.00067)
    for(let i=0;i<5;i++){
       const d=i%2?1:-1,p=stem[(i>>1)+1],x=p[0]+d*(.019-i*.002),y=.024+i*.007,z=.004*cos(i)
       b.tube(carbon,[p,[x*.819,y-.008,z-.003],[x,y,z]],.00179,5,4,.0006)
       for(let k=0;k<3;k++){
          const X=x+(k-1)*.0087,Y=y+sin(k*1.7)*.0057
          b.egg(k===1?grass:k?0x367570:0x124757,X,Y,z+.003*sin(i+k),.012,.0053,.009,0,6,.17*k,i,.142*d)
       }
    }
 },S)
}
function arch(b,low){
 // The red bridge is made of a bowed plank deck, a stone arch and
 // separate handrails. Its feet sit on the two sandstone revetments.
 const z=bank+.009,span=.118,h=s=>.0316+.024*(1-s*s),n=low?15:23
 const profile=(s,v)=>[s*span,h(s)-.011-.0032*s*s,z+v*.018]
 for(let d of pair){
    b.add(surface(n,1,(t,v)=>{
       const s=t*2-1,pt=profile(s,d)
       return [pt[0],v?h(s):pt[1],pt[2]]
    }),wine)
    for(let [r,off,c]of [[.0028,-.0027,ecru],[.00193,.014,cinnabar]]){
       for(let [start,end]of d===1&&off>0?[[-1,-.204],[.204,1]]:[[-1,1]]){
          const q=Array.from({length:13},(_,i)=>{
             const s=lerp(start,end,i/12)
             return [s*span,h(s)+off,z+.018*d]
          })
          b.tube(c,q,r,n,5,r)
       }
    }
    for(let i=0;i<11;i++){
       if(d===1&&i===5)continue
       const s=(i-5)/5
       b.cyl(cinnabar,s*span,h(s)+.0071,z+.018*d,.00234,.018,.0021,0,6)
       if(!(i%2))b.egg(ecru,s*span,h(s)+.017,z+.018*d,.003,.0046,.003,0,6)
    }
 }
 b.add(surface(n,1,(t,v)=>{const s=t*2-1;return [s*span,h(s),z-.018*(2*v-1)]}),copper)
 b.add(surface(n,1,(t,v)=>profile(2*t-1,2*v-1)),carbon)
}
// Four separate curved pitches. The four shared roll ridges carry the
// final upward kick of each corner.
function roof(b,y,w,top,low){
 const H=top?.043:.021
 for(let i=0;i<4;i++){
   b.frame(0,y,0,half*i,()=>{
     const at=(s,t,h=0)=>{
        const r=w*lerp(top?.055:.577,1,t)
        const u=H*(1-t)**2+.018*s**4*t*t+.0031*s*s*t
        return [s*r,u+h,r]
     }
     const g=surface(low?8:12,low?4:6,(u,v)=>{
       const s=u*2-1
       const p=at(s,v),c=col(azure).lerp(col(carbon),.897*v).lerp(col(haze),.339*abs(s)**4)
       return [...p,u,v,c]
     },true)
     b.add(g,WHITE)
     for(let i of [-1,1]){
       b.tube(i===-1?ink:0xd9b174,Array.from({length:11},(_,k)=>at(k/5-1,1,-.002+i*.002)),.00171,11,5,.00171)
     }
     b.tube(copper,Array.from({length:8},(_,k)=>at(1,k/7,.0011)),.00269,9,6,.0019)
     if(!low)for(let i=-3;i<=3;i++){
       b.tube(i%2?celadon:carbon,Array.from({length:6},(_,k)=>at(i/4,k/5,.00046)),.00074,6,4,.00074)
     }
     const tip=at(1,1,.0021)
     b.egg(copper,...tip,.0025,.0038,.0025,0,6)
   })
 }
}
function pagoda(b,low){
 b.box(ink,0,.0037,0,.128,.0074,.122)
 b.box(copper,0,.009,0,.125,.0032,.116)
 for(let i=0;i<3;i++){
    const w=.0515-i*.0036,y=tiers[i],h=i?.071:.05
    b.box(carbon,0,y-.003,0,w*2.23,.006,w*2.23)
    b.box(cinnabar,0,y-.008,0,w*2.14,.006,w*2.14)
    b.box(ecru,0,y-.0107,0,w*2.17,.0018,w*2.17)
    b.box(ink,0,y-.005,0,w*1.58,.015,w*1.58)
    for(let d of pair){
       for(let e of pair){
          const x=w*.83*d,z=w*.83*e
          b.cyl(wine,x,y-.5*h,z,.0049,h,.0042,0,7)
          b.cyl(ecru,x,y-.015,z,.0056,.003,.0056,0,7)
          b.box(azure,x,y-.014,z,.0142,.0058,.0142)
       }
       b.box(i?0x28565a:0xd6b580,w*.839*d,y-h*.498,0,.0025,h*.727,w*1.58)
       for(let j=-2;j<=2;j++){
          b.box(i?azure:wine,w*.872*d,y-h*.5,w*j*.292,.0026,h*.771,.0024)
       }
    }
    b.box(i?carbon:0xffd488,0,y-h*.5,-w*.79,w*1.56,h*.81,.004)
    if(!i)for(let j=-3;j<=3;j++)b.box(wine,w*j*.178,.03,w*.775,.0027,.039,.0046)
    if(i)b.box(ink,0,y-.0028,0,w*1.265,.0056,w*1.265)
    roof(b,y,.079-.0062*i,i===2,low)
 }
 b.cyl(copper,0,.249,0,.0047,.021,.0027,0,9)
 b.egg(ecru,0,.259,0,.0057,.0061,.0057,0,8)
 b.cyl(ink,0,.269,0,.0023,.019,.0001,0,7)
}
function landscape(b,low){
 const tops=[
   [-.073,-.143,.084,.034,.192,.012,-.003,0x567c83,1],[.02,-.146,.069,.034,.236,.003,.002,0x537888,4.3],
   [.084,-.143,.081,.033,.142,.023,.006,0x8da791,1.76],[-.019,-.116,.068,.022,.149,.011,.004,celadon,8.23],
   [.054,-.114,.044,.02,.106,-.008,.006,0x376168,1.7],[-.216,-.144,.043,.031,.162,-.013,.005,0x35616c,3.6],
   [.214,-.144,.042,.034,.197,.018,.006,0x609187,2.4],[-.252,.113,.024,.024,.052,.004,.002,grass,3.23],
   [.241,.124,.026,.028,.071,-.003,-.003,0x486d66,5.01]
 ].map(p=>ridge(b,...p,low))
 b.mountainEnd=b.faces
 b.trees=[]
 for(let [i,size,yaw]of [[1,.387,.74],[0,.441,-.41],[7,.832,.07],[8,.783,-.52],[3,.595,-.14],[4,.609,.63]]){
    const [x,y,z]=tops[i]
    b.trees.push([x,y-.004,z])
    pine(b,x,y-.004,z,size,yaw)
 }
 b.peaksEnd=b.faces
 for(let d of pair){
    b.frame(d*side,0,bank,0,()=>{
        spun(b,[[0,0,grass],[.0001,.096,grass,.006],[.007,.091,celadon,.008],
          [.009,.088,haze,.004],[.018,.084,azure,.004],[.028,.088,ink],[base,.088,0xb8b49b],[base,0,pale]],
          low?18:32,t=>cos(t*7),0)
        for(let i=0;i<4;i++){
           b.box(i===3?ecru:haze,0,.00385+i*.007633,.119-i*.0114,.044,.0077,.0114)
        }
    })
 }
 arch(b,low)
 // T-junction. Five ascending treads join a plank jetty to the open
 // centre of the bridge. Every board rests on the same two stringers.
 for(let i=0;i<11;i++){
    const t=i/10,h=.012+.00858*max(0,i-5)
    b.box(i%3?0x925234:0xa35c33,0,h-.003,.14-t*.115,.044,.006,.01139)
    if(i>5)b.box(wine,0,h-.0075,.14-t*.115+.0041,.043,.003,.0028)
    for(let d of pair)b.cyl(copper,d*.018,h,.14-t*.115,.00102,.00039,.00102,0,5)
 }
 for(let d of pair){
    const x=d*.019
    for(let i of [0,5,8]){
       const z=.144-i*.0115,h=.024+.00858*max(0,i-5)
       b.cyl(ink,x,h*.5,z,.00231,h,.00221,0,7)
       b.cyl(copper,x,h,z,.00281,.0021,.00261,0,6)
    }
    b.box(ink,d*.0155,.004,.113,.004,.004,.068)
    b.rod(ink,[d*.0155,.003,.0825],[d*.0155,.046,.022],.0037,.0037,0,6)
    b.tube(cinnabar,[[x,.022,.082],[x,.03,.071],[x,.064,.02]],.00136,7,5,.00136)
    for(let i=0;i<5;i++){
       const sign=i%2?d:-d
       b.tube(i<3?haze:azure,Array.from({length:7},(_,j)=>{
          const x=.027+.144*j/6
          return [x*d,.0016,.11+i*.015+.007*sin(1.28*j+.53*i+sign)]
       }),.00154,12,4,.00021)
    }
 }
}
// The base fits the undulations of the painted page itself. Vertex colour
// catches a soft key from the window, giving the ink a matte paper finish.
function etched(b,y0=0){
 const g=b.geo(),{color,position:p,normal:n}=g.attributes
 for(let i=0;i<p.count;i++){
    const y=p.getY(i)+y0
    if(y<.023){
       const h=silkY(p.getX(i),p.getZ(i))-.00388
       p.setY(i,p.getY(i)+h*(1-smooth(y,.001,.02)))
    }
    const s=.631+max(0,-.411*n.getX(i)+.69*n.getY(i)+.39*n.getZ(i))*.551
    color.setXYZ(i,color.getX(i)*s,color.getY(i)*s,color.getZ(i)*s)
 }
 g.computeBoundingSphere()
 return g
}
export function relief(low=false){
 const land=new Batch(),house=new Batch()
 landscape(land,low);pagoda(house,low)
 const map=etched(land)
 if(__DEBUG__)Object.assign(map.userData,{trees:land.trees,rockEnd:land.mountainEnd,highEnd:land.peaksEnd})
 return [map,etched(house,base)]
}
function lanternFace(k){
 const map=canvasMap(256,176,(ctx,W,H)=>{
    const c=['#ef947e','#86cba7','#f8b750','#98beda'][k]
    const wash=ctx.createLinearGradient(0,0,0,H)
    wash.addColorStop(0,c);wash.addColorStop(.48,'#fff1ce');wash.addColorStop(1,c)
    ctx.fillStyle=wash;ctx.fillRect(0,0,W,H)
    for(let i=0;i<W;i+=16){ctx.fillStyle='#4a2a141a';ctx.fillRect(i,0,1,H)}
    ctx.fillStyle='#743b26';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='bold 117px KaiTi, STKaiti, serif'
    for(let s of [-1,1]){
       ctx.save();ctx.translate(s===1?128:0,93);ctx.scale(.431,1);ctx.fillText(NAMES[k],0,0);ctx.restore()
    }
 })
 const material=flat(WHITE,{map,side:T.DoubleSide})
 const section=[[-.021,.011],[-.016,.018],[-.007,.022],[.007,.022],[.016,.018],[.021,.011]]
 const geo=surface(24,5,(u,v,i,j)=>{
    const [h,r]=section[j],a=(u-.5)*tau
    return [r*sin(a),h,r*cos(a),u,v]
 })
 return {geo,material}
}
export function pageScene(s,x,y,z,colors){
 const {w,p}=s
 const root=group(p,x+silkCentre.x,y+.00414,z+silkCentre.z)
 root.name='云鲸记 · 纸上千山'
 const [ground,tower]=relief(!!w.compact)
 const rocks=mesh(root,ground,w.pal.light),parts=[],lamps=[]
 const trim=new Batch()
 for(let k=0;k<2;k++){
    const floor=group(root,(k?1:-1)*side,base,bank)
    floor.name=k?'东阁 · 秋冬':'西阁 · 春夏'
    parts.push(floor);mesh(floor,tower,w.pal.light)
    for(let j=0;j<2;j++){
       const n=2*k+j,at=lampPoint(n),c=colors[n]
       const h=at[1]-base,z=.022
       const {geo,material}=lanternFace(n)
       const face=mesh(floor,geo,material,0,h,z)
       face.name=NAMES[n]+'灯'
       const glowlet=glow(floor,w.maps.glow,c,0,h,z+.014,.128,.0)
       lamps.push({face,glowlet,h,z,c})
       if(!k)for(let d of pair){
          trim.cyl(copper,0,h+.022*d,z,.013,.003,.013,0,10)
          trim.cyl(ink,0,h+.028*d,z,.0021,.012,.0021,0,7)
       }
    }
 }
 const bonds=etched(trim,base)
 for(let part of parts)mesh(part,bonds,w.pal.light)
 const ember=glow(root,w.maps.glow,0xffcc72,0,.09,.052,.049,1)
 const flecks=new Batch()
 flecks.egg(ecru,0,0,0,.00323,.0049,.00323,0,7)
 const spark=mesh(root,flecks.geo(),w.pal.light)
 const guide=new Batch()
 for(let k=0;k<45;k++){
    const a=tau*k/45
    guide.egg(k%3?ecru:copper,.035*cos(a),0,.035*sin(a),.00176,.00152,.00176,0,5)
 }
 const ring=mesh(root,guide.geo(),w.pal.light,0,.025,.172)
 root.visible=false
 const focus=root.getWorldPosition(vec())
 let now={active:false}
 const f=vec(),to=vec()
 function animate({pos,t}){
    const r=w.realm,e=r?.elapsed('annals')??1e6
    if(e<0||e>=scrollDuration||pos.distanceToSquared(focus)>=28**2){
       root.visible=false
       if(w.flood)w.flood.value=0
       if(now.active)now={active:false}
       return
    }
    root.visible=true
    const open=spill(e)
    if(w.flood)w.flood.value=smooth(e,.011,.537)*(1-smooth(e,9.42,scrollDuration))
    rocks.position.y=.00079*(1-open)
    rocks.visible=open>.004
    rocks.scale.y=max(.002,open)
    const mask=lamps.reduce((m,l,k)=>m|(r.has('season-'+k)?1<<k:0),0)
    let next=0
    while(next<4&&mask&(1<<next))next++
    for(let k=0;k<2;k++){
       const part=parts[k],show=unfold(e,k),fold=widen(show)
       part.visible=show>.002;part.position.y=base*open+rocks.position.y
       part.scale.set(fold,max(.001,show),fold)
       for(let j=0;j<2;j++){
          const n=k*2+j,l=lamps[n],lit=!!(mask&(1<<n))
          const wave=.5+.5*sin(e*3.32-n*.711),v=lit?1.37+.159*wave:n===next?.47+.154*wave:.225
          l.face.material.color.setRGB(v,v,v*(lit?.933:1.014))
          l.glowlet.visible=show>.65&&lit
          l.glowlet.position.z=l.z+.023
          l.glowlet.material.opacity=(.466+.153*wave)*show
       }
    }
    // A single grain of gold leaves the southern pier, then marks the
    // lowest unlit storey. Once the four lamps are lit, trace the ferry rune.
    const lift=smooth(e,1.253,1.719)*(1-smooth(e,8.39,8.781))
    spark.visible=ember.visible=lift>.001
    ring.visible=next===4&&lift>.01
    ring.scale.setScalar(lift)
    if(ember.visible){
       const u=clamp((e-1.364)/1.389),v=smooth(u)
       if(next<4){
          const [x,y]=lampPoint(next)
          f.set(0,.028,.146);to.set(x,y,bank+.074);f.lerp(to,v)
          f.y+=sin(u*PI)*.069+.004*sin(e*4.41)
          f.x+=.031*sin(e*2.285)*v;f.z+=.005*cos(e*2.285)*v
       }else{
          const a=tau*(e-1.36)/2.241
          f.set(.035*cos(a),.029,.172+.035*sin(a))
       }
       spark.position.copy(f);spark.scale.setScalar(lift)
       ember.position.copy(f);ember.material.opacity=lift*(.809+.136*sin(e*4.419))
    }
    if(__DEBUG__)now={active:true,e,mask,next,open,ink:w.flood?.value,heights:parts.map(p=>p.scale.y),pier:ring.visible,
       at:root.position.toArray(),grain:ember.visible?f.toArray():null}
 }
 w.actors.push(animate)
 if(__DEBUG__)w.readStudy={root,parts,lamps,rocks,inspect:()=>now}
}
