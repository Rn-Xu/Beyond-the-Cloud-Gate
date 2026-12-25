const fs=require('fs'),cp=require('child_process'),ff=require('@ffmpeg-installer/ffmpeg').path
for(let k of ['score','pines','wind','falls','steps','bell','summon','chimes']){
 const wav='work/recording/'+k+'.wav';if(!fs.existsSync(wav))continue
 const raw=fs.readFileSync(wav)
 let sq=0,p=0,a=-40,d=0
 for(let i=44;i<raw.length;i+=2){
   let v=raw.readInt16LE(i)/32768;sq+=v*v;p=Math.max(p,Math.abs(v));if(Math.abs(v)>.04&&a<0)a=(i-44)/192000
 }
 const db=v=>20*Math.log10(v)
 const rms=db(Math.sqrt(sq/((raw.length-44)/2)))
 const gain=Math.min(-1.35-db(p),-17-rms)
 console.log(k,'rms',rms.toFixed(2),'peak',db(p).toFixed(2),'gain',gain.toFixed(2),'attack',a.toFixed(3))
 cp.execFileSync(ff,['-v','error','-y','-i',wav,'-af','volume='+gain+'dB,afade=t=in:d=0.009,afade=t=out:d=0.075:st='+((raw.length-44)/192000-.08),'-b:a',k==='score'?'192k':'128k','assets/'+k+'.mp3'])
}
