const assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),shots=process.argv.includes('--shots'),wide=process.argv.includes('--wide')
const name=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'bend'
const out='work/review/'+name+(mobile?(wide?'-wide':'-mobile'):'')
if(shots)fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async p=>{
  const cdp=mobile?await p.context().newCDPSession(p):null
  const fingers=[]
  function touches(type){return cdp.send('Input.dispatchTouchEvent',{type,touchPoints:fingers})}
  async function touchDown(id){
     const b=await p.locator('#'+id).boundingBox()
     assert.ok(b,'control '+id+' hidden')
     const x=b.x+b.width*.5,y=b.y+b.height*.5
     assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.id,[x,y]),id,'overlay '+id)
     fingers.push({x,y,id:fingers.length+1})
     await touches('touchStart')
  }
  // CDP touchEnd addresses the released point, not the remaining fingers.
  async function release(){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[fingers.pop()]})}
  async function shot(name,ui=false){
     if(!shots)return
     const path=out+'/'+name+'.jpg'
     if(ui)await p.screenshot({path,quality:96})
     else fs.writeFileSync(path,Buffer.from(await p.evaluate(()=>{dev.draw();return dev.w.renderer.domElement.toDataURL('image/jpeg',.974).split(',')[1]}),'base64'))
  }
  const inputStep=frames=>p.evaluate(n=>{
     const {j,w,draw}=dev
     const drops=[]
     for(let i=0;i<n;i++){
        j.advance(1/60,w.controls.sample())
        drops.push(j.zoom)
     }
     draw()
     return {drops,mode:j.mode,fly:j.fly,zoom:j.zoom,key:w.realm.focus()?.key,tea:w.realm.has('tea-home'),y:j.pos.y,eye:w.eye.position.y,fov:w.eye.fov}
  },frames)
  const travel=async(...way)=>{
     const a=await p.evaluate(way=>{
        const {j,w,draw,blocked,T}=dev,P=j.pos
        let steps=0,clips=0,len=0,peak=0
        for(let [x,z] of way){
           for(let i=0;i<750;i++){
              const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)
              if(d<.067)break
              j.yaw=j.goalYaw=Math.atan2(dx,-dz);j.pitch=j.goalPitch=0
              const old=P.clone()
              j.advance(1/60,{f:Math.min(1,d*2.38)})
              if(blocked(w,P.x,P.y,P.z,true))clips++
              len+=old.distanceTo(P)
              peak=Math.max(peak,old.distanceTo(P))
              steps++
              if(i===749)throw Error('miss '+JSON.stringify({x,z,P:P.toArray()}))
           }
           for(let i=0;i<19;i++)j.advance(1/60,{})
        }
        draw()
        return {steps,clips,len,peak,xyz:P.toArray()}
     },way)
     console.log('walk',a);assert.equal(a.clips,0)
  }
  const face=(x,y,z)=>p.evaluate(([x,y,z])=>{
     const {w,j,draw}=dev,P=w.eye.position
     j.goalYaw=j.yaw=Math.atan2(x-P.x,P.z-z)
     j.goalPitch=j.pitch=Math.atan2(y-P.y,Math.hypot(x-P.x,z-P.z))
     draw()
  },[x,y,z])
  if(mobile)await p.locator('#enter').tap()
  else await p.locator('#enter').click()
  await inputStep(49)
  await travel([0,30.44],[0,35.897],[-2.41,36.268],[-3.631,36.729])
  await face(-3.65,1.46,37.53)
  const upright=await inputStep(12)
  await shot('upright',true)
  if(mobile)await touchDown('stoop')
  else await p.keyboard.down('c')
  const bend=await inputStep(42)
  console.log('posture',JSON.stringify({...bend,drops:undefined}),[upright.eye,upright.fov],bend.drops.every((u,i,a)=>!i||u>=a[i-1]))
  assert.equal(bend.zoom,1)
  assert.ok(Math.abs(upright.y-bend.y)<.003&&Math.abs(upright.eye-bend.eye-.654)<.003)
  assert.ok(bend.drops.every((u,i,a)=>!i||u>=a[i-1]&&u-a[i-1]<.055))
  await face(-3.693,1.422,37.585)
  const target=await inputStep(2)
  await shot('bent',true);await shot('close')
  console.log('target',target.key)
  assert.equal(target.key,'tea-home')
  if(mobile){await touchDown('act');await release()}
  else await p.keyboard.press('f')
  const tea=await inputStep(7)
  console.log('tea',tea.tea,'bent',tea.zoom,'action',tea.key)
  assert.ok(tea.tea&&tea.zoom===1)
  await face(-3.761,1.563,37.572)
  await inputStep(93);await shot('pour');await shot('pour-screen',true)
  await inputStep(173);await shot('served')
  if(mobile)await release()
  else await p.keyboard.up('c')
  const rise=await inputStep(41)
  assert.ok(rise.drops.every((u,i,a)=>!i||u<=a[i-1]&&a[i-1]-u<.067))
  assert.equal(rise.zoom,0);assert.equal(rise.fov,upright.fov)
  await travel([-2.41,36.268],[0,35.897],[0,30.44],[0,26.841])
  await face(.01,2.15,10)
  if(mobile)await p.locator('#ride').tap()
  else await p.keyboard.press('e')
  let sword=await inputStep(185)
  assert.ok(sword.fly&&sword.zoom===0)
  if(mobile)await touchDown('down')
  else await p.keyboard.down('c')
  const low=await inputStep(245)
  console.log('landing',sword.y,low.y,low.fly,low.zoom)
  assert.ok(!low.fly&&!low.zoom&&low.y<sword.y-.179)
  if(mobile)await release()
  else await p.keyboard.up('c')
},{mobile,width:mobile?wide?858:393:1920,height:mobile?wide?393:852:1080})
