// A small silk slip for Stagwood. The world and hands still participate
// in depth testing. One rest position for both eyes, for each complete message.
import {canvasMap} from './base'

function lines(c,text,maxWidth){
 const out=[]
 let row=''
 const chunks=text.match(/[a-zA-Z0-9’'\-]+[^\s\u3000\u3400-\u9fff]*\s*|.\s*/gu)||[]
 for(const word of chunks){
    if(row&&c.measureText((row+word).trim()).width>maxWidth){
       // Let a closing punctuation mark hang over the end of the line.
       if(/^[。，！？”、,?!]/u.test(word)){row+=word;continue}
       out.push(row.trim());row=''
    }
    row+=word
 }
 if(row.trim())out.push(row.trim())
 return out
}

export function pearLetter(a,b){
 const map=canvasMap(800,338,(c,w,h)=>{
    const wash=c.createLinearGradient(0,0,w,h)
    wash.addColorStop(0,'rgba(19,52,56,.953)')
    wash.addColorStop(.61,'rgba(16,39,47,.942)')
    wash.addColorStop(1,'rgba(27,42,49,.96)')
    c.fillStyle=wash;c.beginPath();c.roundRect(11,10,w-22,h-20,31);c.fill()
    c.lineWidth=2.3;c.strokeStyle='#ccad72';c.stroke()
    c.strokeStyle='rgba(225,201,140,.42)';c.lineWidth=1.6
    c.beginPath();c.roundRect(20,19,w-40,h-38,23);c.stroke()
    // Soft fabric band. Keep edges away from the reading field.
    c.save();c.translate(59,82)
    for(let i=0;i<5;i++){
       c.fillStyle=i%2?'#e9bd7e':'#f4d7a0'
       c.beginPath();c.ellipse(0,-12,5.6,8.3,0,0,2*Math.PI);c.fill()
       c.rotate(.4*Math.PI)
    }
    c.fillStyle='#a47240';c.beginPath();c.arc(0,0,4,0,2*Math.PI);c.fill()
    c.restore()
    c.textBaseline='middle';c.textAlign='center'
    c.fillStyle='#ffe2a7';c.font='bold 60px STKaiti, KaiTi, Georgia, sans-serif'
    c.fillText(a,w*.5,80,w-162)
    let size=47,rows=[]
    do{
       c.font=size+'px Microsoft Yahei, Segoe UI, sans-serif'
       rows=lines(c,b,w-87)
       if(rows.length<=3||size<=34)break
       size-=1
    }while(size>0)
    const step=Math.min(57,171/Math.max(1,rows.length))
    c.fillStyle='#fff8df'
    rows.forEach((s,i)=>c.fillText(s,w*.5,211+(i-(rows.length-1)*.5)*step,w-71))
 })
 return map
}

export function placeLetter(hint,head,orientation,clearing){
 // Left of the fruit and muzzle. Physical width is 57 cm at a distance
 // of about 1.5–1.6 m. Face the cyclopean eye without changing either projection.
 hint.scale.set(.57/1.31,.57*338/800/.197,1)
  const x=clearing?.723:.636,y=clearing?-.37:.174,depth=clearing?1.367:1.353
 hint.position.set(-x,y,-depth).applyQuaternion(orientation).add(head)
 hint.rotateY(Math.atan2(x,depth));hint.rotateX(Math.atan2(y,Math.hypot(x,depth)))
}
