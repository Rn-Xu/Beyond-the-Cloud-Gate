// Verify the projected steel and its wind ribbons using the actual rig.
const mobile=process.argv.includes('--mobile'),assert=require('node:assert/strict'),check=process.argv.includes('--check')
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(()=>{
   const {w,j,T,draw}=dev
   j.start('explore')
   const {o,carrier}=w.blade,eye=w.eye
   const tip=new T.Vector3(),front=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),last=new T.Vector3(),rest=new T.Matrix4()
   const report={samples:0,ride:0,low:1,high:0,safe:0,below:0,center:0,snap:0,ribbon:0,clip:0,vr:0,vrTilt:0,range:[],swing:[],cast:[]}
   const project=point=>point.applyMatrix4(o.matrixWorld).project(eye)
   const sync=()=>{
      eye.position.copy(j.pos);eye.rotation.set(j.pitch,-j.yaw,0,'YXZ')
      eye.updateMatrixWorld(true)
      w.blade.sync({t:j.t,flight:j.flight,arm:j.arm,velocity:j.speed,yaw:j.yaw,turn:j.turn,pitch:j.pitch,vr:j.vr,pos:j.pos})
      o.updateWorldMatrix(true,false)
   }
   const sample=()=>{
      report.samples++
      project(tip.set(0,0,-5.66))
      const height=.5-.5*tip.y
      if(!Number.isFinite(height))throw Error('non-finite blade')
      if(height>1)report.below++
      if(height<.643)report.center++
      if(height>=.689&&height<=.938)report.safe++
      report.low=Math.min(report.low,height)
      report.high=Math.max(report.high,height)
      front.set(0,0,-5.412).applyMatrix4(o.matrixWorld)
      for(let {r} of w.wakeProps.fronts){
         if(r.o.visible){
           const P=r.o.geometry.attributes.position
           a.fromBufferAttribute(P,0).add(b.fromBufferAttribute(P,37)).multiplyScalar(.5)
           report.ribbon=Math.max(report.ribbon,front.distanceTo(a))
           report.ride++
         }
      }
      return height
   }
   j.takeoff()
   for(let i=0;i<331;i++)j.advance(1/60,{})
   j.pos.set(14.391,68.173,36.455);j.yaw=.49
   for(let speed of [0,3,8,14,30]){
     j.speed=speed
     let L=1,H=0
     for(let turn of [-1,0,1])for(let i=-73;i<=73;i++){
        j.pitch=i*1.451/73;j.turn=turn;j.t+=1/60
        sync()
        const value=sample()
        H=Math.max(H,value);L=Math.min(L,value)
     }
     report.range.push([speed,L,H])
   }
   j.turn=j.speed=0;j.pitch=0;j.vr=true
   sync();rest.copy(o.matrixWorld)
   for(let i=-90;i<=90;i++){
      j.pitch=i/60;sync()
      for(let k=0;k<16;k++)report.vrTilt=Math.max(report.vrTilt,Math.abs(o.matrixWorld.elements[k]-rest.elements[k]))
      report.vr++
   }
   j.vr=false
   for(let pitch of [-1.421,-.42,0,.42,1.421]){
      j.pitch=j.goalPitch=pitch
      j.fly=true;j.arm=j.flight=1;j.dock=-1;j.motion='';j.stow=0
      let peak=0
      for(let i=-1;i<=376;i++){
         j.t+=1/60
         if(i===0)j.dock=0
         if(i===156)j.fly=true
         if(i>=0&&i<156){
            j.fly=false
            j.advanceSword(1/60,false)
         }else if(i>=156)j.advanceSword(1/60,false)
         sync()
         tip.set(0,0,-5.66).applyMatrix4(o.matrixWorld)
         if(i>=0)peak=Math.max(peak,last.distanceTo(tip))
         last.copy(tip)
      }
      report.swing.push([pitch,peak])
      report.snap=Math.max(report.snap,peak)
   }
   return report
 })
 console.log(JSON.stringify(data))
 if(check){
    assert.equal(data.vrTilt,0,'XR board follows tilt')
    assert.ok(data.ribbon<.078&&data.ride>data.samples)
    assert.ok(data.low>.674&&data.high<.938&&data.safe>data.samples*.987,'projection')
    assert.ok(data.snap<.577,'dock continuity')
 }
},{mobile,width:mobile?412:1360,height:mobile?855:765})
