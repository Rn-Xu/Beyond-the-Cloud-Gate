// Photograph the same animated world with the same head, lens and clock.
// Optional separation passes suppress parts of the actual geometry for inspection.
const fs=require('node:fs'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const width=Number(process.env.W||1920),height=Number(process.env.H||Math.round(width*9/16))
const file=process.env.REVIEW_BUILD||'work/lab.html',out=process.env.REVIEW||'work/remaster/study'
const orbit=(at,target,fov=43,t=99.36)=>({at,target,fov,t})
const camera=(at,target,fov=54,t=12.41,night=false)=>({at,target,fov,t,world:true,night})
const bellView=(eye,aim,fov=54,night=false)=>{
  const world=([x,y,z])=>[32+x*Math.cos(.265)-z*Math.sin(.265),33+y,-91+x*Math.sin(.265)+z*Math.cos(.265)]
  return camera(world(eye),world(aim),fov,12.41,night)
}
const beast=(mount,at,target,fov=44.4,t=99.36)=>({...orbit(at,target,fov,t),mount})
const views={
 spineD:{at:[2.6181814869765936,39.670905759813934,-61.05492931520253],absolute:true,fov:43.4,t:99.36,yaw:0.5272264754115328,pitch:-0.047677957115683206},
 spout:bellView([.51,-30.832,21.628],[0,-31.789,16.797],39),
 waterHook:bellView([-3.421,-31.597,18.569],[0,-32.119,16.692],45),
 cascade:bellView([6.571,-26.516,25.224],[1.215,-33.317,17.018],57),
 fallsTop:bellView([-.056,-28.492,18.637],[0,-31.67,15.714],39),
 plunge:bellView([-1.263,-36.34,24.96],[0,-36.332,17.183],51),
 outerFall:bellView([10.35,-31.583,21.345],[7.028,-31.764,16.911],54),
 leftFall:bellView([-6.81,-30.781,19.93],[-7.11,-31.749,16.481],49),
 nightWater:bellView([.23,-30.961,22.512],[0,-32.483,16.731],45,true),
 innerFlow:bellView([14.029,-15.637,28.157],[18,-15.712,18.261],39),
 walkFlow:bellView([-17.211,-14.109,22.14],[-17.561,-15.205,18.411],58),
 outerRight:bellView([28.871,-18.395,22.768],[27.961,-19.618,18.129],46),
 outerLeft:bellView([-29.743,-18.493,22.225],[-28.311,-19.664,18.297],47),
 foamMoon:camera([68.641,23.031,-27.368],[73.525,22.04,-28.718],46),
 courtFlow:camera([29.218,17.423,-178.256],[30.015,15.862,-184.118],43.571),
 courtMist:camera([22.316,14.72,-178.266],[21.035,13.732,-182.895],44.3),
 farFlow:bellView([29.789,-19.55,17.337],[28.7,-19.787,12.626],46),
 starFlow:camera([112,23.2, -23.62],[103.3,21.674,-28.965],43),
 peachFlow:camera([-83.18,8.241,-75.79],[-84.777,5.949,-68.81],48),
 peachFoam:camera([-87.119,6.822,-72.77],[-85.188,5.71,-68.83],49),
 peachN:camera([-83.18,8.241,-75.79],[-84.777,5.949,-68.81],48,13.41,true),
 originFlow:camera([-14.51,1.147,-4.736],[-8.71,-1.09,-2.54],45),
 starShore:camera([58,19,-74],[89,7,-30],42.2,99.8),
 cliffWind:camera([44,26,-34],[89,6.5,-28],51.8,52.31),
 cliffShadow:camera([132,6,-11],[89,12,-27],49.4,19.37),
 cliffNight:camera([58,19,-74],[89,7,-30],42.2,99.8,true),
 cloudPort:camera([21,11,-36],[32,11,-92],53,24.891),
 skyWell:camera([28,18,-48],[45,-9,-77],56,19.639),
 updraft:camera([-58,23,-78],[-93,-1,-49],58,128.3),
 seaward:camera([29,29,-45],[2,-25,-8],61,6.52),
 rootIsland:camera([47,32,-108],[28,4,-169],55.6,69.31),
 rootNight:camera([47,32,-108],[28,4,-169],55.6,69.31,true),
 waterfall:camera([26,5,-58],[29,-4,-73],47,97.3),
 cliffTeahouse:camera([-53,11,-109],[-82,2,-57],48,48.4),
 'hero':99.36, 'arrival':98.4, 'whisker':99.95,'turn':96.58,'scale':101.3,'full':104.9,
 front:orbit([0,.59,-13.76],[0,.12,-1.64],43),
 profile:orbit([14.04,1.29,-2.54],[0,.535,1.21],43.2),
 detail:orbit([13.58,.69,-2.54],[0,.1,1.15],38.6),
 bridgeNose:orbit([1.375,3.341,-4.295],[.334,.683,-3.017],39.3),
 horns:orbit([5.364,4.278,-3.22],[1.257,2.81,.046],48.6),
 scalp:orbit([-1.62,7.43,6.43],[0,2.36,2.33],54.6),
 rear:orbit([7.77,5.02,9.12],[.87,.87,1.27],46.3),
 crown:orbit([-5.5,7.26,-6.52],[0,1.28,-.411],45.8),
 right:orbit([6.25,1.23,-8.02],[.98,.623,-1.61],35.65),
 mouth:orbit([3.36,-.119,-7.81],[.44,-.166,-3.334],36.7),
 nose:orbit([.004,.645,-7.814],[0,-.22,-3.749],32.25),
 eye:orbit([4.216,1.028,-3.578],[1.482,.541,-1.541],32.42),
 ear:orbit([7.676,2.024,-.616],[1.986,.711,1.28],45.7),
 cheek:orbit([4.75,.457,-4.493],[.826,.01,-3.85],32.7),
 inner:orbit([2.451,-.841,-5.411],[.356,-.356,-3.364],41.32,98.614),
 ...Object.fromEntries([11.614,11.676,11.713,11.762,11.804,11.848,11.936,12.017,12.1,12.18].map((t,i)=>['lid'+i,orbit([3.83,.823,-3.546],[1.46,.511,-1.454],33,90+10/60+t)])),
 closed:orbit([5.813,.743,-8.746],[.951,.532,-1.806],46.18,90+10/60+11.841),
 brow:orbit([4.72,2.736,-3.922],[1.273,.714,-1.645],36),
 fang:orbit([2.619,-.419,-4.479],[.82,-.577,-3.46],45.71),
 parted:orbit([.011,-.734,-6.977],[0,-.509,-3.846],37.4,98.36),
 grip:orbit([-6.627,1.029,-6.416],[-.7,-.11,-3.716],34.7,95.78),
 corner:orbit([5.13,-.446,-1.971],[1,-.241,-1.975],38.2,96.51),
 chin:orbit([5.73,-4.35,-5.303],[.18,-1.54,-2.977],42.1),
 back:orbit([-6.422,4.693,3.12],[0,1.336,1.02],50),
 throat:orbit([5.02,-4.12,1.127],[.587,-.551,1.063],52.2),
 clawBand:beast('paw0',[-5.717,-3.053,-2.702],[-3.411,-3.166,-1.031],43.1),
 nailTip:beast('paw0',[-4.956,-4.259,-3.719],[-3.561,-4.183,-2.012],45),
 bellyPaw:beast('paw0',[-3.001,-6.055,-2.73],[-3.482,-3.559,-1.743],43.71),
 goldLimb:beast('paw3',[5.62,-3.63,.961],[3.071,-3.623,2.162],37.56,99.8),
 bronzeCuff:beast('paw2',[-5.884,-3.183,.781],[-3.163,-3.589,2.14],37.33),
 shoulder:beast('paw1',[9.355,3.78,-3.26],[2.745,-1.795,.217],46.06),
 spur:beast('paw1',[5.446,-3.202,-3.968],[3.521,-4.012,-1.954],47.41),
 elbow:beast('paw0',[-7.55,-.492,3.462],[-2.57,-1.694,.224],43.528),
 knot:beast('b14',[3.292,5.374,6.416],[.864,1.134,-.471],43.4,100.126),
 rearleft:beast('paw2',[-7.116,-2.971,-3.976],[-3.014,-3.912,1.542],41.4),
 rearr:beast('paw3',[6.93,-1.903,4.693],[3.01,-3.047,1.845],41.52),
 talon:beast('paw1',[6.81,-2.751,-4.563],[3.81,-3.864,-1.658],42.6),
 plumes:beast('paw1',[7.611,-.049,-1.913],[2.541,-1.943,.08],46.3),
 pads:beast('paw0',[-2.416,-7.524,-3.629],[-3.381,-3.862,-1.874],42),
 fore:beast('paw1',[10.214,-2.737,2.931],[2.443,-1.911,-.361],44.3),
 talonOther:beast('paw0',[-6.116,-2.971,-4.302],[-3.481,-3.947,-1.703],43.41),
 wristGold:beast('paw1',[5.253,-2.633,-1.945],[3.24,-2.932,-.935],34.8),
 young:beast('paw3',[6.101,-4.437,-.728],[3.368,-4.211,1.772],49.51,99.8),
 rearLeg:beast('paw2',[-8.736,-2.761,-2.474],[-2.386,-2.311,1.619],47.4),
 pearlHalo:beast('orb',[.13,.731,3.89],[0,0,0],49),
 pearlBack:beast('orb',[.793,-.741,-3.09],[0,0,0],52),
 fluke:beast('b105',[6.986,1.89,.588],[0,0,.546],53.2,101.348),
 point:beast('b104',[10.678,6.287,7.417],[0,.351,.81],57,100.371),
 scales:beast('b34',[6.22,.421,-.642],[1.38,.487,.712],42,101.17),
 shield:beast('b36',[.324,-6.367,-1.366],[.134,-.374,.264],52,101.17),
 dorsal:beast('b43',[-6.316,3.231,1.673],[0,1,.611],49.37,101.592),
 mantle:beast('b54',[7.92,.917,4.28],[0,.164,-1.157],44.7),
 spine:beast('b19',[3.292,5.374,6.416],[.864,1.134,-.471],43.4),
 'towerWind':camera([-29.4,16,-109.74],[-126,14.21,-203],43),
 'gorge':camera([-77.73,20.05,-66.181],[-141.2,16.231,-38.875],44),
 'pineWall':camera([-90.07,17.718,-19.17],[-116.17,6.838,-25.41],40),
 'peakDawn':camera([-125.21,32.14,-44.21],[-155.18,23.31,-81.36],45),
 'peakSun':camera([-112.41,21.974,-63.17],[-166.047,21.169,-88.74],42),
 'valleyLayer':camera([-54.12,22,-72.42],[-142.14,13.84,-189.63],47),
 'lowCloud':camera([-37.416,3.21,-44.278],[-87.648,-4.906,-142.137],59),
 'shade':camera([-89.92,34.62,-141.74],[-149.28,26.17,-76.68],51),
 'mountainBack':camera([73.186,27.496,-126.23],[129.412,19.4,-157.156],47),
 'passDawn':camera([1.59,21.17,-121.336],[-98.64,22.739,-236.925],51.1),
 'rangeNight':camera([-67,37.8,-43],[-151,27,-88],47.5,12.41,true),
 'far':camera([-44,33,-122],[-114,21.1,-144],43),
 'sun':camera([7,53,-18],[-42,46,-110],52),
 'valley':camera([8.8,56.218,-114],[7.3,31.1,-178],57),
 'range':camera([-67,37.8,-43],[-151,27,-88],47.5),
 'dawn':.9167,'gate':7,'left':15.6,'bay':35,'peach':41.34,'pond':44.69,'lotus':46.18,'sail':51.3,
 'dusk':69.73,'bells':89.69,'bell':91.36,'night':78.5,'yard':94.4,
 'wood':camera([.55,1.745,1.34],[-2.16,2.532,8.8],57),
 'cliff':camera([12,10.32,-41],[32.6,18.8,-90],56),
 'lake':camera([-90.2,6.995,-50.34],[-89,6.287,-53.26]),
 'bridge':camera([-86,8.11,-44.34],[-86,8.453,-55.316],61),
 'tree':camera([-74.36,9.234,-49.038],[-77.13,10.337,-45.76],55),
 'blush':camera([-76.03,9.521,-46.664],[-74.391,9.46,-46.53],57),
 'sprigs':camera([-88.24,10.533,-48.163],[-91.19,9.34,-48.85],51),
 'sprigSide':camera([-89.952,9.623,-47.39],[-91.19,9.46,-48.85],46),
 'twins':camera([-85.742,8.097,-60.98],[-88.376,9.716,-65.066],64),
 'twinSide':camera([-91.81,8.636,-63.736],[-87.951,10.06,-65.416],62),
 'twinRear':camera([-90.332,11.19,-70.033],[-87.646,9.99,-64.735],63),
 'root':camera([-85.7,7.19,-64.117],[-88.19,6.298,-65.427],57),
 'low':camera([-87.313,8.177,-60.64],[-88.51,11.041,-64.58],59),
 'peachNight':camera([-86,8.11,-44.34],[-86,8.453,-55.316],61,12.41,true),
 'orchard':camera([-88.876,9.46,-40.471],[-90.845,9.14,-42.74],47.8),
 'bough':camera([-87.783,9.757,-44.694],[-90.913,9.533,-42.79],53.4),
 'arching':camera([-91.777,8.018,-57.17],[-90.221,10.131,-62.851],58),
 'petals':camera([-74.81,9.365,-47.709],[-74.473,9.64,-47.342],42.2),
 'bloom':camera([-87.64,9.017,-43.147],[-88.17,9.434,-43.034],47.5),
 'bud':camera([-74.072,9.119,-47.666],[-74.312,9.322,-47.278],48.8),
 'lane':camera([-84.279,7.772,-47.762],[-88.116,9.841,-43.347],53),
 'under':camera([-87.8,7.83,-61.43],[-89.67,11.67,-64.54],58),
 'arch':camera([-81.38,7.481,-48.177],[-82.16,6.11,-51.622],61),
 'flower':camera([-84.038,8.313,-53.65],[-86,7.471,-55.316],53),
 'hall':camera([31.257,36.37,-88.546],[32.59,37.616,-93.11],61),
 'bronze':camera([30.05,37.43,-90.808],[32.461,37.568,-93.039],54),
 'lotusSeal':bellView([-.076,4.69,-.403],[0,4.553,-2.05],47),
 'sealSide':bellView([.723,4.681,-.794],[.21,4.54,-1.291],51),
 'sealMoon':bellView([-.026,4.69,-.304],[0,4.553,-2.05],49,true),
 'brass':bellView([1.277,4.733,-.923],[.585,4.572,-1.49],44),
 'chime':bellView([.07,3.95,1.588],[0,4.62,-2.06],58),
 'chimeN':bellView([.07,3.95,1.588],[0,4.62,-2.06],58,true),
 'bearing':bellView([.75,5.784,-.893],[.011,5.978,-2.06],47),
 'hammer':bellView([.337,3.39,-1.595],[.016,3.583,-2.06],55),
 'socket':bellView([.261,5.128,-1.776],[0,5.441,-2.06],48),
 'hollow':bellView([.624,2.81,-1.518],[.014,4.169,-2.06],64),
 'pauses':{...bellView([.05,2.703,-1.018],[.08,3.691,-2.06],58),ding:.146},
 'struck':{...bellView([.05,2.703,-1.018],[.08,3.691,-2.06],58),ding:.355},
 'swing':{...bellView([.05,2.703,-1.018],[.08,3.691,-2.06],58),ding:.513},
 'return':{...bellView([.05,2.703,-1.018],[.08,3.691,-2.06],58),ding:1.168},
 'peal':{...bellView([-.68,3.42,1.706],[0,4.49,-2.06],57),ding:.376},
 'hook':bellView([.589,5.957,-1.671],[.229,5.964,-2.042],57),
 'rosette':bellView([.358,6.37,-1.157],[.027,6.07,-2.06],46),
 'inside':bellView([-.26,2.556,-.891],[0,3.904,-2.06],67),
 'bellRear':bellView([-.149,4.416,-4.58],[0,4.586,-2.06],61),
 'pearl':camera([-84.957,7.853,-47.132],[-84.579,7.863,-47.244],43.8),
 'finialN':camera([-85.026,8.063,-47.186],[-84.58,7.843,-47.245],48,12.41,true),
 'stemSide':camera([-84.788,7.746,-47.519],[-84.579,7.778,-47.244],47),
 'rail':camera([-84.932,7.926,-48.332],[-84.504,7.869,-45.311],49),
 'finial':camera([-85.026,8.063,-47.186],[-84.58,7.843,-47.245],48),
 'carving':camera([-85.249,8.321,-46.412],[-84.579,7.743,-47.241],48),
 'westLantern':camera([-1.741,1.686,-1.333],[-3.387,1.45,-3.533],60),
 'boss':camera([31.37,37.403,-91.23],[32.42,37.67,-93.116],42),
 'caisson':camera([32.7,36.421,-89.4],[32,40.41,-94.27],66),
 'moon':camera([31.257,36.37,-88.546],[32.59,37.616,-93.11],60,12.41,true),
 'pass':camera([-.892,1.65,-2.032],[-.164,3.108,-45],61),
 'array':camera([27,10.18,-170.62],[27,11.53,-176],59)
}
const flags=process.argv.slice(2),diag=flags.includes('--probe'),args=flags.filter(k=>!k.startsWith('--'))
const stages=flags.includes('--banks')?['lit','noTuft','noMist','bare']:diag?['lit','noWake','noFine','solid','nostalgic','noHair']:['lit']
const keys=args.length?args:Object.keys(views)
fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async(p,errors)=>{
 const stats={}
 await p.evaluate(()=>{
   const {w,j,T}=dev,{root,head}=w.dragonProps
   const hair=head.getObjectByName('Cloud mane'),beard=head.getObjectByName('Beard')
   const S=new Map()
   for(const g of [hair.geometry,beard.geometry]){
     const ix=g.index,bytes=ix.array,amount=g.attributes.position.count
     const drop=new Uint8Array(amount),parts=g.partStarts||[]
     let fine=0
     for(let i=0;i<parts.length;i++){
        const a=parts[i],b=parts[i+1]||amount,l=b-a
        if([150,114,126].includes(l)){
          drop.fill(1,a,b)
          fine++
        }
     }
     const replacement=[]
     for(let k=0;k<bytes.length;k+=3)if(!drop[bytes[k]])replacement.push(bytes[k],bytes[k+1],bytes[k+2])
     S.set(g,{ix,cut:new T.BufferAttribute(new bytes.constructor(replacement),1),fine})
   }
   const mats=new Map()
   for(const obj of [head,root])obj.traverse(o=>{if(o.isMesh)mats.set(o,[o.material,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})])})
   const trail=w.scene.children.filter(o=>o.isMesh&&o.renderOrder===3&&o.geometry.attributes.position?.count===w.dragonProps.body.bones.length*2)
   const tuft=w.scene.children.find(o=>o.geometry?.attributes?.salt&&o.renderOrder===-60),haze=w.scene.children.find(o=>o.geometry?.attributes?.settings&&o.renderOrder===-4)
   window.photo=(v,stage,quality)=>{
     for(const [g,{ix}] of S)g.setIndex(ix)
     for(const [o,[mat]]of mats){o.material=mat;o.visible=true}
     for(const o of trail)o.visible=false
     const t=typeof v==='number'?v:v.t
     w.portrait=typeof v!=='number'
     w.eye.fov=v.fov||61;w.eye.updateProjectionMatrix()
     if(v.world){
       j.resetEvents();j.start('play');w.sky.set(!!v.night,0)
       w.arm=w.flight=0
       if(v.ding){
          const node=w.nodes[1]
          node.when=t-v.ding
          node.accents=[node.when]
       }
       dev.look(...v.at,...v.target,t)
     }else{
       j.t=0;j.start('watch')
       dev.go(t)
       if(v.absolute){
          w.arm=w.flight=0
          dev.pose(...v.at,v.yaw,v.pitch,j.t,0,0)
       }else if(v.at){
          w.arm=w.flight=0
          const {orb,body}=w.dragonProps
          const mount=v.mount==='orb'?orb:v.mount?.startsWith('paw')?body.legs[Number(v.mount.slice(3))].paw:v.mount?.startsWith('b')?body.bones[Number(v.mount.slice(1))]:head
          mount.updateWorldMatrix(true,false)
          const at=new T.Vector3(...v.at).applyMatrix4(mount.matrixWorld)
          const target=new T.Vector3(...v.target).applyMatrix4(mount.matrixWorld)
          dev.look(...at.toArray(),...target.toArray(),j.t)
       }
     }
     for(const o of trail)o.visible=root.visible&&stage!=='noWake'&&stage!=='solid'
     if(stage==='noFine'||stage==='solid')for(const [g,{cut}] of S)g.setIndex(cut)
     if(stage==='nostalgic')for(const [o,[mat,basic]]of mats)o.material=basic
     if(stage==='noHair'){hair.visible=false;beard.visible=false}
     if(tuft)tuft.visible=!['noTuft','bare'].includes(stage)
     if(haze)haze.visible=!['noMist','bare'].includes(stage)
     const stat=w.lens.picture()
     return [document.getElementById('scene').toDataURL('image/jpeg',quality).split(',')[1],
        {draws:stat.calls,triangles:stat.triangles,fov:w.eye.fov,position:w.eye.position.toArray(),yaw:j.yaw,pitch:j.pitch,t:j.t,flight:j.flight,arm:j.arm,dragon:j.dragon,events:w.nodes?.map(e=>e?.when),night:w.dark.value,trails:trail.length,filtered:[...S.values()].map(v=>v.fine)}]
   }
 })
 for(const name of keys){
   if(!Object.hasOwn(views,name))throw Error('Unknown view '+name)
   for(const stage of stages){
     const id=name+(stage==='lit'?'':'-'+stage)
     const [data,s]=await p.evaluate(([v,k,q])=>window.photo(v,k,q),[views[name],stage,.984])
     if(errors.length)throw new Error(errors[0])
     stats[id]=s
     fs.writeFileSync(path.join(out,id+'.jpg'),Buffer.from(data,'base64'))
     console.log(id,s.draws,s.triangles)
   }
 }
 fs.writeFileSync(path.join(out,'study.json'),JSON.stringify(stats,null,2))
},{width,height,file})
