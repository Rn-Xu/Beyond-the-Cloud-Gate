// Four continuous silk paintings, each fitted to eight curved paper panels.
// No photographs, online textures or decals. All coordinates are in the
// unrolled lamp shade. The seam is deliberately hidden behind a bamboo rib.
import {T,PI,tau,half,cos,sin,max,min,sqrt,rng,canvasMap} from './base'

function brush(c,o){
 const rand=rng(5692+o*193),thin='#6e3525',char='#392431'
 function point(x,y,r,t,h,a=0){
    c.fillStyle=h;c.beginPath();c.ellipse(x,y,r,t,a,0,tau);c.fill()
 }
 function line(d,h,w=1.3){
    c.strokeStyle=h;c.lineWidth=w;c.stroke(new Path2D(d))
 }
 function mark(d,h){c.fillStyle=h;c.fill(new Path2D(d))}
 function space(x,y,angle,k,fn){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k)
    fn();c.restore()
 }
 c.lineCap='round';c.lineJoin='round'
 const wash=c.createLinearGradient(0,0,0,512)
 const paper=[['#bd5728','#ffe49d','#ffe0a7','#b45232'],['#b73629','#ffcd78','#ffc587','#9b2a22'],
   ['#927040','#ffdd9d','#ffebb7','#a35632'],['#ae4033','#ffcf8c','#ffe4aa','#a34526']][o]
 for(let j=0;j<4;j++)wash.addColorStop([0,.344,.606,1][j],paper[j])
 c.fillStyle=wash;c.fillRect(0,0,2048,512)
 // Mottled, translucent fibres under the ink.
 for(let i=0;i<1117;i++){
   const x=rand(2,2045),y=rand(0,512)
   line('M'+x+' '+y+'q'+rand(-7,7)+' '+rand(-11,3)+' '+rand(-39,39)+' '+rand(-28,28),i%2?'#94291d19':'#fffde638',rand(.3,1.6))
 }
 for(let i=0;i<512;i+=2){
    c.fillStyle='rgba(81,28,16,'+rand(.009,.075)+')';c.fillRect(0,i,2048,1)
 }
 for(let i=0;i<2048;i+=3){
    c.fillStyle='rgba(63,20,13,'+rand(.009,.059)+')';c.fillRect(i,0,1,512)
 }
 function cloud(x,y,r){
    space(x,y,0,r,()=>{
      line('M-131 10H-81Q-60 10-59-4Q-56-16-42-11C-21-46 12-31 17-14C43-29 49 3 55 4H101M-34 7H9C35 3 31 17 19 16H-136M49 14H139','#fff0c090',3)
      line('M-84 22H85M-117-15H-70','#a8522929',2)
    })
 }
 function bird(x,y,a,k,reverse=false){
   space(x,y,a,k,()=>{
      if(reverse)c.scale(-1,1)
      const border='#713122'
      line('M-7 0Q-42 4-119 19M-9 4Q-71 14-108 25',char,2.42)
      line('M-109 19L-139 20M-100 24L-133 29',thin,1.9)
      mark('M-36 1C-58-38-62-72-115-103Q-53-111-21-64L22-2Z','#be6c3e')
      mark('M-36 2L-87-8Q-69 3-61 11L-86 13L-41 19L-21 9Z',border)
      const hull='M-68 4Q-39-16 1-12C39-9 64-43 91-29L99-22C53-32 48 16 2 16Q-27 16-68 4Z'
      mark(hull,'#ffedc6');line(hull,border,1.56)
      line('M14 8Q45 0 61-18Q81-39 100-23',border,5)
      point(90,-31,9,4,'#c62820',.26);point(94,-25,2.3,2.1,char)
      mark('M98-26L139-18L99-21Z',char)
      const wing='M14-3C-10-47-26-94-61-110Q-114-123-148-158C-128-105-112-17-40 3Q-11 11 14-3Z'
      mark(wing,'#ffeac0');line(wing,'#943921',1.7)
      for(let i=0;i<7;i++){
         space(-68-i*3.7,-99+i*12.47,.174-i*.041,1,()=>{
            const d='M21 9Q-39 4-95-36Q-68 11 22 21'
            mark(d,i%2?'#462634':'#552831');line(d,'#7e3d2a',1.26)
         })
      }
      for(let i=0;i<8;i++)line('M'+(-49-i*1.82)+' '+(-84+i*11)+'q21 34 '+(31+i*3)+' '+(37-i*4.08),'#b96738c6',1.92)
   })
 }
 function leaf(x,y,a,r,h){
    space(x,y,a,r,()=>{
      mark('M0 0Q39-19 91 6Q42 18 0 0Z',h)
      line('M4 0Q37-1 74 4','#ffcc8d8a',1.2)
    })
 }
 function blossom(x,y,a,r){
    space(x,y,a,r,()=>{
       const base=rand()>.38?'#bf3028':'#ffdfb7'
       for(let i=0;i<5;i++){
         const a=tau*i/5
         point(sin(a)*11,cos(a)*11,9.43,10.53,base,-a)
         point(sin(a)*9.4,cos(a)*9.4,6.77,7.65,base==='#bf3028'?'#e74423':'#ffd9a2',-a)
       }
       point(0,0,6,5.4,'#bd2e1e')
       for(let i=0;i<11;i++){
          const a=tau*i/11,u=sin(a)*rand(7,11),v=cos(a)*rand(7,11)
          line('M0 0L'+u+' '+v,'#ffdf8c',1)
          point(u,v,1.37,1.35,'#733422')
       }
    })
 }
 function inkLotus(x,y,k){
   space(x,y,-.148,k,()=>{
     line('M0 0Q-27 51 2 219','#7d4226',5.38)
     for(let z=0;z<2;z++)for(let i=-3;i<=3;i++){
        space(0,-5,i*.438+z*.114,1-z*.346,()=>{
           const d='M0 0Q-45-26 0-99Q42-39 0 0'
           mark(d,(i+z)%2?'#c8472b':'#d95632');line(d,'#a52520',1.5)
           mark('M0-1Q-17-20 0-84Q15-21 0-1','#ffd9a1')
        })
     }
   })
 }
 if(!o){
   for(let k=0;k<3;k++){
     const ink=['#be5c253f','#9b372769','#63362b96'][k]
     c.beginPath();c.moveTo(0,512)
     for(let i=0;i<=2048;i+=3){
       const t=tau*i/2048
       const r=37*cos(3*t+k)+23*sin(9*t-k)+38*cos(5*t+k)+11*cos(21*t-k)+4*sin(68*t)+rand(-2.6,2.6)
       c.lineTo(i,332+42*k-r)
     }
     c.lineTo(2048,512);c.closePath();c.fillStyle=ink;c.fill()
   }
   for(let i=0;i<7;i++)cloud(rand(132,1923),rand(131,352),rand(.58,.942))
   for(let i=0;i<2;i++){
     const x=386+1024*i
     point(x,191,58,58,'#d53720d1')
     line('M'+(x-132)+' 208h190m-38-6h94','#ffc56d',2)
     bird(x+243,246,-.222,1.052)
     bird(x+500,292,.147,.777,true)
     for(let m=0;m<5;m++){
        space(x+247+m*35,157+m*m*2.9,.11*m,.439+.19*cos(m),()=>mark('M-24-13Q-8-14 0 0Q8-13 26-10Q14-9 2 6L0 11Q-6-3-24-13',thin))
     }
   }
 }else if(o===1){
   for(let i=-1;i<3;i++){
     space(i*932,0,0,1,()=>{
       mark('M-51 498C39 446 195 402 247 332L348 299L411 262L516 245L631 192L741 187L810 147L908 141L809 152L764 180L742 198L659 203L530 257L429 281L362 313L283 346L150 458L96 469L0 519Z','#74301f')
       line('M190 402L259 336L273 274L325 211L333 133L383 83M480 260L567 285L643 277L675 262M653 195L688 118L742 96',char,5)
       line('M271 292L208 273L157 166L80 117M305 223L407 199L459 141M142 466L91 374L12 322M411 274L516 394L667 401',thin,3)
       for(let [j,k] of [[258,329],[287,284],[304,237],[333,155],[387,93],[426,277],[514,249],[632,201],[653,204],[691,129],[565,283],[208,269],[149,166],[101,127],[93,371],[473,336],[680,189],[795,157]]){
         for(let t=0;t<5;t++){
           const a=rand(-2,1.74),u=rand(6,54)
           const x=j+u*sin(a),y=k-u*cos(a)
           line('M'+j+' '+k+'L'+x+' '+y,'#7b3825',1.76)
           if(t===0)leaf(x,y,rand(-2.71,-.734),rand(.284,.488),'#70492f')
           else if(t===1)point(x,y,5.5,6.2,'#a23421',.624)
           else blossom(x,y,rand(),rand(.433,1.074))
         }
       }
     })
   }
 }else if(o===2){
    for(let i=0;i<9;i++){
       const x=62+201*i+rand(-44,53),y=rand(7,188)
       space(x,y,rand(-.317,.366),rand(.828,1.27),()=>{
          for(let k=-1;k<5;k++){
             const h=k*123
             line('M1 '+h+'l-1 117','#635132b9',17)
             line('M-10 '+(h+2)+'q10 6 20 0M-9 '+(h+116)+'h18','#623829cb',3.5)
             if(k===1||k===2){
                const s=(i+k)%2?-1:1
                c.save();c.translate(0,h+7);c.scale(s,1)
                line('M0 0Q52-42 91-83L167-92','#593322b5',3.5)
                for(let n=0;n<10;n++)leaf(53+rand(0,72),-62+rand(-21,8),rand(-1.47,1.79),rand(.582,1.374),n%3?'#494c2bca':'#53643194')
                c.restore()
             }
          }
       })
    }
 }else{
    for(let m=0;m<7;m++){
       const x=136+m*298
       cloud(x,rand(104,163),.71)
       space(x+118,301+rand(-31,37),rand(-.289,.268),1,()=>{
           point(0,0,133,36,'#825530c8')
           for(let i=0;i<9;i++){
             const a=i*tau/9
             line('M0 0L'+(cos(a)*122)+' '+(sin(a)*32),'#ffb56791',2)
           }
           line('M0 -6Q18 36-7 233','#71542d',5.2)
       })
       inkLotus(x,rand(204,316),rand(.464,.949))
       for(let j=0;j<8;j++){
           const y=rand(356,443)
           line('M'+(x+rand(-144,147))+' '+y+'h'+rand(22,182),'#9f361f85',rand(1,3))
       }
    }
 }
 for(let i=0;i<=8;i++){
   const x=256*i
   const shade=c.createLinearGradient(x-41,0,x+41,0)
   shade.addColorStop(0,'#7c312200');shade.addColorStop(.5,'#631f159d');shade.addColorStop(1,'#7c312200')
   c.fillStyle=shade;c.fillRect(x-41,0,82,512)
   for(let j of [-1,1]){
      c.fillStyle='#69272580';c.fillRect(x+j*19,0,2,512)
      c.fillStyle='#ffe4a6ad';c.fillRect(x+j*22,0,1,512)
   }
 }
 for(let i=0;i<2;i++){
    c.save()
    if(i){c.translate(0,512);c.scale(1,-1)}
    c.fillStyle='#6e241c';c.fillRect(0,0,2048,14);c.fillRect(0,32,2048,3)
    c.fillStyle='#ffc276';c.fillRect(0,17,2048,2)
    for(let k=0;k<128;k++){
       space(16*k,24,0,1,()=>mark('M0 1L7-4L14 1L7 5Z','#643127'))
    }
    c.restore()
 }
}
let texture
export function litSilk(){
 if(texture)return texture
 texture=canvasMap(2048,2048,(c,w,h)=>{
   for(let k=0;k<4;k++){
     c.save();c.translate(0,k*512);c.beginPath();c.rect(0,0,2048,512);c.clip()
     brush(c,k);c.restore()
   }
 })
 texture.wrapS=T.RepeatWrapping
 texture.anisotropy=4
 texture.name='灯笼绢画 · 归鹤 梅信 竹风 荷华'
 return texture
}
