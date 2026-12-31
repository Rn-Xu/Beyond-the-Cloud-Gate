// Two underglaze landscapes on the fired pot, with an unpainted return
// underneath its spout. The two sides read as a journey out and back.
import {T,PI,tau,cos,sin,abs,rng,canvasMap} from './base'
let pigment
export function celadonSlip(){
 if(pigment)return pigment
 pigment=canvasMap(2048,448,(ctx,W,H)=>{
    const r=rng(941307)
    function disc(x,y,d,color){
       ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,d,0,tau);ctx.fill()
    }
    function line(color,width,p,fill=false){
       ctx.beginPath()
       ctx.moveTo(...p[0])
       for(let i=1;i<p.length;i++)p[i].length===2?ctx.lineTo(...p[i]):ctx.bezierCurveTo(...p[i])
       ctx.lineWidth=width
       if(fill){ctx.fillStyle=color;ctx.fill()}
       else{ctx.strokeStyle=color;ctx.stroke()}
    }
    function bird(x,y,size,up){
       ctx.save();ctx.translate(x,y);ctx.scale(size,size*up)
       const black='#153e44',white='#fcf4d2'
       line(black,3,[[-3,3],[-31,-16,-34,-52,-68,-59],[-17,-77,-21,-19,12,-5]],true)
       line(white,3,[[-8,2],[-25,-19,-28,-41,-42,-53],[-14,-56,-16,-23,12,-6]],true)
       line(black,3,[[1,6],[-17,22,-29,45,-69,36],[-52,39,-26,31,1,-2]],true)
       line(white,2,[[-20,2],[4,6,36,9,51,-5],[32,8,-2,21,-20,2]],true)
       line(black,3,[[22,9],[44,6,42,-8,61,-3],[74,-1]])
       line(black,2,[[-52,17],[-12,7],[-26,2]])
       disc(56,-5,3.6,'#b4301e')
       ctx.restore()
    }
    function fir(x,y,size){
       const dye='#153e44ea'
       ctx.save();ctx.translate(x,y);ctx.scale(size,size)
       line(dye,5,[[0,0],[4,-21,-9,-27,-8,-37],[-1,-45,4,-43,6,-72]])
       for(let [a,b] of [[9,-64],[-13,-45],[12,-42],[28,-26],[-33,-28]]){
          line('#15353ed9',3,[[0,b+13],[a,b]])
          for(let i=0;i<21;i++){
             const q=r(-18,18),v=b+r(-8,5)+abs(q)*.334
             disc(a+q,v,r(1.9,6),i%3?dye:'#1e524fea')
          }
       }
       ctx.restore()
    }
    ctx.lineCap='round';ctx.lineJoin='round'
    for(let side of [-1,1]){
       ctx.save();ctx.translate(side===1?512:1536,0);ctx.scale(side,1)
       // The waterline runs just above the lotus leaves.
       ctx.save();ctx.translate(113,147);ctx.scale(1.42,.97)
       disc(0,0,36,side===1?'#c14c2cf9':'#ffebbb');ctx.restore()
       for(let j=0;j<3;j++){
          const tone=['#709687c4','#3a746cda','#184951ec'][j]
          for(let sign of [-1,1]){
             const a=sign*(356-21*j),b=sign*(j*108-104),ridge=[]
             const peak=sign>0?.268:.512
             for(let i=0;i<=103;i++){
               const t=i/103,x=a+(b-a)*t,K=PI*t
               const delta=abs(t-peak-.072*cos(j*3.331))
               const top=227-(91-j*18+(sign<0?13:0))*Math.exp(-delta*(2.43+.774*j))
               const y=top-8*sin(3*K+.43*j)-12*sin(6.44*K+j+sign)+6*sin(12.4*K+j)+r(-4,4)
               ridge.push([x,y])
               if(i%3===0)line(tone,r(1.15,4),[[x,y],[x+sign*r(-24,3),Math.min(233,y+r(8,49))]])
               if(i%4===0)disc(x,y-.39,r(.88,3.9),tone)
             }
             const shade=ctx.createLinearGradient(0,141+j*11,0,249)
             shade.addColorStop(0,tone);shade.addColorStop(1,tone.slice(0,7)+'0b')
             line(shade,1,ridge.concat([[b,246],[a,246]]),true)
             line(tone,1.8,ridge)
          }
       }
       for(let i=0;i<28;i++){
          const x=r(-287,192),y=r(208,244)
          line(i%2?'#ffeec79d':'#1c5248c4',r(1.3,3.2),[[x,y],[x+r(27,92),y+r(-2,2)]])
       }
       fir(-213,224,1.056);fir(-256,222,.667);fir(236,224,.449)
       bird(-46,151,.893,1)
       bird(32,129,.551,-1)
       line('#97372a',3.7,[[294,141],[310,141],[310,169],[294,169],[294,141]])
       line('#97372a',3,[[300,164],[300,149],[306,147],[306,163]])
       ctx.restore()
    }
 })
 pigment.wrapS=T.RepeatWrapping; pigment.anisotropy=4
 return pigment
}
