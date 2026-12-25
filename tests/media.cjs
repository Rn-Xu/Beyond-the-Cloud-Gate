const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),ff=require('@ffmpeg-installer/ffmpeg').path
const assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const xrFrames=(!process.argv[2]||process.argv.includes('WebXR'))?require('../dev/xr-clock.cjs')().frames:0
for(let [name,frames,rate] of [['Reel',1800,60],['CloudGate',6720,60],['Sheathe',744,60],['WebXR',xrFrames,30]]){
 if(process.argv.length>2&&!process.argv.includes(name))continue
 const file='production/'+name+'.mp4'
 const r=cp.spawnSync(ff,['-hide_banner','-xerror','-i',file,'-filter:a','volumedetect','-f','null','-'],{encoding:'utf8'})
 if(r.status)throw Error('Media decode: '+r.stderr.slice(-300))
 let count=Number([...r.stderr.matchAll(/frame=\s*(\d+)/g)].at(-1)[1])
 const streams=r.stderr.split(/[\r\n]/).filter(x=>x.includes('Stream #0:'))
 const peak=Number(r.stderr.match(/max_volume: ([-0-9.]+) dB/)[1]),rms=Number(r.stderr.match(/mean_volume: ([-0-9.]+) dB/)[1])
 console.log(name,fs.statSync(file).size,'bytes',count,'frames, mean / peak',rms,peak,'dB',r.stderr.match(/Duration: ([0-9:.]+)/)[1])
 assert.ok(Math.abs(count-frames)<=(name==='WebXR'?3:0),'frame count '+count)
 assert.ok(streams.some(x=>x.includes('Video: h264')&&x.includes('1920x1080')&&x.includes(rate+' fps')))
 assert.ok(streams.some(x=>x.includes('Audio: aac')&&x.includes('48000 Hz')&&x.includes('stereo')))
 if(name==='CloudGate')for(const lang of ['zho','eng'])assert.ok(streams.some(x=>x.includes('('+lang+')')&&x.includes('mov_text')))
 assert.ok(peak<0&&rms>-32&&rms<-10)
}
