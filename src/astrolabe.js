import {T,PI,tau,half,sin,cos,abs,lerp,tint,col,canvasMap,surface,mesh,lit,WHITE,STONE,PAVE} from './base'
import {gilt,wire,teal,bronze,malachite,cream,turn,weld,pair,leafRelief,lotusBoss,fine,jewel,flourish} from './craft'

const mansions='角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸'
const branches='子丑寅卯辰巳午未申酉戌亥'
const mint=0x9adfd7

// Two circular enamel insets on the stone disc, read from the rim.
// The 28 lunar mansions are grouped into four colours, seven to a palace.
export function starChart(s){
 const {p,b,w}=s,dim=w.compact?1024:2048
 const map=canvasMap(dim,dim,(c,W,H)=>{
   c.translate(W/2,H/2);c.scale(W/8.2,H/8.2)
   const ink=['#0f595a','#18374c','#5e4937','#67262c']
   c.textAlign='center';c.textBaseline='middle'
   for(const [letters,r0,r1,pixels] of [[mansions,3.043,3.523,.284],[branches,2.258,2.661,.241]]){
     const n=letters.length
     c.font=pixels+'px KaiTi, STKaiti, "Noto Serif CJK SC",serif'
     for(let i=0;i<n;i++){
       c.save();c.rotate(i*tau/n)
       const a=half-PI/n,b=half+PI/n
       c.beginPath();c.arc(0,0,r0,a,b);c.arc(0,0,r1,b,a,true);c.closePath()
       c.fillStyle=ink[Math.floor(i*4/n)];c.fill()
       c.lineWidth=.012;c.strokeStyle='#ce944e';c.stroke()
       const m=(r0+r1)*.5
       c.fillStyle='#f3cf86';c.fillText(letters[i],0,m)
       for(let d of pair){
         c.beginPath();c.arc(d*.206,m,.015,0,tau);c.fill()
       }
       c.restore()
     }
   }
 })
 map.anisotropy=4
 const mat=lit(WHITE,{map,shininess:17,specular:0x312218,alphaTest:.47,emissiveMap:map,emissive:0xffdc9d,emissiveIntensity:.214})
 const face=mesh(p,new T.PlaneGeometry(8.2,8.2),mat,0,.268,-.73)
 face.rotation.x=-half;face.name='二十八宿与十二时辰'
 for(const r of [2.258,2.661,3.043,3.523])b.ring(gilt,0,.274,-.73,r,.012,half,0,0,112,4)
 for(let j=0;j<28;j++){
   const a=(j+.5)*tau/28
   b.box(0xffcc7d,3.283*sin(a),.281,-.73+3.283*cos(a),.015,.019,.471,0,0,a)
 }
 // A solar register in the centre, with eight trigrams facing outwards.
 const trigrams=[0,4,2,6,7,3,5,1]
 for(let j=0;j<8;j++){
    b.frame(0,0,-.73,j*PI/4,b=>{
       b.box(malachite,0,.275,1.866,.91,.022,.513)
       for(let d of pair){
          b.box(gilt,d*.46,.292,1.866,.023,.021,.521)
          b.box(wire,0,.292,1.866+d*.259,.926,.021,.021)
       }
       for(let i=0;i<3;i++){
         const whole=trigrams[j]&(1<<i),z=1.744+.121*i
         if(whole)b.box(wire,0,.297,z,.704,.021,.068)
         else for(let d of pair)b.box(wire,.218*d,.297,z,.268,.021,.068)
       }
    })
 }
}
export function skyPillar(s,i,x,z,h){
 const {b,l}=s
 const n=32
 b.add(weld(surface(n,12,(u,v)=>{
   const a=tau*u,k=.391-.061*v+.039*sin(v*PI)+.016*cos(a*8)
   return [x+k*sin(a),.563+v*(h-1.154),z+k*cos(a),u,v*3,tint(0x9da8b2,.831+.091*cos(a*8)+.191*sin(v*PI))]
 }),n),WHITE,STONE)
 turn(b,x,0,z,[[.015,.737,0x57555a],[.076,.758,0xbba88c],[.16,.752,0xeee2bb],[.186,.681,bronze],
  [.247,.61,gilt],[.306,.654,wire],[.344,.642,bronze],[.511,.525,malachite],[.518,.514,teal],[.58,.511,gilt],
  [.638,.494,wire],[.691,.481,bronze],[.719,.437,malachite],[.751,.389,mint]],16)
 turn(b,x,h,z,[[-.711,.35,bronze],[-.672,.401,gilt],[-.629,.417,cream],[-.578,.401,teal],[-.378,.481,malachite],
    [-.347,.491,gilt],[-.313,.523,wire],[-.256,.529,bronze],[-.22,.588,teal],[-.196,.63,malachite],[-.077,.641,teal],
    [-.023,.668,gilt],[.017,.682,wire],[.042,.644,bronze],[.119,.54,malachite],[.166,.449,gilt],[.201,.414,wire],[.208,.058,teal]],20)
 for(let j=0;j<8;j++){
    b.frame(x,0,z,tau*j/8,b=>{
      b.box(gilt,0,h-.482,.448,.132,.132,.039,0,0,0,PI*.25)
      b.box(mint,0,h-.482,.471,.087,.087,.024,0,0,0,PI*.25)
      b.rod(wire,[0,h+.183,.317],[0,h+.573,.123],.046,.016,0,6)
      fine(b,f=>{
        leafRelief(f,(u,v,q)=>{
           const k=.638-.126*v+q
           return [k*sin(u),.341+v*.176,k*cos(u)]
        },[0,0],[0,1],.313,[teal,malachite,wire],0,6,.036)
        if(j%2===0){
          f.tube(0xe0b168,[[0,.751,.403],[0,1.162,.41],[0,h*.518,.416],[0,h-.98,.371],[0,h-.707,.35]],.012,11,4,.007)
          for(let level=0;level<3;level++){
             const y=.986+(h-1.966)*level/2
             f.box(gilt,0,y,level===2?.37:.409,.081,.081,.019,0,0,0,.785)
          }
        }
      })
    })
 }
 turn(b,x,h,z,[[.197,.051,bronze],[.216,.211,teal],[.291,.203,gilt],[.326,.127,wire],[.352,.159,teal],[.405,.159,bronze]],8)
 turn(l,x,h,z,[[.39,.017,teal],[.404,.141,mint],[.536,.161,i%2?0xa1fcff:0xfee7a2],[.607,.116,0xffffff],[.883,.001,mint]],8)
 s.solid(x,0,z,.681,h+.899,.681,true)
}
export function solarBeam(s,a,from,to){
 const {b,l}=s
 const at=(t,drop,u=0)=>[lerp(from[0],to[0],t)+u*sin(a),lerp(from[1],to[1],t)-drop,lerp(from[2],to[2],t)+u*cos(a)]
 b.rod(0x978563,at(.071,.11),at(.929,.11),.241,.241,PAVE,8)
 for(const [drop,z,r,c] of [[-.117,0,.043,gilt],[.325,0,.036,gilt],[.136,-.211,.03,teal],[.136,.211,.03,teal]]){
    b.rod(c,at(.074,drop,z),at(.926,drop,z),r,r,0,6)
 }
 for(let d of pair){
    const t=d===-1?.132:.868
    b.rod(bronze,at(t-.014,.106),at(t+.014,.106),.253,.253,0,10)
    b.rod(gilt,at(t-.005,.106),at(t+.005,.106),.264,.264,0,10)
    const P=q=>at(.5+d*(.382*q),.589-.238*q*q)
    b.tube(gilt,[P(0),P(.38),P(.768),P(1)],.052,10,6,.022)
    fine(b,f=>{
      for(let face of pair)flourish(f,(x,v,h)=>at(.5+d*(.076+.219*x),.15-.275*v,(.257+h)*face),.015)
    })
 }
 const [X,Y,Z]=at(.5,.805)
 b.rod(bronze,at(.5,.214),at(.5,.637),.038,.064,0,8)
 b.ring(gilt,X,Y,Z,.181,.023,0,a,0,26,6)
 b.ring(wire,X,Y,Z,.139,.009,0,a,0,26,4)
 l.egg(0x90edff,X,Y,Z,.058,.113,.063,0,8)
 b.egg(0xb58239,X,Y-.195,Z,.039,.052,.039,0,7)
}
