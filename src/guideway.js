// The twin towers may be visited in either direction. Never ask someone
// standing inside the west tower to board the lift in the east tower.
import {vec} from './base'

// An optional continuation of the gift, never a replacement for a
// manually selected quest, free exploration or the other palace wings.
// Keep the approach on the actual centre stair rather than diagonally
// through the plinth. Positions below are relative to the turned hall.
export function toTheBook(w){
 const j=w.journey,r=w.realm,site=w.studyFloor
 if(!r.kunMark||!r.has('starfriend')||r.has('year')||r.has('voyage')||
    r.guide||!site||j.dive?.on||j.mode!=='play')return
 const p=j.pos
 if(Math.abs(p.x-32)>14||Math.abs(p.z+91)>17||p.y<33||p.y>46.8)return
 const hall=site.p,a=hall.worldToLocal(p.clone()),{X,Z,h}=site
 if(Math.abs(a.x)>10.45||a.z< -9.542||a.z>11.7)return
 const mark=(zh,en,x,y,z)=>({id:1,zh,en,chosen:true,pos:hall.localToWorld(vec(x,y,z))})
 const see=(key,zh,en)=>{
    const q=w.sightsByName.get(key)
    if(q)return {id:1,zh,en,chosen:true,target:key,pos:q.parent.localToWorld(q.at.clone())}
 }
 if(r.has('annals')){
    // Never place a marker in front of the animated paper landscape.
    const next=lampsAhead(w,vec(89,22,-30)),west=next<2
    if(r.elapsed('annals')<8.513)return {id:1,zh:'看纸上的四时灯',en:'Watch the paper towers',pos:p.clone(),quiet:true}
    return see(west?'lift-starsW-0':'lift-starsE-0',west?'去摘星楼 · 西阁':'去摘星楼 · 东阁',west?'Star Pavilion · West':'Star Pavilion · East')
 }
 if(j.riding?.key==='hallW')return {...mark('二楼 · 天门志','Chronicles upstairs',X,a.y,Z),quiet:true}
 if(a.y>h+.408){
    if(!j.fly&&a.x>2.138&&a.z> -2.511)return mark('去二楼中央的书案','Centre desk upstairs',.21,h+1.1,-1.171)
    return see('chronicle','案上翻阅天门志','Read the chronicles')
 }
 if(j.fly)return mark('飞入二楼月门','Fly through the upper arch',0,h+1.691,.355)
 if(a.z>2.269)return mark('上石阶 · 进正殿','Climb the centre stair',0,2.219,.514)
 if(a.z>.571||a.x<4.613&&a.z> -1.57)return mark('殿内右侧有莲台','Lotus on the right',X,2.228,.343)
 const lift=w.lifts.find(item=>item.key==='hallW')
 if(lift?.moving)return mark('等莲台落定','Wait for the lift',X,2.234,Z)
 return lift?.station?see('call-hallW-0','唤回莲台','Call the lift'):
    see('lift-hallW-0','乘莲台上二层','Ride the lotus up')
}
const seasons=['春','夏','秋','冬'],english=['Spring','Summer','Autumn','Winter']
export function lampsAhead(w,p){
 const r=w.realm
 let west=-1,east=-1
 for(let k=3;k>=0;k--)if(!r.has('season-'+k)){if(k<2)west=k;else east=k}
 return p.x>93&&east>=0?east:west>=0?west:east
}
export function towerLanding(w,focus){
 const j=w.journey,p=j.pos
 const lamp=lampsAhead(w,p)
 const walking=!j.fly&&!j.dive?.on
 if(walking&&!j.riding&&Math.abs(p.z+30.31)<3.24){
    for(const lift of w.lifts){
       if(!lift.key.startsWith('stars')||Math.abs(p.x-lift.p.position.x-lift.X)>3.06)continue
       const left=lift.key==='starsW',offset=left?0:2
       const here=lift.levels.findIndex(y=>Math.abs(p.y-lift.p.position.y-j.eyeH-y)<.923)
       if(here<0)continue
       // A traveller arriving at the roof by sword can light that lamp
       // before the one below it. Keep the local hint and the F action together.
       const current='season-'+(offset+here-1)
       if(here&&!w.realm.has(current))return focus(current)
       if(!here&&(lamp<0||lamp<offset||lamp>=offset+2))continue
       const label=lift.key+'-'+here
       if(lift.station!==here)return focus('call-'+label,'唤回莲台','Call the lift')
       const name=here===1?'乘台上三楼':here===2?'乘台回一楼':'乘台上二楼'
       const text=here===1?'Lift to level 3':here===2?'Return to ground':'Lift to level 2'
       return focus('lift-'+label,name,text)
    }
 }
 if(lamp<0)return null
 if(!walking)return focus('season-'+lamp)
 const left=lamp<2,where=left?'西阁':'东阁',dir=left?'West':'East'
 const previous='stars'+(left?'W':'E')
 const lift=w.lifts.find(l=>l.key===previous)
 if(lift?.station&&Math.abs(p.x-lift.p.position.x-lift.X)<2.4){
    return focus('call-'+previous+'-0','唤回莲台','Call the lift')
 }
 return focus('lift-'+previous+'-0',where+'莲台 · '+seasons[lamp]+'灯',dir+' lift · '+english[lamp])
}
export function onScrollTrail(w){
 const j=w.journey,r=w.realm,p=j.pos
 if(r.guide)return r.guide==='year'||r.guide==='voyage'
 return r.has('annals')&&(!r.has('steps')||j.saved.has(3))&&!r.has('voyage')&&!j.fly&&!j.dive?.on&&
    p.y>22.89&&p.y<33.64&&Math.abs(p.x-89)<14.21&&p.z> -34.18&&p.z< -15.89
}
