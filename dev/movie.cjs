const cp=require('child_process'),ff=require('@ffmpeg-installer/ffmpeg').path,fs=require('fs'),path=require('path')
process.chdir(path.resolve(__dirname,'..'))
const duration=112,N=duration*60
const captions=[
 [0.18,3.67,'叩天门   ·   听风台','Beyond the Cloud Gate   /   Wind Terrace'],
 [4.42,9.57,'御剑离山。随时接手，选择自己的航线。','Ride out over the cloud sea. Take the reins at any time.'],
 [10.38,15.91,'穿过天门，十二柄飞剑分列左右，为你开路。','Twelve blades take wing at your side as you cross the gate.'],
 [18.95,23.34,'藏剑峰   ·   霁光回旋，落回脚下。','Sword Sanctuary   /   Jiguang circles back beneath your feet.'],
 [23.73,28.01,'靠近古剑，唤醒第一枚灵印。','Wake the first seal beside the ancient sword.'],
 [36.47,41.69,'照花汀   ·   飞过重檐，循着花香落在桥上。','Peach Spring   /   Glide over the eaves to the bridge.'],
 [44.12,49.57,'用手势写剑，或与莲花直接共鸣。','Trace a stroke in the air or touch the lotus seal.'],
 [61.1,65.65,'摘星楼   ·   观星','Star Pavilion   /   The celestial clock'],
 [68.23,73.81,'星环渐转，夜色落在群峰之间。','The orrery turns. Night settles over the peaks.'],
 [79.01,83.21,'天阙宫   ·   归山','Cloud Palace   /   Homecoming'],
 [87.68,91.93,'集齐三印，叩响天钟。','With all three seals, sound the bell.'],
 [94.81,100.93,'回身望向殿外，青龙从云间抬首。','Turn around. A jade dragon lifts its head above the clouds.'],
 [107.32,111.28,'云上剑宗   ·   自由探索仍在继续','The clouds are yours to explore.']
]
function time(n){
 const pad=(v,k)=>String(v).padStart(k,'0')
 return '00:'+pad(Math.floor(n/60),2)+':'+pad(Math.floor(n%60),2)+','+pad(Math.round((n%1)*1000),3)
}
fs.mkdirSync('production/Captions',{recursive:true})
for(let [k,i] of [['zh',2],['en',3]]){
 const data=captions.map((a,n)=>[n+1,time(a[0])+' --> '+time(a[1]),a[i]].join('\n')).join('\n\n')+'\n'
 fs.writeFileSync('production/Captions/CloudGate.'+k+'.srt',data)
}
if(process.argv.includes('--captions'))process.exit(0)
for(let i=0;i<N;i++){
 const file='work/rushes-v2/'+String(i).padStart(5,'0')+'.jpg'
 if(!fs.existsSync(file)||fs.statSync(file).size<30000)throw Error('Missing frame '+i)
}
let args=['-v','error','-stats','-y','-framerate','60','-i','work/rushes-v2/%05d.jpg','-i','work/journey-mix.wav','-i','production/Captions/CloudGate.zh.srt','-i','production/Captions/CloudGate.en.srt',
'-map','0:v','-map','1:a','-map','2:s','-map','3:s','-vf','scale=iw:ih:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,fade=t=out:st=110.71:d=1.24',
'-c:v','libx264','-crf','18','-preset','fast','-threads','8','-profile:v','high','-level:v','4.2','-maxrate','22500k','-bufsize','41000k','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
'-c:a','aac','-b:a','256k','-c:s','mov_text','-disposition:s:0','0','-disposition:s:1','0','-metadata:s:s:0','language=zho','-metadata:s:s:1','language=eng','-metadata','title=叩天门 · Beyond the Cloud Gate','-metadata','comment=Continuous guided flight, rendered from the playable 3D experience.','-movflags','+faststart','-t','112','production/CloudGate.mp4']
let log=fs.openSync('work/encoding.log','w')
cp.execFileSync(ff,args,{stdio:['ignore','ignore',log]});fs.closeSync(log)
console.log('Movie encoded',fs.statSync('production/CloudGate.mp4').size,'bytes')

