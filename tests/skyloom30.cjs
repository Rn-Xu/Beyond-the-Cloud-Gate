// Observation points on the very same ink path. This is the model and
// lighting review, distinct from festival30's full journey from the street.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),browser=require('./browser.cjs')
const opt=k=>process.argv.find(s=>s.startsWith('--'+k+'='))?.split('=')[1]
const mobile=process.argv.includes('--mobile'),width=mobile?393:+(opt('w')||1920),height=mobile?852:Math.round(width*9/16)
const label=(opt('label')||'skyloom')+(mobile?'-m':'')
const out='work/review/'+label
fs.mkdirSync(out,{recursive:true})
// [node, camera offset, target offset, open blossoms, elapsed since last, dye, daylight, ride]
const views={
 skyline:[0,[0,-6.41,18.873],[0,-1.202,0],0],
 distant:[0,[-3.615,-1.257,11.3],[1.321,-.54,.2],0],
 wrap:[2,[-1.565,.724,4.625],[0,-.052,0],2],
 light:[3,[-3.515,.413,3.416],[0,-.092,0],3,5,1],
 red:[0,[.314,.157,3.592],[0,-.12,0],0,5,0],
 warm:[0,[.314,.157,3.592],[0,-.12,0],0,5,0,1],
 velvet:[5,[.83,-.21,3.461],[0,-.19,0],5,5,3],
 arc:[0,[0,.897,4.131],[5,1.919,-7.112],0,5,0,0,1],
 approach:[4,[.88,.695,2.952],[1,-.35,-1.546],5,.066,0,0,1],
 cast:[1,[-.368,.567,2.434],[0,-1.6,0],2,.132],
 uncover:[1,[-.368,.567,2.434],[0,-1.6,0],2,.329],
 unfold:[1,[-.368,.567,2.434],[0,-1.6,0],2,.545],
 behind:[4,[.56,2.875,-6.75],[0,-1.839,0],7],
 jade:[2,[.29,3.328,5.987],[0,-1.976,0],7,5,1],
 floor:[2,[.22,0,.96],[0,-1.65,.09],7,5,0],
 edge:[3,[1.12,-.84,2.162],[.833,-1.705,2.262],7],
 lower:[2,[.544,-3.515,.76],[.298,-3.02,.318],7],
 underside:[2,[1.9,-5.436,8.323],[0,-1.821,0],7],
 petals:[2,[-1.756,-.594,3.88],[-1.153,-2.02,2.377],7],
 lip:[0,[.247,-1.728,4.993],[0,-1.97,0],7,5,0,1],
 pattern:[0,[-.489,.713,.353],[0,-1.65,0],7,5,0,1],
 day:[2,[3.122,2.437,6.948],[0,-1.79,0],7,5,2,1],
 stack:[6,[1.1,3.487,-12.19],[1,-2.918,17.53],7,5,0],
 bend:[1,[.287,1.433,2.211],[-8.971,3.076,-10.11],2,1.746,0,0,1],
 distantSun:[0,[-.308,-2.615,14.87],[.2,-1.266,0],0,5,2,1],
 loop:[0,[16.26,16.575,29.6],[2,6,-11.421],6,5,0]
}
browser(async(p,errors)=>{
 await p.locator('#festival').click()
 await p.evaluate(()=>{
    const {j,w}=dev,r=w.realm
    for(const k of ['buns','offering','awaken','parade','five-blade'])r.marks.set(k,-24)
    r.routeInk=Array.from({length:49},(_,i)=>[Math.round(127.5+120*Math.sin(i*Math.PI/24)),Math.round(127.5-36*Math.sin(i*Math.PI/16))])
    w.inkroad.sync()
 })
 const table={}
 for(const name of opt('views')?.split(',')||Object.keys(views)){
    const data=await p.evaluate(([idx,cam,target,open,dt=5,dye=0,day=0,ride=0])=>{
       const {j,w,pose,blocked}=dev,r=w.realm,road=w.inkroad,t=72.586
       r.openSky=open;r.dye=dye
       w.sky.set(!day,0)
       for(const n of road.art.nodes)n.when=n.i===open-1?t-dt:-100
       road.sync()
       const pos=road.points[idx*32],u=pos.clone().add(new dev.T.Vector3(...cam))
       const [dx,dy,dz]=target.map((k,i)=>k-cam[i])
       const aim=[Math.atan2(dx,-dz),Math.atan2(dy,Math.hypot(dx,dz))]
       w.movingParts?.forEach(m=>m.update(u,0,true))
       const stats=pose(...u.toArray(),...aim,t,ride,ride)
       const {calls,triangles}=stats||w.renderer.info.render
       const pic=w.renderer.domElement.toDataURL('image/jpeg',.974).split(',')[1]
       return {position:j.pos.toArray(),yaw:j.yaw,pitch:j.pitch,fov:w.eye.fov,time:j.t,sky:w.dark.value,open,dye,dt,ride,calls,triangles,
           visible:!!road.art.world.visible,blocked:!!blocked(w,...u.toArray(),false),error:w.renderer.getContext().getError(),pic}
    },views[name])
    fs.writeFileSync(out+'/'+name+'.jpg',Buffer.from(data.pic,'base64'))
    delete data.pic
    table[name]=data
    assert(data.visible&&!data.error)
    console.log(name,data.triangles,data.calls,data.blocked?'solid':'open')
 }
 fs.writeFileSync(out+'/frames.json',JSON.stringify(table,null,2))
 assert.equal(errors.length,0)
},{width,height,mobile})
