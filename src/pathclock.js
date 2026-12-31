// The armillary is one translating assembly. Angle, pitch, colour, LOD and
// the old relic interaction are still driven by armillary.js. Floor-space
// coordinates and the sweep envelope advance together before locomotion.
export const liftDistance=3.36, liftTime=1.507, lowerTime=2.341
const ease=v=>v*v*v*(10+v*(6*v-15))
export function starClearance(w,site,wall,dial,gears,sun,flame){
 const floor=site.p.position.y,zero=sun.position.y,lo=wall.low,hi=wall.y
 const state={value:0,height:0,open:false}
 const parts=[...gears,sun,flame,dial.a]
 let release=0
 function position(v){
    const h=liftDistance*ease(v)
    state.value=v;state.height=h
    for(const g of parts)g.position.y=zero+h
    wall.low=lo+h;wall.y=hi+h
    dial.pos.y=floor+zero+h
 }
 function update(pos,dt,jump){
    if(jump){state.open=false;release=0;if(state.value)position(0);return}
    const dx=pos.x-wall.x,dz=pos.z-wall.z,sq=dx*dx+dz*dz
    if(!state.value&&!state.open&&sq>109)return
    const j=w.journey,h=pos.y-floor
    const walking=j?.mode==='play'&&!j.fly&&!j.riding&&!j.dive?.on&&h>1.0&&h<2.47
    // Start on the causeway. At normal walking speed all six hoops have
    // cleared the floor before the traveller reaches the edge of the dial.
    if(walking&&sq<10.16**2){state.open=true;release=0}
    else if(sq>11.97**2||sq>7.74**2&&(h>3.48||h<.18||j?.fly||j?.mode!=='play')){
       release+=dt
       if(release>.768)state.open=false
    }else release=0
    const v=state.value
    if(v===(state.open?1:0))return
    const next=state.open?Math.min(1,v+dt/liftTime):Math.max(0,v-dt/lowerTime)
    // Lock the motion on a close return from either side of the assembly.
    // The player's held blade has a longer envelope than the walking body.
    if(sq<6.29**2){
       if(next<v){state.open=true;release=0;return}
       if(pos.y>wall.y-.53)return
    }
    position(next)
 }
 ;(w.movingParts??=[]).push({update})
 w.starPassage=state
 if(__DEBUG__)Object.assign(state,{wall,parts,update})
 return state
}
