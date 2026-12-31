// Operate only the public single-file game. Walk through the door both
// ways, pick a pear, wait for the animal, pet it, leave and revisit.
const assert=require('node:assert/strict'),fs=require('node:fs'),run=require('./browser.cjs')
const mobile=process.argv.includes('--mobile'),en=process.argv.includes('--en')
const dir='work/review/stagrelease'+(mobile?'-m':'')+(en?'-en':'')
const file=process.env.PROD_FILE||'production/index.html'
fs.mkdirSync(dir,{recursive:true})
run(async p=>{
 const tap=sel=>p.locator(sel)[mobile?'tap':'click']({timeout:12500})
 const key=(sel,k)=>mobile?tap(sel):p.keyboard.press(k)
 const title=()=>p.locator('#act').evaluate(b=>b.hidden?'':b.innerText)
 const snap=async k=>p.screenshot({path:dir+'/'+k+'.jpg',quality:96})
 const wait=ms=>p.waitForTimeout(ms)
 const store=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}'))
 const earned=mark=>p.waitForFunction(k=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}').marks?.includes(k),mark,{timeout:8346})
 const action=x=>p.waitForFunction(text=>{let el=document.querySelector('#act');return !el.hidden&&el.innerText.includes(text)},x,{timeout:12617})
 const c=mobile?await p.context().newCDPSession(p):null
 const touch=(type,pt=null)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]})
 const {width,height}=p.viewportSize()
 const factor=(mobile?-1:1)*Math.max(512,Math.min(1016,width))/2.757
 let yaw=-.0461,pitch=.097
 const face=async(a,b)=>{
    const dx=(a-yaw)*factor,dy=-(b-pitch)*factor/.821
    const n=Math.max(1,Math.ceil(Math.abs(dx)/(width*.736)))
    for(let i=0;i<n;i++){
       let x=width/2-dx/(2*n),y=height*.414-dy/(2*n)
       if(mobile)await touch('touchStart',{x,y})
       else{await p.mouse.move(x,y);await p.mouse.down()}
       for(let j=1;j<=4;j++){
          const xx=x+dx*j/(4*n),yy=y+dy*j/(4*n)
          if(mobile)await touch('touchMove',{x:xx,y:yy})
          else await p.mouse.move(xx,yy)
       }
       if(mobile)await touch('touchEnd');else await p.mouse.up()
    }
    yaw=a;pitch=b;await wait(244)
 }
 const forward=async (ms,until,part=1)=>{
    if(mobile){
       const b=await p.locator('#pad').boundingBox()
       await touch('touchStart',{x:b.x+b.width*.5,y:b.y+b.height*(.5-part*.368)})
    }else await p.keyboard.down('w')
    try{
       if(until)await action(until)
       if(ms)await wait(ms)
    }finally{if(mobile)await touch('touchEnd');else await p.keyboard.up('w')}
    await wait(363)
 }
 const enter=()=>tap('#enter')
 const go=async()=>{
    await key('#goal','KeyJ')
    assert.equal(await p.locator('[data-chapter]').count(),10)
    await tap('[data-stagwood]');await wait(576)
 }
 const F=()=>key('#act','KeyF')
 const take=en?'Take a pear':'取一枚山梨',feed=en?'Offer the pear':'递梨给九秋',pet=en?'Stroke his brow':'轻抚鹿额'
 assert.equal(await p.evaluate(()=>typeof window.dev),'undefined')
 let stage='enter'
 try{
    await enter()
    await go();await snap('approach')
    stage='approach'
    await forward(202,take)
    await face(.973,-.212)
    await action(take);await snap('basket')
    stage='pick';await F();await earned('stag-pear');await wait(1141);await snap('pick')
    stage='outside';await face(Math.PI-.011,-.054)
    await forward(1342);await snap('outside')
    // If we have stopped just inside the door, take another small step.
    for(let i=0;i<3;i++){
       const visible=await title()
       if(visible.includes(feed))break
       await wait(2925)
       if(!(await title()).includes(feed))await forward(143)
    }
    stage='wait';await action(feed);await snap('offering')
    await F();await earned('stag-fed')
    assert(!(await store()).marks.includes('stag-pear'))
    await wait(376);await snap('chew');await wait(2262)
    stage='approach-face'
    for(let i=0;i<7;i++){
       if((await title()).includes(pet))break
       await forward(i>1?91:121)
    }
    await snap('brow');await action(pet)
    stage='pet';await F();await earned('stag-touch')
    await snap('stroke');await wait(971);await snap('bloom')
    console.log('Completed',mobile,en,(await store()).marks)
    await key('#atlas','KeyM');await tap('[data-visit="2"]');await wait(842)
    stage='revisit';await go();await key('#goal','KeyJ')
    await tap('[data-chapter="9"]')
    await snap('revisit')
    assert((await store()).marks.includes('stag-touch'))
    console.log('Revisit OK')
 }catch(e){await snap('miss-'+stage);console.log('Failed at',stage,await title(),(await store()).marks);throw e}
},{mobile,file,q:'',width:mobile?393:1440,height:mobile?852:810,locale:en?'en-US':'zh-CN'})
