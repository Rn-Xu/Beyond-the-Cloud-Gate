// Paired market lights. The paper, blackwood skeleton and chased brass
// share the same meridians. Coordinates are in metres relative to the flame.
import {T,tau,PI,half,sin,cos,min,max,smooth,tint,vec,group,mesh,surface,lit,glow,Batch,WHITE} from './base'
import {pair,gilt,bronze,wire,turn} from './craft'
import {metalBounce} from './fairlight'
import {fairSilk} from './fairsilk'

const nut=0x391a17,mahogany=0x772916,red=0xa3371f,pin=0xbd7436,cel=0x386562,blue=0x183739
const extent=.652,arm=.659,lip=.267
const radial=v=>.166+.099*(1-(2*v-1)**2)+.01*sin(PI*v)
const point=(a,v,extra=0)=>{
   const r=radial(v)+extra
   return [sin(a)*r,(2*v-1)*lip,cos(a)*r]
}
function skin(sun,high){
   const b=new Batch(),n=high?16:6,m=high?14:6
   for(let k=0;k<4;k++){
      b.add(surface(n,m,(u,v)=>{
         const a=k*half+(2*u-1)*extent
         const fold=cos(u*8*tau)
         const softness=1-.355*(2*u-1)**6-.37*(2*v-1)**4
         return [...point(a,v,high?.0019*fold:0),.005+(sun?.5:0)+.49*u,.008+.984*v,
            tint(WHITE,softness*(1+(high?.072*fold:0)))]
      }),WHITE)
   }
   return b.geo()
}
function mounts(high){
   const b=new Batch(),n=high?40:16
   // Narrow, solid side strips hold both panels of each corner.
   for(let k=0;k<4;k++){
      const middle=(k+.5)*half
      b.add(surface(high?4:2,high?14:6,(u,v)=>{
         const a=middle+(half*.5-extent)*(2*u-1)
         return [...point(a,v),u,v,Math.abs(.5-u)>.314?nut:mahogany]
      }),WHITE)
      for(let side of pair){
         const a=k*half+side*extent
         const sp=Array.from({length:11},(_,i)=>point(a,i/10,.0027))
         b.tube(nut,sp,.0094,high?15:6,high?7:4)
         if(high)b.tube(pin,sp.map(([x,y,z])=>[1.031*x,y,1.031*z]),.0033,15,5)
      }
      if(high){
         b.frame(0,0,0,middle,()=>{
            const bud=(h,q=0)=>[0,h,radial(h/(2*lip)+.5)+q]
            b.egg(pin,...bud(0,.004),.025,.048,.011,0,10)
            b.egg(cel,...bud(0,.012),.017,.032,.009,0,9)
            for(let d of pair){
               b.rod(gilt,bud(.047*d,.004),bud(.157*d,.011),.0034,.0029,0,5)
               for(const [y,r]of [[.081,.006],[.148,.009],[.188,.005]])b.egg(wire,...bud(d*y,r*.513),r,r*1.67,r,0,9)
            }
         })
      }
   }
   // The shadowed inner shoulder returns to the paper instead of
   // leaving the bottom open when viewed directly from underneath.
   const collar=[[.229,.192,mahogany],[.241,.207,bronze],[.246,.208,wire],[.25,.205,mahogany],[.266,.199,nut],[.27,.209,pin],[.275,.21,gilt],[.279,.207,bronze],[.293,.177,red],[.307,.132,nut],[.31,.134,gilt],[.316,.132,bronze],[.319,.112,nut],[.321,.095,mahogany],[.321,.032,mahogany],[.324,.029,pin],[.324,.001,bronze]]
   for(let d of pair){
      const ring=collar.filter((_,i)=>high||[0,2,5,7,9,11,14,16].includes(i)).map(([y,r,c])=>[y*d,r,c])
      if(d<0)ring.reverse()
      turn(b,0,0,0,ring,n)
      if(high)for(let i=0;i<16;i++){
         const a=i*tau/16
         b.egg(i%2?gilt:wire,.203*sin(a),d*.258,.203*cos(a),.0056,.0052,.0056,0,6)
      }
   }
   b.cyl(bronze,0,.349,0,.056,.054,.041,0,high?20:10)
   b.cyl(gilt,0,.341,0,.058,.012,.058,0,high?20:10)
   b.rod(mahogany,[0,.367,0],[0,arm,0],.012,.009,0,8)
   b.egg(blue,0,.438,0,.032,.054,.032,0,high?16:7)
   b.cyl(pin,0,.438,0,.033,.01,.033,0,high?20:9)
   if(high)for(let y of [.389,.486,.608]){
      b.egg(gilt,0,y,0,.017,.018,.017,0,9)
      b.ring(wire,0,y+.009,0,.015,.003,half,0,0,12,5)
   }
   b.egg(blue,0,-.338,0,.037,.04,.037,0,high?18:9)
   b.ring(gilt,0,-.38,0,.026,.0068,0,0,0,high?20:9,6)
   return b.geo()
}
function knot(high){
   const b=new Batch()
   b.ring(pin,0,-.021,0,.019,.0056,0,half,0,high?17:9,6)
   b.cyl(nut,0,-.057,0,.012,.051,.012,0,7)
   b.egg(red,0,-.079,0,.034,.047,.03,0,high?14:8)
   b.cyl(pin,0,-.11,0,.03,.021,.029,0,high?16:9)
   if(high){
      for(let d of pair){
         b.ring(mahogany,d*.029,-.068,0,.022,.0062,0,0,0,14,6)
         b.ring(pin,d*.029,-.068,.003,.016,.0028,0,0,0,14,5)
         b.egg(gilt,0,-.081,d*.027,.017,.017,.012,0,7)
         b.egg(cel,0,-.082,d*.035,.011,.011,.009,0,8)
      }
   }
   const m=high?11:6
   for(let i=0;i<m;i++){
      const a=i*tau/m,r=high?.0089:.0152
      const line=[[.014,-.113],[.023,-.143],[.032,-.193],[.029,-.238],[.043+.008*sin(4*a),-.296+.021*sin(7*a)]]
      b.tube(i===4||i===10?gilt:i%3===0?0xe44a22:0xb4220a,line.map(([rad,y],j)=>[sin(a+.053*j)*rad,y,cos(a+.053*j)*rad]),r,high?7:3,high?6:4,r*.49)
   }
   b.egg(mahogany,0,-.181,0,.022,.076,.022,0,8)
   return b.geo()
}
export function fairSwing({phase,d,q,noose,pivot},t,dist){
   const idle=1-smooth(dist,900,1750)
   const gust=.681+.269*cos(t*.533+phase)
   const pull=idle*gust
   const side=sin(1.843*t+phase),wave=sin(2.381*t+phase*.67)
   pivot.rotation.set(pull*(wave*.038+side*.013),.041*side*idle-.419*d*q,pull*(.061*side-.019*wave),'YXZ')
   noose.rotation.set(-pivot.rotation.x+.074*pull*sin(2.381*t+phase*.67-.591),0,
      -pivot.rotation.z+.153*pull*sin(1.843*t+phase-.446))
   return wave
}
export function lampForge(rich){
   return {mount:mounts(rich),knot:knot(rich),moon:skin(false,rich),sun:skin(true,rich)}
}
export const lampJoint=-.389
function fixtures(w){
   const map=fairSilk(w)
   const lacquer=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:27,specular:0x593415,emissive:0x180803})
   metalBounce(w,lacquer)
   const paper=lit(WHITE,{map,emissiveMap:map,emissive:0xfff2df,vertexColors:true,side:T.DoubleSide,shininess:7,specular:0x050303})
   const levels=[true,false].map(lampForge)
   const items=[]
   function show(o,t,pos){
      const {home,pivot,shade,cage,paper,base,noose,shine,phase,d,q}=o
      const dist=pos.distanceToSquared(home)
      base.visible=dist<147*147
      if(!base.visible)return
      const high=dist<(w.compact?9:15)**2
      const g=levels[high?0:1]
      paper.geometry=d>0?g.sun:g.moon
      cage.geometry=g.mount;noose.geometry=g.knot
      const wave=fairSwing(o,t,dist)
      shine.visible=dist<46*46
      shine.material.opacity=(.077+.256*w.dark.value)*(.934+.048*wave+.03*sin(t*6.142+phase))
      shade.updateWorldMatrix(true,false)
      o.light.setFromMatrixPosition(shade.matrixWorld)
   }
   w.actors.push(({t,pos})=>{
      const n=w.dark.value
      paper.emissiveIntensity=.257+.765*n+.027*n*sin(t*2.318)
      paper.color.setRGB(.787-.205*n,.669-.16*n,.582-.043*n)
      for(const o of items)show(o,t,pos)
   })
   return {paper,lacquer,levels,items}
}
export function fairLamp(s,x,y,z,d,q){
   const {w,p,b}=s,all=w.fairLights??=fixtures(w)
   const g=all.levels[1]
   const base=group(p,x,y+arm,z),pivot=group(base),shade=group(pivot,0,-arm,0)
   const cage=mesh(shade,g.mount,all.lacquer)
   const paper=mesh(shade,d>0?g.sun:g.moon,all.paper)
   const noose=mesh(shade,g.knot,all.lacquer,0,lampJoint,0)
   base.name=d>0?'司晨 · 鹤影纱灯':'引月 · 桂兔纱灯'
   cage.name='髹木灯骨与包铜灯座';paper.name='剪纸绢面';noose.name='双环流苏'
   const home=shade.getWorldPosition(vec()),light=home.clone()
   const shine=glow(shade,w.maps.glow,0xff9832,0,0,0,1.763,.177,1.529)
   turn(b,x,y+arm,z,[[-.042,.009,pin],[-.036,.035,gilt],[-.021,.044,mahogany],[.003,.081,pin],[.019,.082,nut],[.029,.069,nut]],16)
   // Two solids end well above a walker's eye. A soft tail can brush the
   // visitor but the central flame and rim are solid during free flight.
   s.solid(x,y-.355,z,.272,.713,.272,true)
   s.solid(x,y+.341,z,.043,arm-.324,.043,true)
   if(__DEBUG__&&b.audit)(b.audit.lamps??=[]).push({x,z,low:y-.724,high:y+arm,r:.331,hanging:true})
   all.items.push({d,q,base,pivot,shade,cage,paper,noose,shine,home,light,phase:2.148+1.86*d+1.035*q})
}
