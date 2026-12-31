// Compare render load using the same camera and readback. No frame limiter.
const fs=require('fs'),tag=process.env.TAG||'current',mobile=!!Number(process.env.COMPACT)
const dir='work/probe';fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(async({f,c,focus})=>{
    const {j,w,pose,go,draw,T}=dev
    const a={},labels=new Map(),gpu=w.renderer.getContext(),px=new Uint8Array(4),samples=[]
    let num=0,measure=false,totals,objects,render=draw
    const sync=()=>gpu.readPixels(0,0,1,1,gpu.RGBA,gpu.UNSIGNED_BYTE,px)
    function nameOf(o){
       const parts=[]
       for(let i=o;i&&i!==w.scene;i=i.parent)if(i.name)parts.unshift(i.name)
       const key=Object.keys(w.pal).find(k=>w.pal[k]===o.material)||o.material?.type?.replace('Material','')||''
       return [...parts,key].join('/')||'misc'
    }
    const seen=new WeakSet(),hook=()=>w.scene.traverse(o=>{
       if(!o.geometry||seen.has(o))return
       seen.add(o)
       const name=nameOf(o),id=num++
       const before=o.onBeforeRender.bind(o)
       const n=o.geometry.index?.count||o.geometry.attributes.position?.count||0
       const p=new T.Vector3();o.getWorldPosition(p)
       a[id]={name,n:n/3,pos:p.toArray().map(v=>+v.toFixed(2))}
       o.onBeforeRender=(...args)=>{
          before(...args)
          if(!measure||args[2]!==w.eye)return
          const g=o.geometry,b=g.index?.count||g.attributes.position?.count||0
          const tris=Math.min(b,g.drawRange.count)*(o.isInstancedMesh?o.count:1)/3
          totals[name]=(totals[name]||0)+tris;objects.push([id,tris])
       }
    })
    hook()
    const route=[
      ['home',0,2.09,28,Math.PI,.119],['indoor',-.351,2.232,36.051,Math.PI,-.079],['shelf',-.514,6.132,40,Math.PI*1.372,-.096],
      ['pond',-86,7.736,-44.17,0,-.09],['grotto',-86,4.688,-60.546,0,-.127],
      ['sky',89,23.811,-20,0,.06],['dock',89,23.811,-13,Math.PI,-.1],
      ['high',89,55.729,91.154,Math.PI,.11],['wish',89,55.824,99.07,Math.PI,.042],['under',88,55.65,103.23,Math.PI,.866],
      ["towerday",-84,27.756,112.451,0,0.12491,12,0],
      ["guardian",-86.068,27.867,109.941,-0.2716,-0.21558,12,0],
      ["inn",-82.823,27.82,104.414,-0.31837,0.05569,12,0],
      ["westshop",-84.661,27.796,98.174,-1.42867,0.01019,12,0],
      ["pastry",-88.122,27.934,97.112,-1.71435,-0.18515,12,0],
      ["rice",-90.635,27.874,99.687,0.01567,-0.16097,12,0],
      ["bench",-79.992,27.889,99.559,1.24351,-0.01881,12,0],
      ["panda",-79.074,28.027,98.577,1.56514,-0.10096,12,0],
      ["paint",-79.225,27.872,96.709,1.44461,-0.2373,12,0],
      ["wall",-76.483,27.799,95.982,1.60011,0.10436,12,0],
      ["square",-81.929,27.889,85.255,-3.06897,0.01095,12,0],
      ["ao3",-72.686,26.117,61.354,-2.25658,-0.19313,12,0],
      ["aoeye",-90.083,25.528,64.66,2.54969,-0.19345,12,0],
      ["marketwide",-55.572,41.851,122.471,-0.91378,-0.34307,12,0],
      ["fishgate",-83.654,28.22,111.946,-0.02001,0.18004,22.462,1],
      ["fishtown",-88.303,28.342,87.155,2.76482,0.21896,23.418,1],
      ["runfish",-86.294,32.034,91.157,1.32248,0.1279,16.322,1]]
    if(w.ship&&w.desks){
       route.push(['portwide',42,7.312,53.764,-.862,-.05],['onboard',16.102,1.934,39.323,1.565,-.04],
          ['prow',23.681,2.09,34.688,0,-.04],['behind',23.812,2.01,34.762,Math.PI,.15],
          ['cabin',23.81,1.901,40.112,Math.PI,-.063],['chart',23.946,1.917,43.46,-Math.PI/2,-.417],
          ['globes',23.88,1.897,43.458,Math.PI/2,-.147],['stern',22.509,1.937,47.035,Math.PI,.121,16],
          ['cat',.136,2.069,34.519,2.223,-.473],['theatre',5.289,.884,39.42,0,-.088])
       for(const [key,value] of Object.entries(w.desks)){
          const here=value.p.localToWorld(new T.Vector3(0,.871,1.942))
          route.push([key,...here.toArray(),-value.s.p.rotation.y,-.165,13])
       }
    }
    if(w.dream?.scroll&&w.edition){
       route.push(['bedside',-5.47,6.132,40.433,0,-.246],['moth',-2.472,6.13,39.726,0,-.477],
       ['island',32.82,19.128,72.34,Math.PI,-.331,12,2],['cases',32.818,13.211,81.821,Math.PI,.064,12,2],
       ['stones',32.221,12.789,90.361,Math.PI,.218,13,2],
       ['porch',42.567,13.417,85.917,Math.PI,.147,17,2],['cot',42.02,13.667,90.832,1.572,-.68,19,2],
       ['open',42.748,13.634,91.811,.044,-.239,11,2],['field',21.338,13.734,88.181,.567,.116,8,2],
       ['bridge',38.251,13.298,88.306,-1.568,.011,11,2],['table',-2.428,6.113,39.076,0,-.582,13,2],
       ['roof',-.03,17.542,38.65,3.41,-.184,13,2],['bow',23.722,1.914,34.63,0,-.026,12,2])
    }
    if(w.stag)route.push(
       ["smith",26.839,9.721,-196.143,0.06749,-0.1782],
       ["cave",27,9.866,-191.5,0,0.03644],
       ["forgepot",19.588,9.871,-195.551,0.48321,-0.0979],
       ["ore",27.228,9.88,-202.53,-0.03711,-0.07423],
       ["trackway",105.366,13.437,34.21,-1.82152,-0.03582],
       ["autumnarch",101.35,15.945,50.762,-0.58848,0.13039],
       ["wild",87.836,13.573,35.098,3.11323,-0.0404],
       ["oldlook",86.601,13.744,43.655,3.10219,0.27215],
       ["roomhero",87.733,19.397,32.57,-0.05021,-0.11751],
       ["drawer",86.638,13.506,28.984,-1.39719,-0.42456],
       ["treeentry",87.796,13.519,31.798,0.01508,0.00965],
       ["maplerise",93.661,13.67,28.597,-1.00297,0.55111],
       ["mossbowl",100.947,12.749,32.104,-0.3179,0.05828],
       ["spout",99.842,14.244,29.197,0.00819,-0.03741],
       ["goldpool",103.949,13.899,34.581,-0.5754,-0.14696],
       ["gladeleft",87.93,13.726,36.536,1.54334,-0.03336])
    let laid=false
    for(const view of [.9,6.51,12.07,21.57,42.595,45.86,70.361,80.24,91.37,99.561,105.168,...route]){
       if(focus&&!focus.includes(String(Array.isArray(view)?view[0]:view)))continue
       if(Array.isArray(view)){
         let [_,x,y,z,Y,P,t=12,d]=view
         if(!laid)j.start('play')
         j.warp(view[1]<-55?2:view[1]>70?3:0)
         if(d===2&&!laid){
            const r=w.realm
            for(let key of ['silkwake','landscape','intopaper','layout','teawisp','homebird'])r.marks.set(key,-135)
            r.painting=Array.from({length:49},(_,i)=>[Math.round(i/48*251+2),Math.round(110+49*Math.cos(i/48*19))])
            r.layout=[[0,-973,176,0],[1,1008,171,0],[2,0,417,0],[3,-1467,167,6],[3,1459,173,18],[6,-1336,807,0],[7,1344,772,0],[5,836,799,0],[4,-832,845,0],[4,-545,124,0],[4,552,132,0],[4,1021,619,0]]
            w.dream.rebuild(r)
            laid=true
            hook()
         }
         if(d===1){for(let k of ['fishlamp','offering','buns','awaken','parade'])w.realm.marks.set(k,6); w.realm.dye=0}
         if(_==='stern'||_==='highW'||_==='highE'){
            for(let k of ['tying-0','tying-1','kite','graft'])w.realm.marks.set(k,3)
         }
         w.sky.set(d===1,0)
         w.movingParts?.forEach(m=>m.update(new T.Vector3(x,y,z),0,true))
         render=k=>pose(x,y,z,Y,P,t+k/60,0,0)
       }else render=k=>go(view+k/60)
       render(0);render(1);sync()
       let t=performance.now(),s
       for(let i=0;i<f;i++)s=render(i+2)
       sync()
       const elapsed=(performance.now()-t)/f;objects=[];totals={}
       measure=true;render(f+2);measure=false
       objects.sort((a,b)=>b[1]-a[1])
       samples.push({name:Array.isArray(view)?view[0]:view,ms:elapsed,tris:s.triangles,calls:s.calls,totals,heavy:objects.slice(0,55),pos:j.pos.toArray()})
    }
    return {samples,a,heap:performance.memory?.usedJSHeapSize,gl:w.renderer.info.memory}
 },{f:+process.env.STEPS||6,focus:process.env.PROBE_SITES?.split(",")})
 fs.writeFileSync(dir+'/stats-'+tag+(mobile?'-m':'')+'.json',JSON.stringify(data))
 console.table(data.samples.map(({name,ms,tris,calls})=>({name,ms:ms.toFixed(2),tris,calls})))
 console.log('heap',data.heap,'GPU',data.gl)
},{mobile,width:mobile?411:1280,height:mobile?814:720,file:process.env.REVIEW_BUILD||'work/lab.html'})
