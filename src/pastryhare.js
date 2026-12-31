// 桂月坊 · 团雪. Two hands on the same handle. Both the eyelid and ear
// rigs remain live during a strike and while speaking to the visitor.
import {tau,sin,cos,abs,lerp,smooth,damp,max,min,clamp,hypot,vec,group,WHITE} from './base'
import {pair} from './craft'
export function osmanthus(b,x,y,z,r=.061,roll=0,color=0xffaa23){
 for(let k=0;k<5;k++){
    const a=tau*k/5+roll
    b.egg(k%2?color:0xffcd64,x+sin(a)*r*.542,y+cos(a)*r*.53,z,r*.413,r*.548,r*.243,0,10,-.23,a*.12,-a)
 }
 b.egg(0xffe7ae,x,y,z+r*.207,r*.357,r*.353,r*.26,0,9)
}
import {pastryKit} from './haretextile'
import {headDown,harvestSmile} from './hareface'
import {sugarBlink,sugarEyes} from './haregaze'
import {riceEar} from './hareear'
import {tiedSilk} from './harepin'
import {weightLids} from './lids'

function face(root,kit,small){
 const head=group(root,0,1.412,.015)
 head.name='团雪 · 头'
 const skull=headDown(head,kit,small)
 const gaze=sugarEyes(head,kit,small)
 const lip=harvestSmile(head,kit,small)
 const auricles=pair.map(d=>riceEar(head,d,kit,small))
 const ears=auricles.map(a=>a.ear)
 const silk=tiedSilk(head,kit,small)
 return {head,skull,gaze,lip,auricles,ears,silk}
}
import {workingRobe} from './harerobe'
import {mallet} from './haremill'
import {sleeve,strikeMotion,post} from './harearm'
export function pastryHare(w,parent){
 const root=group(parent,-1.052,.217,-.066)
 root.rotation.y=.422
 root.name='团雪 · 桂月坊'
 const kit=pastryKit(w)
 const {head,skull,gaze,lip,auricles,ears,silk}=face(root,kit,w.compact)
 const robe=workingRobe(root,kit,w.compact)
 const pestle=mallet(w,root,kit),{tool}=pestle
 const put=strikeMotion(tool),arms=pair.map(d=>sleeve(root,tool,d,kit,w.compact))
 const target=vec()
 let last=-1e3
 function animate(t,pos,phase,done,chat=0){
    const dt=clamp(t-last,0,.185);last=t
    if(pos)root.worldToLocal(target.copy(pos));else target.set(.4,.961,2.144)
    const lift=smooth(phase,0,.253)*(1-smooth(phase,.253,.41)),hit=smooth(phase,.239,.411)*(1-smooth(phase,.529,.813))
    
    const yaw=clamp(Math.atan2(target.x,target.z),-.964,.964)
    const pitch=clamp(Math.atan2(target.y-1.418,hypot(target.x,target.z)),-.51,.271)
    const snap=smooth(phase,.312,.398)*(1-smooth(phase,.476,.643))
    const blink=max(sugarBlink(t),snap*.96)
    gaze.blink(blink)
    silk.wind(t,hit,lift)
    robe.work(t,hit,lift)
    weightLids(lip.morphTargetInfluences,clamp(.039+.041*sin(t*2.34)+lift*.623+.785*chat*(.58+.42*cos(t*21.6))))
    const watch=smooth(phase,.003,.148)*(1-smooth(phase,.696,.822))
    head.rotation.y=damp(head.rotation.y,lerp(yaw*.776,.052,watch),6+watch*8,dt)
    head.rotation.x=damp(head.rotation.x,lerp(-pitch,.076+.256*hit,watch)+.109*chat*cos(9*t),7.831,dt)
    head.rotation.z=.044*sin(t*1.714)+.098*chat
    head.position.y=1.413+.018*sin(t*2.634)-hit*.053+lift*.061
    head.position.z=.011-.036*watch+.018*hit
    for(let i=0;i<2;i++){
       auricles[i].bend(.24*sin(2*t+.88*i)+.192*cos(3.191*t-i)+.684*snap-.55*lift,t,hit,lift)
       ears[i].rotation.x=-.128+.061*cos(3.312*t+i)-.353*lift+.412*hit
       ears[i].rotation.z=(i?1:-1)*(-.017-.034*sin(2*t+i)+.102*lift-.239*hit-.226*chat)
    }
    const contact=put(t,phase,done)
    for(const arm of arms)arm.pose(t,hit,lift)
    const slope=hypot(sin(tool.rotation.x),sin(tool.rotation.z)*cos(tool.rotation.x))
    return hypot(contact.x-post[0],contact.z-post[1])<.161?contact.y+root.position.y-.121*slope:Infinity
 }
 animate(0,null,10,0)
 return {root,head,eyes:gaze.eyes,skull,lid:gaze.lid,silk,auricles,lip,ears,tool,arms,robe,pestle,animate}
}
