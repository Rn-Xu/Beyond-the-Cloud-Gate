const path=require('path'),fs=require('fs'),cp=require('child_process'),ff=require('@ffmpeg-installer/ffmpeg').path
process.chdir(path.resolve(__dirname,'..'))
const c=require('./xr-clock.cjs')()
const cuts=[0,c.approach-.317,c.draw-.448,c.cast+.613,c.arrive4-.274,c.arrive2-.221,c.arrive1-.22,c.wake1+1.526,c.end-.361]
const lines=[
 ['右手扣下扳机召剑，指向前方飞行。松手时悬停。','Hold the right trigger to summon and steer. Release to hover.'],
 ['左手长按一秒，抵达天门前。','Hold left for one second to travel.'],
 ['双手捏合，用右手在空中写剑。','Pinch both hands and trace a stroke with the right hand.'],
 ['单手捏合，沿指向穿过天门。','Pinch with the right hand and fly through the gate.'],
 ['用左手长捏换峰，短捏唤醒灵物。','Hold the left pinch to travel. Pinch briefly to awaken a seal.'],
 ['莲花绽放，浑天仪转动，云上灯火初明。','Wake the lotus and the orrery. Lanterns rise into the night.'],
 ['集齐三印，在天阙宫叩响天钟。','With all three seals, ring the bell at Cloud Palace.'],
 ['转身望向殿外，青龙从云海中升起。','Turn around to see a jade dragon rise from the clouds.']
]
if(c.sheathed){
 cuts.splice(1,1,c.landing-.33,c.sheathed+.021)
 lines.splice(1,0,['左手轻扣扳机，落地后霁光回旋入鞘。','Tap the left trigger to land. The sword circles back and slides into its scabbard.'])
}
const font=process.env.CG_CJK||'C:/Windows/Fonts/msyh.ttc',en=process.env.CG_LATIN||'C:/Windows/Fonts/segoeui.ttf'
lines.forEach((line,i)=>line.unshift(Math.max(0,cuts[i]),cuts[i+1]))
let graph=['fps=30','scale=1600:900:in_range=full:out_range=tv','pad=1920:1080:160:60:color=0x0e242c','drawbox=x=159:y=59:w=1602:h=902:color=0xb4a37b@0.65:t=1']
function text(s,fontname,size,x,y,color='fff3d6',a=0,b=c.end){
 const name='work/text'+graph.length+'.txt'
 fs.writeFileSync(name,s)
 graph.push("drawtext=fontfile='"+fontname.replace(':','\\:')+"':textfile="+name+":fontsize="+size+":fontcolor=0x"+color+":x="+x+":y="+y+":enable='gte(t,"+a+")*lt(t,"+b+")'")
}
text('叩天门     /     BEYOND THE CLOUD GATE',font,24,160,17,'f4deb2')
text('WebXR     ·     IWER  双眼模拟     /     STEREO SIMULATION',font,22,'1760-tw',19,'b9dada')
for(let [a,b,zh,eng] of lines){
 text(zh,font,31,'(w-tw)/2',978,'ffedc3',a,b);text(eng,en,25,'(w-tw)/2',1027,'d7e5e4',a,b)
}
graph.push('fade=t=in:st=0:d=.21'.replace('=.','=0.'),'fade=t=out:st='+(c.end-.677)+':d=0.67','format=yuv420p')
const source=c.sheathed?['-framerate','30','-i','output/playwright/stereo/%04d.jpg']:['-i','work/xr-live.webm']
const args=['-v','error','-y',...source,'-i','work/xr-mix.wav','-vf',graph.join(','),'-c:v','libx264','-threads','5','-preset','veryfast','-crf','17','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest','-metadata','title=Beyond the Cloud Gate | WebXR · IWER stereo simulation','production/WebXR.mp4']
cp.execFileSync(ff,args,{stdio:'inherit'})
console.log('WebXR.mp4 ready')

