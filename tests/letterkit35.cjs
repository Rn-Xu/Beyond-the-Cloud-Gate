// H35 controlled angles, recovered hand drawings, and independent eye records.
// Uses only the local package. No GPU, network, editor or browser is required.
'use strict'
const assert=require('node:assert/strict')
function checkAngles({json,read,digest,source,game,lab}){
 const root='Records/Axis/Letter/',data=root+'Tests/'
 const a=json(root+'angles'),b=json(data+'Report')
 const old='79c4f6d2cf15e0017bfd05f0db7804a82da0798b11f0d4d92b5228ca8b85157b'
 assert.deepEqual(a.hashes,['864a5cb0806abf3bb5cc846b29384aad8ca26031092cb106ac11c37d30a9a1db',lab])
 assert.deepEqual([a.width,a.height,a.pitch,a.maxDelta,a.frames.length],[1920,1080,-.158,0,84])
 assert.equal(b.angles,84)
 const names=new Set()
 for(const row of a.frames){
    assert(/^[a-zA-Z0-9_-]+$/.test(row.key)&&!names.has(row.key))
    names.add(row.key)
    assert.deepEqual(row.hashes,['before','after'].map(folder=>digest(root+folder+'/'+row.key+'.jpg')))
 }
 assert.equal(a.changed,a.frames.filter(row=>row.hashes[0]!==row.hashes[1]).length)
 assert(names.has('signalOut')&&a.changed>0)
 const baseline=json(data+'lowBase35'),release=json(data+'lowCurveB35'),dense=json(data+'heightBR35')
 for(const [d,r,total] of [[baseline,b.before,36288],[release,b.after,36288],[dense,b.fine,90432]]){
    assert.equal(d.measures.length,24)
    const sum=k=>d.measures.reduce((n,q)=>n+q[k],0)
    assert.equal(sum('checks'),total)
    assert.equal(sum('checks'),r.total)
    assert.equal(sum('outside'),r.outside)
    assert.equal(d.poses,r.poses)
    assert.equal(r.minY,Math.min(...d.measures.map(t=>t.minY)))
    const sample=d.measures.filter(q=>q.width===1920&&q.pitch===-.158)
    assert.equal(r.angledMargin,Math.min(...sample.map(t=>t.minY)))
    if(d===baseline){assert(r.outside>0&&r.angledMargin<0);continue}
    assert.equal(r.outside,0)
    for(const name of ['ferry','starmount','kunreply'])assert.equal(d.source[name],source('src/'+name+'.js'))
    assert(d.measures.every(t=>t.minX>0&&t.minY>0&&t.nearest>1&&t.minIris>.052))
 }
 assert(dense.turned>0&&b.fine.turns===dense.turned)
 for(let i=0;i<24;i++){
    const p=baseline.measures[i],q=release.measures[i]
    for(const k of ['width','height','pitch','id','checks'])assert.equal(p[k],q[k])
    if(p.width<500)assert.deepEqual(p,q)
 }
 const clear=read(data+'inkClearBR35.log').trim().split(/\r?\n/).filter(row=>row.startsWith('{')).map(row=>JSON.parse(row))
 assert.deepEqual(b.contacts,clear)
 assert.deepEqual(clear.map(x=>x.pitch),[0,-.158,-.211])
 assert(clear.every(d=>d.lunar&&d.long&&d.seen===1896&&d.pairs>10000&&d.positionJump<2e-5&&!d.self&&!Object.keys(d.obstructions).length))
 for(const mode of ['keyboard','touch']){
   const r=b.public[mode],p=json(data+mode+'-before'),q=json(data+mode+'-after')
   assert.equal(p.sha,old);assert.equal(q.sha,game)
   assert(p.complete&&q.complete&&!p.rehearsal&&!q.rehearsal)
   assert.equal(p.mobile,mode==='touch')
   for(const k of ['steps','states','promise','frames','mobile'])assert.deepEqual(p[k],q[k])
   assert.deepEqual(r,{before:old,after:game,steps:p.steps.length,states:p.states.length,frames:p.frames})
   assert(q.promise.gift.some(([x,y],i)=>{const [a,b]=q.promise.star[i];return Math.hypot(a-x,b-y)>32}))
 }
}
function checkEyes({read,json,digest,stereo,take,lab}){
 const tag='Records/Axis/Stereo/'
 const moon=json(tag+'moon'),live=json(tag+'CloudsBR35'),player=json(tag+'player')
 assert.equal(moon.lab,lab);assert.equal(live.sha,lab)
 assert.equal(moon.movie,stereo.sha)
 assert.equal(moon.fps,30);assert.equal(moon.wireSections,145)
 assert.equal(live.frames.length,take.steps)
 assert.deepEqual(live.sample,stereo.sample)
 assert(live.frames.every(f=>f.n===1))
 const groups=[[],[]]
 for(let i=0;i<live.frames.length;i++){
    const m=live.frames[i].letter
    if(!m?.drawn)continue
    assert(m.matching&&m.eyeCheck.length===2&&m.eyeCheck.every(c=>c.inView))
    groups[m.id].push([i+1,m.t,m.eyeCheck.map(c=>c.lunar)])
 }
 assert.equal(moon.shores.length,2)
 for(const [shore,g] of groups.entries()){
   const r=moon.shores[shore]
   assert.equal(r.shore,shore)
   for(const [path,step] of [['simulation',1],['capture',2]]){
     const frames=g.filter(([tick])=>tick%step===0)
     const inRange={all:()=>true,open:t=>t>=2.761&&t<=3.346,turnOut:t=>t<2.761,turnIn:t=>t>3.346}
     for(const k in inRange){
        const group=frames.filter(row=>inRange[k](row[1]))
        const part=r.phases[path][k],adjust=t=>step===1?t:t/2-1
        assert.equal(part.start,adjust(group[0][0]));assert.equal(part.last,adjust(group.at(-1)[0]))
        assert.equal(group.length,part.last-part.start+1)
        const eyes=group.flatMap(v=>v[2]),night=eyes.filter(c=>c.night>.5)
        assert.equal(eyes.length,part.eyes);assert.equal(night.length,part.night)
        assert.equal(part.contact,night.filter(c=>c.halo>0).length)
        assert.equal(part.either,group.filter(v=>v[2].some(c=>c.night>.5&&c.halo>0)).length)
        if(shore===1)assert.equal(eyes.length,night.length)
     }
   }
   assert.equal(r.either,r.phases.capture.all.either)
   for(const x of r.sourceFrames){
     assert.equal(x.sha,take.ledger[x.n][2])
     assert.equal(x.sha,digest(tag+x.name))
   }
 }
 const text=read('验收记录.md')
 for(const link of ['Letter/signalOut','ride/2070','xr/'+moon.shores[1].peak+'/left']){
    if(link.includes('null'))continue
    assert(text.includes('回星帖.html#'+link))
 }
 assert(!player.draft&&player.viewports.length===6)
 for(const view of player.viewports){
    assert(!view.errors.length&&view.stops.length===2)
    for(const [i,stop] of view.stops.entries()){
       const f=i?1728:2070
       assert.deepEqual(stop.map(x=>x.decoded),[f-1,f,f+1,f])
       assert(stop.every(x=>x.frame===x.decoded&&x.rate===.25&&x.overflow<1.2))
    }
 }
}
module.exports={checkAngles,checkEyes}
