import {T,tau,PI,half,sin,cos,abs,lerp,rng,col,tint,vec,group,mesh,lit,flat,surface,canvasMap,WOOD,GOLD,WHITE} from './base'
import {gilt,bronze,wire,teal,pair} from './craft'
const swatches=new Map()
export const charms={cut:'破',circle:'聚',wind:'风'}
function design(w,type,title,artist){
 const name=type+title+(artist?'|pair':'')
 if(swatches.has(name))return swatches.get(name)
 const W=w.compact?288:512,H=W*2
 const map=canvasMap(W,H,(c)=>{
   c.scale(W/512,H/1024)
   if(artist){artist(c,title);return}
   const rand=rng(309+title.charCodeAt(0))
   const fill=c.createLinearGradient(0,0,421,1016)
   fill.addColorStop(0,'#cdac70');fill.addColorStop(.11,'#ffe6bb');fill.addColorStop(.46,'#f8e4b9')
   fill.addColorStop(.94,'#e2c48e');fill.addColorStop(1,'#b4945d')
   c.fillStyle=fill;c.fillRect(0,0,512,1024)
   for(let j=0;j<2400;j++){
     c.fillStyle=j%2?'#64371710':'#fffff222'
     c.fillRect(rand(0,510),rand(0,1021),rand(.23,1.83),rand(1,21))
   }
   const stroke=(points,color,w)=>{
     c.beginPath();c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.lineWidth=w
     for(let [x,y] of points)c.lineTo(x,y)
     c.stroke()
   }
   const dot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()}
   c.strokeStyle='#995529';c.lineWidth=3;c.strokeRect(17,21,478,982)
   c.strokeStyle='#d6a460';c.lineWidth=2;c.strokeRect(25,29,462,966)
   dot(121,365,61,'#c43c27ce')
   c.save();c.beginPath();c.rect(28,30,456,960);c.clip()
   for(let k=0;k<6;k++){
      c.beginPath()
      c.moveTo(26,995)
      for(let i=0;i<240;i++){
        const x=i*2+23,a=i/240
        const q=(.434+.52*cos(a*5.46+k*3.29))**2
        const y=582+k*78-q*201-sin(a*21+k)*34-sin(i*.891)*5+rand(-6,6)
        c.lineTo(x,y)
      }
      c.lineTo(492,995);c.closePath()
      c.fillStyle=['#5c7d7b4f','#56736e60','#47747972','#2f5d60ac','#1e4146a8','#172f32df'][k];c.fill()
   }
   for(let j=0;j<9;j++){
     const x=rand(52,462),y=rand(270,456)
     stroke([[x-15,y-4],[x,y],[x+17,y-9]],'#443128',2)
   }
   for(let i=0;i<12;i++){
     const x=rand(52,336),y=rand(673,946)
     stroke([[x,y],[x+43,y-2],[x+110,y+rand(-3,3)]],'#e1d8b79e',rand(1,4))
   }
   c.restore()
   c.fillStyle='#231b16';c.textAlign='center';c.textBaseline='middle'
   c.font='bold 76px KaiTi,STKaiti,"Noto Serif CJK SC",serif'
   for(let [i,s] of Array.from(title).entries())c.fillText(s,411,109+i*82)
   c.fillStyle='#ae281c';c.fillRect(326,246,43,46)
   c.font='29px KaiTi,serif';c.fillStyle='#ffcf9c';c.fillText('印',348,271)
   if(type){
     dot(246,686,158,'#fbe0aedd')
     c.beginPath();c.arc(246,686,158,0,tau);c.lineWidth=5;c.strokeStyle='#e8bf6d';c.stroke()
     let pts=type==='circle'?Array.from({length:57},(_,k)=>[246+113*cos(tau*k/56),686+113*sin(tau*k/56)]):type==='wind'?[[121,762],[246,589],[371,762]]:[[143,771],[351,601]]
     for(let i=0;i<6;i++)stroke(pts.map(([x,y])=>[x+rand(-4,4),y+rand(-4,4)]),i===0?'#ac4229':'#a1341c89',rand(11,19))
     dot(...pts[0],14,'#451d13')
   }
 })
 map.anisotropy=4
 const m=lit(WHITE,{map,emissive:0x635548,emissiveMap:map,shininess:7,side:T.DoubleSide})
 swatches.set(name,m);return m
}
// Silk hangs on two turned rods and curves where it meets the lower spool.
export function hanging(s,x,y,z,width,yaw,title,type='',artist=null){
 const {w,b,p}=s,h=width*2.151
 b.frame(x,y,z,yaw,()=>{
   b.box(0x305451,0,0,-.031,width*1.13,h,.039)
   for(let d of pair){
     b.rod(0x764227,[-width*.624,h*d*.493,.008],[width*.624,h*d*.493,.008],.049,.049,WOOD,9)
     b.rod(gilt,[d*width*.588,h*.493,.008],[d*width*.649,h*.493,.008],.052,.052,0,10)
     b.rod(0x259184,[d*width*.563,-h*.493,.008],[d*width*.682,-h*.493,.008],.07,.058,0,11)
     b.box(gilt,d*width*.533,0,.001,.026,h-.073,.016)
     b.rod(0xe9b971,[0,h*.5+.196,-.04],[d*.398*width,h*.492,0],.011,.011,0,5)
   }
 })
 const g=surface(8,24,(u,v)=>[(u-.5)*width,(v-.5)*h*.921,.02+.05*(1-v)**15+.008*sin(v*21+u*4)])
 const o=mesh(p,g,design(w,type,title,artist),x,y,z)
 o.rotation.y=yaw
 o.name=title
}
