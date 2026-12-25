const fs=require('fs'),cp=require('child_process'),path=require('path'),ff=require('@ffmpeg-installer/ffmpeg').path
process.chdir(path.resolve(__dirname,'..'))
const rate=48000,read={}
const bladeTake=process.argv.includes('--sword')
const video=process.argv.includes('--reel')||bladeTake?null:require('./xr-clock.cjs')()
const samples=key=>{
 if(read[key])return read[key]
 const raw=cp.execFileSync(ff,['-v','error','-i','assets/'+key+'.mp3','-ac','2','-ar','48000','-f','f32le','-'],{maxBuffer:100e6})
 return read[key]=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
}
const smooth=(x,a,b)=>{let f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f)}
const tracks=['score','pines','falls','wind','bell','summon','chimes','steps']
function make(sec,xr=false,reel=false){
 const mix=new Float32Array(Math.ceil(sec*rate)*2)
 function put(key,start,level,pan=0,scale=1,off=0,duration=1e3,fi=.012,fo=.39,env=null){
   let a=samples(key),st=off*rate,n=Math.min(Math.floor((a.length/2-st)/scale),Math.round(duration*rate))
   let z=Math.round(start*rate)
   let l=level*Math.sqrt(1-pan),r=level*Math.sqrt(1+pan)
   for(let i=0;i<n&&z+i<mix.length/2;i++){
    if(i+z<0)continue
    let t=i/rate,f=t+start,x=st+i*scale,k=Math.floor(x),p=x-k
    let e=smooth(t,0,fi)*(1-smooth(t,n/rate-fo,n/rate))*(env?env(f):1)
    for(let j=0;j<2;j++){
     let b=a[2*k+j]||0,c=a[2*k+j+2]||0
     mix[(i+z)*2+j]+=(b+(c-b)*p)*e*(j?r:l)
    }
   }
 }
 function cue(key,t,gain,pitch,pan=0,off=0,len=7.8){
   put(key,t,gain,pan,pitch,off,len,.012,.41)
   put(key,t+.184,gain*.153,-pan*.81,pitch*.995,off,len,.038,.61)
   put(key,t+.48,gain*.061,pan*.651,pitch,off,len,.065,.81)
 }
 if(bladeTake){
   const cues=JSON.parse(fs.readFileSync('output/playwright/blade-take/events.json','utf8'))
   const at=k=>cues.find(([name])=>name===k)[1]
   put('score',0,.547,0,1,36.61,sec,.32,1.23)
   put('pines',0,.169,-.26,.962,4.91,sec,.13,.94)
   put('falls',0,.129,.39,.93,1.42,sec,.11,1.01)
   put('wind',0,.154,.11,1,1.41,1.711,.06,.83)
   put('wind',at('summon')+1.366,.27,-.18,.97,3.862,3.74,.78,.73)
   put('chimes',.114,.117,.43,1.117,.351,5.12,.049,1.54)
   put('summon',at('landed')+.031,.254,-.51,1.115,.188,1.42,.23,.721)
   put('summon',at('landed')+.621,.169,.507,1.249,.613,1.12,.226,.492)
   put('summon',at('slide'),.237,.139,.824,.184,.512,.096,.133)
   put('summon',at('seat'),.307,-.29,1.41,.631,.432,.012,.221)
   put('steps',at('landed'),.371,0,.81,.21,.529,.012,.243)
   let side=0
   for(const [name,t] of cues)if(name==='step'){
     const r=(side++%2)===1
     put('steps',t,.319,r?.122:-.122,r?1.13:1.043,r?1.163:.223,.4,.01,.192)
   }
   cue('summon',at('summon'),.61,1.029,-.09,0,4.94)
 }else if(reel){
   // A continuous 30 second section of the same original score under the short cut.
   put('score',0,.843,0,1,81.8,30,.523,1.52)
   put('pines',0,.135,-.35,1,3,30,.16,2.14)
   for(let [start,len,pan] of [[1.32,4.94,.1],[7.55,3.16,-.31],[14.39,3.82,.21],[20.16,9.62,.157]]){
     put('wind',start,.226,pan,1,3.12,len,.672,1.17)
   }
   put('falls',1.1,.152,-.34,.966,1.2,7.21,1.4,1.69)
   put('falls',7.16,.116,.332,.913,4,7.13,1.146,1.39)
   cue('chimes',.008,.321,.972,-.41,0,2.05)
   cue('summon',.147,.611,1.02,-.08)
   cue('summon',2.639,.55,.791,.084)
   cue('chimes',3.42,.268,1.269,.448,0,2.36)
   cue('summon',5.683,.498,.866,-.126)
   put('summon',8.422,.314,-.43,1.114,.21,1.21,.271,.511)
   put('summon',9.276,.279,.423,1.224,.461,1.233,.137,.44)
   cue('chimes',10.23,.319,1.146,-.126,0,2.113)
   cue('chimes',12.531,.422,1.168,.166,0,3.042)
   cue('bell',12.658,.242,1.782,-.118,0,3.11)
   cue('bell',15.234,.476,1.196,.13,0,4.11)
   cue('summon',15.15,.341,.728,.124,0,3.1)
   cue('chimes',16.216,.243,.872,.412,0,2.753)
   cue('steps',17.976,.166,.868,-.13,0,.81)
   cue('bell',19.079,.831,.577,0,0,10.88)
   cue('summon',20.48,.377,.608,-.36)
   cue('summon',24.197,.377,.875,.33)
   cue('chimes',26.65,.331,.866,-.312,0,3.12)
 }else if(xr){
   put('score',0,.756,0,1,37,sec,.83,3.864)
   put('pines',0,.207,-.289,.974,0,sec,.3,1.69)
   put('wind',video.summon-.142,.216,.05,.945,1,video.arrive4-video.summon+.32,.91,1.72)
   put('falls',video.approach+.777,.112,.48,1,0,video.arrive4-video.approach,1.27,1.27)
   cue('chimes',.06,.293,.92,-.52,0,4.89)
   cue('summon',video.summon,.553,1.06,.12)
   if(video.sheathed){
     put('steps',video.landing+.19,.281,0,.86,.21,.5,.01,.183)
     put('summon',video.landing+.533,.241,.427,1.111,.187,1.797,.249,.619)
     put('summon',video.sheathed-.889,.218,.168,.824,.184,.512,.092,.13)
     put('summon',video.sheathed-.399,.319,-.271,1.41,.631,.421,.014,.206)
   }
   cue('chimes',video.approach,.274,1.17,.43,0,2.617)
   cue('summon',video.cast,.441,1.21,.13)
   cue('summon',video.gate,.596,.868)
   cue('summon',video.wake4,.387,.891,-.074)
   cue('chimes',video.wake2,.374,1.22,-.16,0,3.421)
   cue('bell',video.wake3,.359,1.66,.254)
   cue('bell',video.wake1,.741,.612,0,0,12)
   cue('summon',video.wake1+5.711,.48,.58,.31)
   put('wind',video.wake1+3.073,.195,-.077,1.195,2,8.81,2.17,1.29)
 }else{
   put('score',0,.826,0,1,0,112,.086,5.53,t=>1.04-.162*smooth(t,51,66)+.117*smooth(t,69,80))
   for(let s of [0,36.111,72.55])put('pines',s,.218,s===0?-.484:.245,.998,0,41.12,s===0?.21:2.78,3.4,t=>.41+.69*(1-smooth(t,4,12))+.67*smooth(t,37,44)*(1-smooth(t,46,54))+.26*smooth(t,76,86))
   for(let [t,len,k] of [[1.834,18.653,.266],[25.6,16.943,.27],[47.96,18.435,.198],[71.24,14.029,.212],[94.379,17.336,.278]])put('wind',t,k,.041,1.048,1.75,len,2.7,3.3)
   for(let [t,len,g,pan] of [[6.8,9.411,.181,-.32],[16.992,12.516,.18,.211],[37.6,12.919,.149,-.413],[53.4,9.451,.13,.471],[74.84,7.043,.118,.343],[96,10.03,.091,.131]])put('falls',t,g,pan,.975,1.21,len,2.631,2.481)
   cue('chimes',.021,.417,.967,-.537,0,3.22)
   cue('summon',.43,.749,1.026,-.061)
   cue('summon',11.97,.607,.711,.059)
   cue('chimes',13.781,.314,1.418,.389,0,5.28)
   // A soft double pass follows the blade from one side of the listener to the other.
   for(let [t,d] of [[20.31,1],[40.199,-1],[64.682,1],[82.7,-1]]){
     put('summon',t+.548,.224,d*.486,1.13,.245,1.223,.27,.47)
     put('summon',t+1.437,.173,-d*.452,1.223,.443,1.34,.163,.526)
   }
   cue('summon',23.318,.673,.856,-.108)
   cue('chimes',24.427,.324,.91,.155,0,4.553)
   cue('summon',28.044,.38,1.112,-.211)
   cue('chimes',41.582,.213,.946,-.415,0,3.721)
   cue('chimes',44.848,.539,1.168,.192)
   cue('bell',45.046,.265,1.782,-.118)
   cue('summon',48.843,.34,1.196,.198)
   cue('chimes',65.987,.268,1.055,.239,0,4.233)
   cue('bell',69.741,.515,1.129,.211)
   cue('summon',69.413,.587,.693,-.094)
   cue('chimes',77.191,.382,.875,.471)
   cue('steps',85.627,.281,.836,.18,.21,1.54)
   cue('steps',87.1,.231,.834,-.19,.235,1.7)
   cue('bell',90.123,.857,.577,0,0,16.52)
   cue('summon',91.154,.323,.513,.058)
   cue('summon',95.311,.399,.73,-.489)
   cue('summon',99.773,.435,.888,.413)
   cue('chimes',104.025,.323,.941,-.352)
   cue('bell',108.25,.312,.821,.062)
 }
 let peak=0,sq=0
 const buf=Buffer.alloc(44+mix.length*2)
 buf.write('RIFF',0);buf.writeUInt32LE(buf.length-8,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16)
 buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(rate,24)
 buf.writeUInt32LE(rate*4,28);buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(mix.length*2,40)
 for(let i=0;i<mix.length;i++){
   let t=i/(2*rate),x=mix[i]*1.216*(1-smooth(t,sec-1.32,sec-.095))
   let val=.93*Math.tanh(x/.93)
   peak=Math.max(peak,Math.abs(val));sq+=val*val
   buf.writeInt16LE(Math.round(32767*val),44+i*2)
 }
 let name=bladeTake?'sword':reel?'reel':xr?'xr':'journey'
 fs.writeFileSync('work/'+name+'-mix.wav',buf)
 console.log(name,'peak', (20*Math.log10(peak)).toFixed(2),'rms', (10*Math.log10(sq/mix.length)).toFixed(2))
}
if(bladeTake)make(12.4)
else if(!process.argv.includes('--reel')){
 if(!process.argv.includes('--xr'))make(112)
 make(video.end,true)
}
if(!bladeTake&&!process.argv.includes('--xr'))make(30,false,true)

