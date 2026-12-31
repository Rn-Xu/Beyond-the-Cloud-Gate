import {T,PI,half,tau,cos,sin,abs,mod,clamp,lerp,vec,group,mesh,flat,lit,glow,col,canvasMap,rng,WHITE,Batch} from './base'
import {drummer} from './drummer'
import {shadowPlay} from './shadowplay'

// Warm silk lit from behind. Paper grain and dyed mountains belong to the
// screen; the moving silhouettes in front of it have articulated joints.
function silk(){
 const W=1664,H=576
 return canvasMap(W,H,(c,w,h)=>{
    const random=rng(37719)
    let bg=c.createRadialGradient(w*.51,h*.58,38,w*.53,h*.5,w*.581)
    for(let [u,k] of [[0,'#fffbd6'],[.43,'#ffdfa1'],[.78,'#fbb578'],[1,'#974126']])bg.addColorStop(u,k)
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.fillStyle='#ec652f';c.beginPath();c.arc(w*.783,h*.319,91,0,tau);c.fill()
    for(let k=0;k<4;k++){
       c.beginPath();c.moveTo(-5,h)
       for(let i=-1;i<=w+8;i+=8){
          const x=i/w
          const y=368+k*47-158*Math.pow(Math.abs(2*x-1),1.69)+29*sin(x*9+k*2)+17*cos(26*x+k)+16*sin(61*x+k*3.19)+random(-5,5)
          c.lineTo(i,y)
       }
       c.lineTo(w+10,h);c.fillStyle=['#c66b3041','#b863354a','#99573956','#813e2d78'][k];c.fill()
    }
    c.lineCap='round'
    for(let i=0;i<29;i++){
       c.strokeStyle=i%2?'#ffeeae66':'#ffd28e89';c.lineWidth=random(2.8,6)
       const x=random(-176,w),y=random(67,h-65)
       c.beginPath();c.moveTo(x,y);c.lineTo(x+random(77,299),y);c.stroke()
    }
    for(let k=0;k<10;k++){
       const x=361+k*54,y=161+39*sin(k*.82)
       c.lineWidth=2.8;c.strokeStyle='#6725139d';c.beginPath();c.moveTo(x-14,y-6);c.quadraticCurveTo(x-6,y-6,x,y+3);c.quadraticCurveTo(x+5,y-5,x+12,y-4);c.stroke()
    }
    for(let i=0;i<11071;i++){
       c.fillStyle=i%2?'#fff5da44':'#b6541634';c.fillRect(random(0,w),random(0,h),random(1,3),random(.6,1.9))
    }
    for(let y=0;y<h;y+=4){c.fillStyle='#74311a11';c.fillRect(0,y,w,1)}
    for(let x=0;x<w;x+=4){c.fillStyle='#ce7e2028';c.fillRect(x,0,1,h)}
 })
}
export function puppetStage(w,root){
 const art=group(root,0,.315,-1.108)
 art.name='灯影游龙 · 影窗'
 const paper=mesh(art,new T.PlaneGeometry(1.404,.448),flat(WHITE,{map:silk(),side:T.DoubleSide}))
 paper.name='后光纱'
 const drum=drummer(w,root)
 const show=shadowPlay(w,art)
 const location=root.getWorldPosition(vec())
 root.updateWorldMatrix(true,true)
 for(const [o,bounds] of [
    [art,new T.Box3(vec(-.71,-.235,-.01),vec(.71,.235,.092))],
    [drum.root,new T.Box3(vec(-172,-5,-137),vec(198,385,333))]
 ]){
    ;(w.performers??=[]).push({o,bounds:bounds.applyMatrix4(o.matrixWorld).expandByScalar(.023)})
 }
 w.actors.push(({t,pos})=>{
   root.visible=pos.distanceToSquared(location)<(w.compact?13:19)**2
   if(!root.visible)return
   drum.play(t,pos)
   show.perform(drum.time(t),w.realm.puppet||null)
 })
 return {root,art,paper,show,drum}
}
