import {T,PI,tau,half,sin,cos,abs,canvasMap,lit,mesh,group,WHITE,PAVE,WOOD,STONE} from './base'
import {wire,gilt,bronze,teal,malachite,pair,turn,fine,flourish,lotusBoss,jewel} from './craft'

// Gold leaf on a recessed lacquer panel, including raised borders and a
// vermilion studio seal. The face uses the reader's local calligraphic font.
const leaves=new Map()
function face(text,vertical){
 const key=text+(vertical?'|':'-')
 if(leaves.has(key))return leaves.get(key)
 const W=vertical?412:1184,H=vertical?1104:358
 const mat=canvasMap(W,H,(c,w,h)=>{
   const bg=c.createLinearGradient(0,0,w*.41,h)
   bg.addColorStop(0,'#0a242b');bg.addColorStop(.5,'#145258');bg.addColorStop(1,'#0e262c')
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   for(let k=0;k<70;k++){
     c.beginPath()
     for(let j=0;j<=50;j++){
        const u=j/50,v=k/70+.009*Math.sin(3*u+k*.1)+.018*Math.sin(10*u+k*.19)
        c.lineTo(w*(vertical?v:u),h*(vertical?u:v))
     }
     c.strokeStyle='rgba(165,201,152,0.068)';c.lineWidth=k%4===0?2:.8;c.stroke()
   }
   const size=Math.min((vertical?w:h)*.865,(vertical?h:w)*.865/text.length)
   c.font=size+'px STXingkai, 华文行楷, KaiTi, STKaiti, "Kaiti SC","Noto Serif CJK SC",serif'
   c.textBaseline='middle';c.textAlign='center'
   for(const [i,s] of [...text].entries()){
     const k=.46+(i+.5-text.length*.5)*size*1.048/(vertical?h:w)
     const x=w*(vertical?.512:k),y=h*(vertical?k:.512)
     const gold=c.createLinearGradient(x-size*.5,y-size*.45,x+size*.33,y+size*.53)
     for(const [v,color] of [[0,'#b56826'],[.31,'#ffda7a'],[.44,'#fff2bd'],[.69,'#dd9538'],[1,'#ffdd90']])gold.addColorStop(v,color)
     c.fillStyle='#351a0d';c.fillText(s,x+3,y+3)
     c.fillStyle=gold;c.fillText(s,x,y)
   }
   c.save();c.translate(w*(vertical?.27:.933),h*(vertical?.931:.723))
   c.rotate(-.066);c.fillStyle='#af341f';c.fillRect(-26,-26,52,52)
   c.strokeStyle='#ffce92';c.lineWidth=3;c.strokeRect(-22,-22,44,44)
   c.font='35px KaiTi,serif';c.fillStyle='#ffcf8c';c.fillText('云',0,1)
   c.restore()
 })
 mat.anisotropy=4
 const m=lit(WHITE,{map:mat,shininess:46,specular:0x333026,emissive:0xffc567,emissiveMap:mat,emissiveIntensity:.42})
 leaves.set(key,m);return m
}
export function plaque(s,x,y,z,text,W,H,yaw=0,vertical=false,framed=false){
 const {b,p}=s,h=Math.min(W,H),m=face(text,vertical)
 b.frame(x,y,z,yaw,b=>{
   // A lacquered recess, not four overlapping slabs a few millimetres
   // behind the lettering. Each moulding sits on the timber back and has
   // a different reveal. The inner lip covers 0.003 h of the inset panel.
   b.box(0x612817,0,0,-.09*h,W+.12*h,H+.12*h,.248*h,WOOD)
   function rebate(color,outW,outH,inW,inH,front){
     const dx=(outW-inW)*.5,dy=(outH-inH)*.5
     const depth=(front-.022)*h,center=.022*h+depth*.5
     for(const side of pair){
       b.box(color,0,side*(outH-dy)*.5,center,outW,dy,depth)
       b.box(color,side*(outW-dx)*.5,0,center,dx,inH,depth)
     }
   }
   rebate(gilt,W+.069*h,H+.067*h,W,H,.1115)
   rebate(malachite,W,H,W-.086*h,H-.086*h,.1475)
   rebate(bronze,W-.086*h,H-.086*h,W-.16*h,H-.16*h,.170)
   for(const d of pair){
     b.box(wire,0,d*(.5*H-.082*h),.173*h,W-.131*h,.014*h,.018*h)
     b.box(wire,d*(.5*W-.082*h),0,.173*h,.014*h,H-.13*h,.018*h)
     for(const q of pair){
       b.box(gilt,d*(W*.5-.069*h),q*(H*.5-.069*h),.169*h,.139*h,.139*h,.018*h,0,0,0,PI*.25)
       b.egg(0x184850,d*(W*.5-.07*h),q*(H*.5-.07*h),.181*h,.031*h,.031*h,.016*h,0,8)
     }
     if(!vertical&&!framed)fine(b,f=>{
       for(const q of pair)flourish(f,(u,v,z)=>[d*(W*.5+h*.792*u),q*v*h*.869,.083*h+z],h*.036,gilt)
       lotusBoss(f,d*(W*.5+.155*h),0,.115*h,.127*h)
     })
   }
 })
 const dist=.168*h,sign=mesh(p,new T.PlaneGeometry(W-.154*h,H-.154*h),m,x+sin(yaw)*dist,y,z+cos(yaw)*dist)
 sign.rotation.y=yaw;sign.name=text
}
export function marker(s,x,y,z,text,a){
 const {b,solid}=s
 turn(b,x,y,z,[[-.064,.586,0x646b61],[.092,.585,0xcdc3ab],[.149,.474,0xffedc5],[.172,.441,bronze],
   [.268,.388,malachite],[.352,.432,gilt],[.383,.422,wire]],8)
 b.frame(x,y,z,a,b=>{
    b.box(0x9cc0b6,0,1.186,0,.681,1.628,.327,STONE,0,0,0,.36,.76)
    b.box(malachite,0,1.995,0,.78,.159,.421)
    b.box(gilt,0,2.083,0,.771,.028,.421)
    b.box(0x2b5958,0,2.139,0,.631,.114,.356)
    b.box(gilt,0,2.203,0,.591,.032,.372)
    for(const d of pair){
      b.box(0xd6c5a6,d*.303,1.153,0,.084,1.521,.366,PAVE)
      fine(b,f=>flourish(f,(u,v,h)=>[u*.337*d,2.219+v*.421,h],.026,gilt))
    }
    b.egg(teal,0,2.306,0,.101,.143,.104,0,12)
    b.ring(wire,0,2.307,0,.146,.015,0,0,0,22,5)
 })
 plaque(s,x+sin(a)*.184,y+1.151,z+cos(a)*.184,text,.512,1.431,a,true)
 solid(x,y,z,.433,2.477,.437,true)
}
