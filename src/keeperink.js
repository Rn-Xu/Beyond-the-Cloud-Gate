// A field notebook written and illustrated for the house. The curves
// follow the profile of Nine Autumns, including his crooked crown and tail.
// The lower portion of the same atlas contains the dispensary drawer slips.
import {T,PI,tau,sin,cos,rng,canvasMap} from './base'
export const notes=17,cloth=15,damask=16,slips=18
export const roots=['当归','生地','白术','苏叶','栀子','赤芍','丹皮','茯苓','玉竹','桂枝','远志','知母','紫菀','黄精','白芷','桔梗','青黛','薄荷','辛夷','松节','何首乌','麦冬','山楂','陈皮']
function brush(c,line,color='#39362b',width=4,fill=false){
 const p=new Path2D(line)
 c.fillStyle=c.strokeStyle=color
 c.lineWidth=width
 if(fill)c.fill(p)
 if(width>0)c.stroke(p)
}
function drawing(c){
 const ink='#352d23',ash='#70674d',rust='#aa562b'
 c.lineCap=c.lineJoin='round'
 for(let [d,k,w] of [
    ['M77 217 Q21 165 34 125 Q43 158 105 164',ash,4],
    ['M79 165 C151 118 256 215 331 165 C366 133 342 80 393 60 C380 90 412 111 417 134 Q383 161 352 249 Q326 294 289 276 C239 264 204 255 153 251 Q122 303 78 257 C51 238 49 201 79 165','#55462f',8],
    ['M79 165 C145 121 253 216 332 167 C367 133 342 80 393 60 Q363 111 389 145 Q369 188 341 238 Q311 273 267 249 L164 234 Q106 298 78 257 Q47 232 79 165','#9a774c',1],
    ['M64 239 Q69 285 28 321 L51 346 Q55 369 39 426 L56 426 Q72 362 73 343 L60 322 Q109 311 138 254',ash,5],
    ['M97 251 Q69 286 79 317 L123 361 L157 413 L174 408 L139 348 L102 307 L152 251',ink,5],
    ['M275 246 L281 328 L304 415 L322 413 L304 328 L304 248',ink,6],
    ['M324 256 L363 304 L344 330 Q342 359 368 370 L373 394 L389 373 L373 333 L388 305 Q380 255 340 221',ash,4],
    ['M367 98 Q314 91 303 42 Q343 32 378 82 Q401 24 434 57 L455 90 L486 95 Q495 124 478 131 L419 134 L391 171','#a57b4e',5],
    ['M369 89 Q331 79 322 51 Q349 61 376 94 M389 79 Q427 43 437 78 Q448 100 481 97 M475 130 Q426 120 417 133 M376 125 Q358 180 340 190',ink,4],
    ['M414 86 Q425 74 433 86 Q421 95 414 86 M474 96 Q490 93 489 111 Q472 107 474 96 M34 421 L57 420 L47 433 L26 434 M151 407 L177 408 L186 421 L163 425 M305 409 L325 409 L338 422 L309 421',ink,2],
    ['M397 69 Q385 12 324 -12 Q283 -21 258 -45 M364 16 Q334 -34 352 -75 M399 59 C412 -26 448 2 454 -44 M330 -9 Q302 -32 305 -64 M418 17 L408 -34',ash,6],
    ['M391 70 Q361 -10 305 -21 Q257 -36 253 -75 M321 -21 Q294 -39 290 -57 M369 23 C334 -13 379 -62 353 -84 M412 33 Q460 -29 479 -35 M404 47 L392 -18 M440 0 L460 -59',rust,3],
    ['M10 451 Q135 433 207 449 M233 446 Q335 426 402 443 M11 437 L7 396 M22 440 Q3 403 -8 399 M433 443 Q417 409 446 371 M439 432 Q452 397 470 399',ash,3]
 ])brush(c,d,k,w,k!==ink&&k!==ash&&k!==rust||d.includes('M414'))
 const rand=rng(173)
 for(let i=0;i<51;i++){
    const x=rand(82,326),y=rand(181,233)
    c.fillStyle='rgba(244,220,162,.69)';c.beginPath();c.ellipse(x,y,rand(1.6,4.2),rand(1.4,3.8),-.3,0,tau);c.fill()
 }
}
export function keeperPage(){
 const art=canvasMap(1536,1536,(c,W,H)=>{
    const rand=rng(410)
    c.fillStyle='#ffebba';c.fillRect(0,0,W,H)
    const stroke=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    for(let i=0;i<12400;i++)stroke(rand()*W,rand()*H,rand(.5,8),rand(.5,2),'rgba(94,57,39,.119)')
    c.lineWidth=3;c.strokeStyle='#925c39'
    for(let a of [39,752])c.strokeRect(a,41,646,804)
    c.save();c.translate(83,299);c.scale(1.105,1.075);drawing(c);c.restore()
    const txt=(t,x,y,h,paint='#352924',v=true)=>{
        c.fillStyle=paint;c.textBaseline='middle';c.textAlign='center'
        c.font=h+'px STKaiti,KaiTi,"Kaiti SC","Noto Serif CJK SC",serif'
        if(v)[...t].forEach((a,i)=>c.fillText(a,x,y+i*h*1.09))
        else c.fillText(t,x,y)
    }
    txt('九秋小照',536,115,47,'#8e3826',false)
    txt('棲霞守林記',1316,137,72)
    txt('九秋性靜，聞劍鳴則遠。',1196,120,48)
    txt('初見勿逐，徐行相近。',1106,120,48)
    txt('取案上山梨，托於掌心。',1016,120,48)
    txt('若低首近人，輕撫其額。',926,120,48)
    txt('霜降記',817,559,41,'#674b34')
    stroke(789,701,73,97,'#9a3322');txt('栖霞',826,726,38,'#ffdec3')
    for(let i=0;i<24;i++){
       const x=i%6*256,y=960+144*Math.floor(i/6)
       c.lineWidth=4;c.strokeStyle='#91522f';c.strokeRect(x+5,y+6,246,130)
       txt(roots[i],x+129,y+75,68,'#251d20',false)
    }
 })
 art.anisotropy=4
 return art
}
