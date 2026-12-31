// A three-legged bronze incense burner with a pierced cover. The space
// between each pair of folded leaves is open all the way to the ash bowl.
import {PI,tau,half,sin,cos,abs,sqrt,pow,lerp,clamp,min,max,rng,col,tint,vec,surface,WHITE} from './base'
import {weld,pair} from './craft'
import {COPPER,CELADON,FIBRE,leaf,ink,kiln,umber,deep,shade,gilt,sun,rust,ice,spun,bentTube,lotusSlip,firedRing} from './springclay'
const bronze=0x785531,edge=0xc28d53,shadow=0x2b201d,patina=0x285555,ash=0x573a31,fire=0xc95623
const wall=[[.033,0,shadow],[.033,.063,shadow],[.035,.068,bronze],[.04,.072,bronze],[.044,.074,shadow],
   [.047,.081,edge],[.05,.081,gilt],[.054,.087,bronze],[.06,.094,patina],[.069,.1,patina],
   [.084,.105,ink],[.093,.106,ink],[.1,.106,patina],[.11,.1042,patina],[.119,.1,patina],
   [.125,.098,shadow],[.129,.094,bronze],[.133,.095,edge],[.136,.1,gilt],[.139,.101,bronze],
   [.143,.098,bronze],[.144,.09,shadow],[.138,.087,shadow],[.119,.081,shadow],[.109,.069,ash],
   [.111,.052,ash],[.109,.044,fire],[.116,.031,ash],[.113,0,edge]]
function incenseFoot(b,k){
 const p=[[.046,.042,.021,.031,shadow],[.068,.053,.016,.024,bronze],[.082,.056,.014,.018,gilt],
 [.084,.05,.012,.016,edge],[.081,.042,.011,.012,bronze],[.074,.031,.008,.009,bronze],
 [.072,.023,.007,.009,bronze],[.074,.015,.007,.009,gilt],[.079,.011,.007,.009,bronze]]
 bentTube(b,p,b.compact?8:14,COPPER)
 b.frame(.082,0,0,0,()=>spun(b,[[.002,0,shadow],[0,.011,shadow],[.002,.013,rust],[.004,.013,gilt],
    [.006,.012,bronze],[.009,.011,bronze],[.012,.009,edge],[.012,0,bronze]],b.compact?10:14,null,COPPER))
}
function petal(b,i){
 const a=tau*i/12,h=.0011*sin(1.63*i),n=b.compact?8:12,N=b.compact?7:11
 const position=(s,t)=>{
    const q=.2618*(.481+.277*sin(PI*t)+.184*cos(t*tau)*cos(t*tau))*s
    const r=.097-.066*t+.0064*sin(PI*t)
    const y=.146+.064*t-.0057*cos(PI*t)+h
    return [q,r,y]
 }
 const g=surface(n,N,(u,v)=>{
    const f=sin(tau*u),z=cos(tau*u)
    const [q,r,y]=position(f,v)
    const angle=q+a+.171*v
    const D=r+z*.0025*(1+.41*sin(PI*v))
    const c=col(i%2?0x644528:0x835a34)
       .lerp(col(gilt),clamp(.243*abs(z)+.638*abs(f)))
       .multiplyScalar(.641+.371*z)
    return [D*sin(angle),y+.002*z,D*cos(angle),u,v*.13,c]
 })
 b.add(weld(g,n),WHITE,COPPER)
 if(i%2===0){
    const B=[]
    for(let j=0;j<=8;j++){
       const t=(j+.25)/8.52,[q,r,y]=position(0,t)
       const d=r+.0036
       B.push([d*sin(a+.171*t),y+.0021,d*cos(a+.171*t)])
    }
    b.tube(edge,B,.00172,9,5,.00097,COPPER)
 }
}
// A curling, open handle with a freely hanging ring on either side.
function ears(b){
 b.tube(bronze,[[.089,.119,0],[.118,.14,0],[.135,.173,0],[.118,.174,0],[.107,.157,0],[.097,.142,0]],.0086,16,8,.0048,COPPER)
 b.tube(edge,[[.122,.146,0],[.114,.139,.004],[.117,.127,.002],[.127,.127,0],[.129,.137,-.005],[.122,.143,0]],.0036,12,6,.0036,COPPER)
 b.ring(0xbd8750,.126,.1041,0,.0247,.00298,0,half,0,21,6)
 b.egg(0xad7644,.129,.167,0,.0107,.008,.01,COPPER,9)
 b.egg(patina,.131,.169,0,.0077,.006,.0107,CELADON,9)
}
export const boshanAt={x:.748,y:0,z:-.169}
export function boshan(b){
 const {x,y,z}=boshanAt,n=b.compact?36:60
 b.frame(x,y,z,.128,()=>{
   spun(b,wall,n,null,COPPER)
   for(let i=0;i<3;i++)b.frame(0,0,0,PI/6+tau*i/3,()=>incenseFoot(b,i))
   for(let d of pair)b.frame(0,0,0,d<0?PI:0,()=>ears(b))
   for(let [y,r,t,c] of [[.064,.097,.0019,edge],[.068,.1,.0012,gilt],[.114,.1031,.0015,gilt],[.119,.1,.002,bronze],
       [.145,.098,.0038,gilt],[.15,.095,.0021,bronze],[.171,.08,.0015,gilt],[.201,.049,.0017,edge],[.211,.0387,.0022,edge]])firedRing(b,y,r,t,c,n)
   for(let i=0;i<12;i++){
      petal(b,i)
      const a=tau*i/12
      b.frame(0,0,0,a,()=>{
         const map=(w,v,h)=>{
            const f=w*.271,r=.1069-.00497*abs(2*v-1)**1.64+h*.0028
            return [sin(f)*r,.07+.0421*v,cos(f)*r]
         }
         lotusSlip(b,map,7,[0x8f5933,0xd09d5b,0xfcd994],.535,COPPER)
         b.egg(i%3===0?0x51a697:ink,.001,.091,.1091,.0057,.0081,.0027,CELADON,7,0,0,.113)
      })
   }
   spun(b,[[.211,.0323,shadow],[.212,.0376,bronze],[.215,.0379,gilt],[.218,.034,bronze],[.221,.025,patina],
     [.227,.014,shade],[.232,.015,bronze],[.234,.016,edge],[.239,.016,bronze],[.25,.012,patina],
     [.254,.008,gilt],[.254,.005,shadow],[.239,.004,shadow],[.22,.004,shadow],[.212,.03,shadow]],b.compact?18:30,null,COPPER)
 })
}
