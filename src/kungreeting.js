// 认星。A visit at the pier has a different rhythm from the gift on
// the seventh lotus. Keep the original departure and the moorings fixed.
import {PI,tau,clamp,sin,cos,smooth} from './base'

export const answerDelay=3.215
export const openLetter=1.684,foldLetter=4.29
export function greeting(t){
 const bend=smooth(t,1.069,1.871)*(1-smooth(t,1.908,2.664))
 const close=smooth(t,1.399,1.887)*(1-smooth(t,1.946,2.243))
 const rest=smooth(t,3.658,4.221)*(1-smooth(t,4.346,4.986))
 return {bend,rest,close,shine:smooth(t,1.256,1.878)*(1-smooth(t,1.933,2.637))+.736*rest}
}
export function approach(o,m){
 const dir=m.id?-1:1
 // The normal circle takes the old approach. A star adds a glide and
 // bow at the top, then rejoins the very same sweep around the pier.
 const t=m.t,old=4.413
 let u=clamp(t/m.dt),rise=0,glide=0,bow=0,roll=0,look=0,side=0
 if(m.answer){
    const {bend,rest}=greeting(t)
    const crest=smooth(t,.391,1.573)
    const coast=crest*(1-smooth(t,4.112,5.801))
    u=t<1.587?t/old:t<1.587+answerDelay?1.587/old:clamp((t-answerDelay)/old)
    // Do not turn while the front of the animal is close to the dock.
    // Mooring yaw is introduced only after clearing the visitor.
    glide=(4.671-1.517*(m.narrow||0))*coast
    rise=coast*(.701+.164*sin(2.57*t)-.281*bend-.126*rest)
    bow=coast*(-.056+.187*bend+.104*rest)
    const turn=smooth(t,.719,2.786)*(1-smooth(t,3.305,5.149))
    roll=coast*.026*sin(2.088*t)-turn*.093
    look=.413*turn
    // Offset the whole approach on a narrow display. The brow still
    // touches the inscription at release, even from either railing.
    side=(m.guest||0)*(.208+.538*(m.narrow||0))*coast*(1-smooth(t,4.138,4.869))
 }
 const k=m.answer?smooth(t,4.622,6.989):smooth(u,.307,.829)
 const crest=smooth(u,.016,.339),bend=sin(PI*k)
 rise+=.943*crest*(1-smooth(u,.436,.749))+.419*bend
 o.rotation.set(-.182*(1-crest)+.052*sin(tau*k)+bow,o.rotation.y-PI*(1-k)+look,.071*bend+roll,'YXZ')
 o.position.z+=dir*(3.349*(1-smooth(u,.576,1))+.971*bend-glide)
 o.position.x+=side+dir*(3.472*bend+look*(.937+.61*(m.narrow||0)))
 o.position.y+=-17.512*(1-crest)+rise
 o.scale.setScalar(smooth(u,0,.183))
 return u>=1
}
