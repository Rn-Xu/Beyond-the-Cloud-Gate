// The same ink route read in the small paper towers, set into real
// paving. A one-draw bronze and enamel strip, never a billboard or wall.
import {T,PI,sin,cos,smooth,lerp,mod,max,abs,col,mesh,lit,Batch,surface,WHITE} from './base'
import {spun} from './springclay'
import {onScrollTrail,lampsAhead} from './guideway'
export function laneCentres(){
 const list=[]
 for(const lane of [-1,1,0]){
    const n=lane===0?9:5
    for(let i=0;i<n;i++){
       const t=i/(n-1),a=sin(PI*(2*t+.091))
       const x=lane?lane*(4.93+3.229*t):a*.186
       const z=lane?-.327+a*.161:4.448+t*7.714
       list.push({x,z,y:lane?.156:.16,lane,t,i,n})
    }
 }
 return list
}
export function flow(w){
 const {journey:j,realm:r}=w
 if(!j||!r||j.mode!=='play'||j.fly||j.dive?.on||j.riding||!onScrollTrail(w))return null
 const x=j.pos.x-89,z=j.pos.z+30,y=j.pos.y-22
 if(y<1.03||y>2.52||Math.abs(x)>14.462||z< -3.54||z>14.268)return null
 const n=lampsAhead(w,j.pos)
 const out=n<0?0:n<2?-1:1
 const entry=z>2.84?0:x< -3.934?-1:x>3.934?1:2
 return {out,entry:entry===out?2:entry}
}
export function caches(p,small=false){
 const b=new Batch(),plan=laneCentres()
 for(let v of plan){
    b.frame(v.x,v.y,v.z,v.lane*PI*.5,()=>{
       const r=v.i%2?.049:.069
       const point=v.t===0||v.t===1
       const R=point?r*1.22:r
       // Stone socket and rolled metal lip. The diamond is a raised fold.
       spun(b,[[-.0021,0,0x3b383a],[-.0021,R+.002,0x553920],[.0008,R+.002,0x563523],
        [.0028,R,0xc88a3a],[.003,R-.005,0xf4ca7f],[.0018,R-.008,0x28484b],[.002,0,0x274843]],small?14:24,null,0)
       v.start=b.n
       for(let j=0;j<4;j++){
          const a=PI*j*.5,x=sin(a),z=cos(a),D=R*(j%2?.571:.83)
          const g=surface(2,3,(u,t)=>{
             const h=(u-.5)*R*.468*(.05+sin(PI*t))
             const y=.0021+.0029*(1-t)*(1-abs(2*u-1))
             return [x*D*t+z*h,y,z*D*t-x*h,u,t,u===.5?0x87a383:0x37655c]
          },true)
          b.add(g,WHITE)
       }
       v.end=b.n
    })
 }
 const g=b.geo(),colors=g.attributes.color,attr=colors.array,original=attr.slice()
 // No surface atlas here. The reactive colour buffer stays mutable.
 g.deleteAttribute('atlas')
 colors.setUsage(T.DynamicDrawUsage)
 const material=lit(WHITE,{vertexColors:true,shininess:27,specular:0x464432})
 const light=mesh(p,g,material)
 light.name='引路星 · 两阁与南渡'
 const glow=col(0xffbc52)
 function apply(t,dt,lanes){
    let update=false
    for(let v of plan){
       const sign=lanes?.out===v.lane?1:lanes?.entry===v.lane?-1:0
       const pulse=sign?(.15+.81*(1-smooth(abs(mod(t*.521-sign*v.t*.582+.5,1)-.5),.012,.193))):0
       const value=lerp(v.bright||0,pulse,1-Math.exp(-dt*13))
       if(value<.0001&&!v.bright)continue
       v.bright=value<.0001?0:value
       for(let i=v.start*3;i<3*v.end;i+=3){
          const gain=(1.641+original[i]*.985)*v.bright
          attr[i]=original[i]+glow.r*gain
          attr[i+1]=original[i+1]+glow.g*gain
          attr[i+2]=original[i+2]+glow.b*gain
       }
       update=true
    }
    if(update)colors.needsUpdate=true
 }
 return {light,plan,apply}
}
export function guideStars({w,p}){
 const markers=caches(p,w.compact)
 let last=-10
 w.actors.push(({pos,t})=>{
    markers.light.visible=pos.distanceToSquared(p.position)<31*31
    if(markers.light.visible){
       const dt=t<last?3:t-last
       markers.apply(t,dt,flow(w));last=t
    }
 })
 if(__DEBUG__)w.guidingInlays=markers
}
