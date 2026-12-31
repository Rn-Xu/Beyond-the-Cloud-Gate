import {vec,sin,cos,hypot,PI,abs,min} from './base'
import {metals} from './starore'

export function forgeEntries(r){
 const n=r.stamps?.filter(Boolean).length||0
 return [
    [r.has('ironhall'),'山腹访铁','The hidden forge','藏剑峰绕过古剑，走进后方石门。问问晏铁如何铸剑。','Go around the ancient sword at Sword Sanctuary. Walk through the arch behind it and talk to Yan Tie.'],
    [r.has('starore'),'破岩取心','Heart of stone','面向铁匠，往左看。三处矿心任选一处，斩出一道直线。','There are three seams to the left of the smith. Stand near one and draw a straight slash.'],
    [r.has('swordmark'),'以纹铸魂','Sign the steel','等矿心入盘，在铁砧前画一笔自己的图案。看晏铁落下三锤。','Face the anvil once the ore lands in its cup. Draw a one-stroke mark of your own. Watch the three blows.'],
    [r.has('bladeborn'),'本命飞剑','Claim your sword','右边水轮淬剑。走到池前，等剑稳稳落在铜架上，取走它。','Turn right to the waterwheel. Let the blade cool and settle on the forks. Approach on foot to take it.'],
    [r.has('stepblade'),'剑遁移形','Swordstep','步行时按 X 或点剑遁，瞄准能落脚的地方，看到印记后确认。想停就按 Q。','On foot, press X or tap Swordstep. Aim at open ground and confirm the mark to travel. Q cancels.'],
    [r.has('rim'),'登天径','Through the roof','绕过铜炉，出后洞右转，走五十四级石阶上天井。也可御剑穿过圆口，在环廊落地。','Walk past the furnace, go through the back arch and take the 54 steps to the skylight. Or fly through and land on the rim.'],
    [r.has('threesteel'),'三剑归匣','Three blades','已铸 '+n+' / 3。每种矿保留一柄，重铸会更换该剑的纹。点上方剑印换佩。',n+' / 3 forged. Each mineral keeps one blade. Reforging replaces its mark. Select a sigil above to equip.']
 ]
}
export function bladeRack(r,txt,page){
 const sign=(m,i)=>{
   const selected=r.alloy===i,shape=r.stamps?.[i]
   const hue=['#ffb67a','#83ead6','#dab4ff'][i]
   const sig=shape?'<svg viewBox="-13 -13 282 282" aria-hidden="true"><polyline fill="none" stroke="'+hue+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="16" points="'+shape.map(a=>a.join(',')).join(' ')+'"/></svg>':'<i aria-hidden="true">◇</i>'
   const stem=txt(m.blade,m.name)
   return '<button data-sword="'+i+'" style="--metal:'+hue+'" aria-pressed="'+selected+'"'+(shape?'':' disabled')+'>'+sig+'<span>'+stem+'<small>'+(selected?txt('佩剑中','Equipped'):shape?txt('换佩','Equip'):txt(m.zh,m.en))+'</small></span></button>'
 }
 return '<div class="blade-rack" data-section="8"'+(page===8?'':' hidden')+'><button data-forge>'+txt('去剑庐','Visit forge')+' ↗</button>'+metals.map(sign).join('')+'</div>'
}
export function swordGoal(w,k){
 const j=w.journey,p=j.pos,r=w.realm
 const label=(zh,en,pos)=>({pos,id:4,zh,en,chosen:true})
 const aim=(zh,en,x,y,z)=>label(zh,en,vec(x+27,y+8,z-200))
 const x=p.x-27,y=p.y-8,z=p.z+200
 if(!k||k==='free')return null
 if(k==='stepblade'&&r.sigil){
    const h=1.14
    return label('按 X 或点剑遁','Aim with Swordstep',vec(p.x+sin(j.yaw)*h,p.y,p.z-cos(j.yaw)*h))
 }
 if(abs(x)>17||z>28||z< -19.33||y>22)return aim('藏剑峰 · 后山剑庐','Forge behind the sanctuary',0,2.251,17.056)
 if(z>10.884){
    if(z>20.18&&y<3.494&&abs(x)<5.379)return aim('从古剑旁绕过去','Go around the sword',(x<0?-1:1)*6.176,1.479,23.733)
    return aim('穿过石门','Through the arch',0,1.652,z>17.611?16.714:8.145)
 }
 if(k==='rim'){
    if(y>10.92&&z> -10.57)return aim('站上天井环廊','Reach the skylight',5.21,11.741,1.014)
    const a=Math.atan2(x,z/1.081),d=hypot(x,z/1.081)
    if(d>13.419&&a>1.022&&a<3.07){
       const q=Math.max(1.134,a-.177)
       return aim('登天径 · 向上走','Follow the cliff stair',15.204*sin(q),min(11.84,1.116+(3.001-q)*6.124),16.436*cos(q))
    }
    if(z< -12.014)return aim('从崖边上石阶','Take the lit stair',2.72,1.604,-16.156)
    if(z< -5.577)return aim('从后洞出去','Through the rear arch',0,1.394,-14.151)
    return aim('绕过铜炉','Pass the furnace',x<0?-2.531:2.531,1.548,-4.184)
 }
 if(r.damask)return label('水轮前取剑','Collect the blade',w.smith.wheel.at)
 if(k==='ironhall'||r.ore>=0)return label(r.ore>=0?'面向晏铁 · 画剑纹':'拜访晏铁',r.ore>=0?'Draw at the anvil':'Meet Yan Tie',w.smith.at)
 const next=w.smith.veins.filter(a=>k!=='threesteel'||!r.stamps[a.i]).sort((a,b)=>p.distanceToSquared(a.at)-p.distanceToSquared(b.at))[0]
 if(next)return label('矿心三选一 · 划直线','Slash any of the three gems',next.at)
 return null
}
