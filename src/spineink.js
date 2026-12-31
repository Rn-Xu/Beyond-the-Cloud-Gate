// The same sixteen titles appear on the slip and the book's long edge.
import {canvasMap,rng} from './base'
export const captions=['浮生手记','月见本草','云水丹方','南山图志','清商琴谱','四时灯录','金鲤传','木作小记',
  '蜃海游记','无锋剑诀','听风集','烟霞谱','访鹿帖','窑火十三','天门星图','归鹤记']
let print
export function bookSlips(){
 if(print)return print
 print=canvasMap(1024,1024,c=>{
    const r=rng(93204)
    c.fillStyle='#d8b078';c.fillRect(0,0,1024,1024)
    for(let [index,title] of captions.entries()){
       c.save();c.translate(index%8*128,index<8?0:512)
       const bg=c.createLinearGradient(19,0,84,467)
       bg.addColorStop(0,'#d6ae79');bg.addColorStop(.24,'#f7e4b8')
       bg.addColorStop(.86,'#e7d09e');bg.addColorStop(1,'#c8985f')
       c.fillStyle=bg;c.fillRect(0,0,128,512)
       for(let j=0;j<780;j++){
          c.fillStyle=j%2?'#71452022':'#efd4a54b'
          c.fillRect(r(4,117),r(6,488),r(.38,1.61),r(.71,9.39))
       }
       c.strokeStyle=index%4===3?'#2d6250':'#8a3724';c.lineWidth=2.8;c.strokeRect(13,13,102,486)
       c.lineWidth=1;c.strokeRect(18,17,92,476)
       c.fillStyle='#29241f';c.textAlign='center';c.textBaseline='middle'
       c.font='bold 70px STKaiti,KaiTi,STXingkai,"Kaiti SC","Noto Serif CJK SC",serif'
       for(let i=0;i<title.length;i++){
          c.save();c.translate(64+r(-2,2),(title.length===3?107:84)+i*(title.length===3?112:85))
          c.rotate(r(-.053,.043));c.fillText(title[i],0,0);c.restore()
       }
       c.save();c.translate(64,425);c.rotate(-.073)
       c.fillStyle='#b53824';c.fillRect(-22,-22,44,44)
       c.strokeStyle='#f0c48a';c.lineWidth=1.7;c.strokeRect(-19,-19,38,38)
       c.font='29px KaiTi,serif';c.fillStyle='#f1c288';c.fillText('印',0,2)
       c.restore();c.restore()
    }
 })
 print.anisotropy=4
 return print
}
export const bookColour=`
 if(code>79.5&&code<82.5){
   vec3 grain=texture2D(vaporLace,st*vec2(.819,1.018)).rgb;
   if(code<80.5)diffuseColor.rgb*=texture2D(bookMarks,st).rgb;
   else if(code<81.5){
      vec2 threads=st*vec2(234.7,163.1);
      vec2 warp=sin(threads)*(1.-smoothstep(vec2(.85),vec2(3.09),fwidth(threads)));
      float face=.073*(warp.x+warp.y)+.162*(grain.r-.45);
      diffuseColor.rgb*=.95+face;
   }else{
      float shift=st.y*68.82+grain.b*.481+st.x*.148;
      float lines=cos(shift)*(1.-smoothstep(.84,3.17,fwidth(shift)));
      diffuseColor.rgb*=.87+.115*lines+.18*(grain.g-.462);
   }
 }`
