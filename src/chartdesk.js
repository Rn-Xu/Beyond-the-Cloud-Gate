// One placement catalogue for the game, collision probes and model exports.
// Positions are local to the worktop. All four flower bottles have a
// hollow inside. Only their ceramic skin, handles and stand stop the player.
import {half} from './base'
import {fine} from './craft'
import {retainShell} from './rigidshell'
import {seasonalVessel} from './starwares'
import {almanac,edict} from './starleaves'
export function displaySet(k){
 const plan=[]
 function book(x,y,z,a,W,D,H,t,top){
   plan.push({x,y,z,a,kind:'book',tag:top?'题签':'底册',shadow:top&&y>0?null:[1.43*W,1.34*D,.74,true],
      build:(f,stop)=>almanac(f,W,D,H,t,top,stop)})
 }
 function pot(x,z,a,t,r){
   plan.push({x,y:0,z,a,kind:'pot',tag:'花器',shadow:[r,r,.89],build:(f,stop)=>seasonalVessel(f,t,stop)})
 }
 function roll(x,z,a,t,L,R){
   plan.push({x,y:R,z,a,kind:'scroll',tag:'卷轴',shadow:[1.423*L,R*2.93,.61,true],
      build:(f,stop)=>edict(f,L,R,t,stop)})
 }
 if(k===4){
    book(.757,0,-.049,-.137,.328,.414,.059,5,false)
    book(.751,.059,-.055,.053,.312,.398,.058,4,true)
    roll(-.733,.005,half-.041,4,.497,.091)
 }else if(k===5){
    book(.409,0,.039,.048,.309,.331,.066,5,true)
    roll(-.389,.029,.159,5,.696,.086)
    pot(.783,.018,.092,4,.427)
 }else{
    const twist=[.077,-.132,.041,-.078][k]
    book(.279,0,.057,-.039,.287,.335,.057,(k+3)%4,false)
    book(.278,.057,.058,twist,.269,.327,.062,k,true)
    pot(.671,.047,[.073,-.153,.251,-.02][k],k,[.517,.542,.581,.494][k])
 }
 return plan
}
export function skyTable(s,k,x,y,z){
 const origin=['春','夏','秋','冬','日月','风云'][k]
 const place=displaySet(k)
 fine(s.b,f=>f.frame(x,y,z,0,()=>{
    for(let v of place){
       f.frame(v.x,v.y,v.z,v.a,()=>{
          if(v.shadow)f.contact?.(0,.00107-v.y,0,...v.shadow)
          retainShell(s,f,origin+' · '+v.tag,stop=>v.build(f,stop))
       })
    }
    if(k<4)f.contact?.(-.41,.0011,0,1.294,.615,.597,true)
    if(k===4)f.contact?.(0,.0014,0,.921,.814,.753)
 }))
}
