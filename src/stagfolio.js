import {PI,sin,cos,atan2,hypot,mod,clamp,vec} from './base'
import {linden} from './valleystone'
import {landing,ladder,ringPt} from './heartwood'
export const woodTrails=['stag-book','stag-fed','stag-touch']
export function mapleEntries(r){
 return [
    [r.has('stag-book'),'守林手记','The field notes','树舍正门右边有旋梯。沿外梯进二层，去月窗前读守林人的手记。','Take the stair to the right of the main entrance. The keeper left an open book by the round window upstairs.'],
    [r.has('stag-fed'),'一梨相赠','A pear for a friend','进树舍一楼，取右侧果篮里的山梨。回到挂灯的前门，收剑，等九秋靠近。面向鹿首递梨。','Take a pear from the wicker tray downstairs. Wait by the front entrance on foot. Face the stag to feed him.'],
    [r.has('stag-touch'),'鹿踏花生','A flowering trail','等九秋吃完，走近它的头侧，轻抚鹿额。再跟它走一段，看看蹄下。','After he eats, approach the side of his head and stroke his brow. Follow the deer and watch his footsteps.']
 ]
}
export function treeGoal(w,k){
 const {stag,journey:j,realm:r}=w,{s,life,driver}=stag
 const at=s.p.position,p=j.pos
 const aim=(zh,en,q)=>({id:-8,zh,en,pos:q,chosen:true})
 const here=(zh,en,x,y,z)=>aim(zh,en,vec(x,y,z).add(at))
 const loc=(zh,en,a,y,d)=>here(zh,en,...ringPt(a,y,d))
 const x=p.x-at.x-linden.x,h=p.y-at.y,z=p.z-at.z-linden.z
 const d=hypot(x,z),u=mod(atan2(x,z),2*PI)
 const {a0,a1,r:R}=ladder
 if(!k&&!r.guide){
    if(life.flower)return null
    k=h>landing+.617&&!r.has('stag-book')?'stag-book':r.has('stag-fed')?'stag-touch':'stag-fed'
 }
 if(!k||r.has(k))return null
 const reading=k==='stag-book'
 if(d>19||h>13.732||h<-1.976)return loc('栖霞树舍','Maple House',0,1.854,6.77)
 const onStair=d>=3.59&&d<5.52&&u>=a0-.126&&u<=a1+.114&&h>2.078
 if(onStair||reading&&h<landing+1.456&&d>3.681&&u>a0-.086&&u<a1){
    const a=clamp(u+(reading?.497:-.497),a0,a1)
    return loc(reading?'顺旋梯上楼':'顺旋梯下楼',reading?'Go upstairs':'Go downstairs',a,.969+landing*(a-a0)/(a1-a0),R)
 }
 if(reading){
    if(h<landing+1.266){
       if(d<3.011)return loc('出前门向左','Leave and turn left',0,1.638,4.467)
       return loc('登旋梯','Take the spiral stairs',a0-.021,1.308,R)
    }
    if(d>3.356)return loc('进二层','Enter upstairs',0,landing+1.536,2.393)
    return loc('读手记','Read the field notes',PI,landing+.929,2.38)
 }
 if(h>landing+1.123&&d<5.533){
    if(d<3.461)return loc('回到露台','Go to the balcony',0,landing+1.389,4.064)
    return loc('旋梯下楼','Walk down the stairs',a1-.439,landing+.336,R)
 }
 if(!life.bond&&!life.held){
    if(d>3.694){
       if(z<-.813)return loc('树舍后门','Rear door',PI,1.477,2.326)
       return loc('走进树舍','Walk into the maple',0,1.572,2.215)
    }
    return aim('取山梨','Take a pear',stag.counter.home)
 }
 if(d<4.35)return loc('回前门等九秋','Go to the lanterns',0,1.471,5.699)
 if(life.phase!=='free')return null
 const {guard}=driver
 if(life.held&&p.distanceToSquared(guard.center)>5.75**2&&d<7.153)return loc('在门外等它','Wait outside',0,1.315,5.995)
 return life.held?aim('递梨给九秋','Offer the pear',guard.cheek):aim('轻抚鹿额','Stroke his brow',guard.crown)
}
