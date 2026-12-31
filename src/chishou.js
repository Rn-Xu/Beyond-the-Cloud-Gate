// 螭首吐泉. A bronze spout cast in two pieces; its throat is left open.
// Local origin is the centre of the conduit, +Z out over the pool.
import {T,vec,PI,tau,abs,cos,sin,pow,lerp,exp,clamp,smooth,hypot,sqrt,max,min,tint,col,rng,WHITE,Batch,surface} from './base'
import {ramp,pa,shell,sweep,plume,X,Y,side} from './carving'
import {pair,weld,leafRelief} from './craft'
import {spring} from './valleystone'
import {patina} from './carvedshade'
import sky from '../assets/mingyu.skin'
export const jet={x:-.094,y:2.213,z:-4.371,mouth:1.071,tail:-2.68}
const deep=0x173031,feld=0x6d8371,jade=0x50776c,seal=0x24534c,green=0x476255,
   mint=0x8bb5a1,edge=0xaf8651,bronze=0x97633e,gilt=0xd9a85e,tin=0xceb982,
   shadow=0x142c2c,black=0x071818,clay=0xd08c48,bone=0xd5cfaa
const face=ramp([0x143031,0x355c52,0x588477,0x688d77])
const rootY=.177
function plaque(b,f){
 const outline=[[1.091,-.614,0x465047],[1.162,-.215,0x585a49],[1.146,.021,0x797968],
    [1.093,.127,0x85816c],[1.064,.143,0x787664],[1.021,.146,0x4b5547],
    [1.011,.19,seal],[.977,.197,green],[.948,.187,jade],[.933,.164,seal],
    [.902,.155,deep],[.876,.125,0x465349],[.862,.146,0x516354],[.057,.148,0x384539],[0,.148,deep]]
 const n=96
 const g=surface(n,outline.length-1,(u,v,i,j)=>{
    const [r,z,c]=outline[j],a=tau*(i%n)/n
    const wear=.005*cos(7*a+.612)+.004*sin(a*13+.49)+.004*sin(11*a)
    return [r*cos(a)*(1+wear),rootY+r*sin(a)*(1+wear),z,u,v,tint(c,1+.113*sin(a)+.073*cos(9.734*a))]
 })
 b.add(weld(g,n),WHITE)
 for(let [r,z,h,c] of [[1.045,.146,.015,edge],[.989,.193,.009,tin],[.927,.175,.008,bronze],[.846,.158,.012,jade],[.787,.157,.006,edge]])
    f.ring(c,0,rootY,z,r,h,0,0,0,88,6)
 for(let i=0;i<36;i++){
    const a=tau*(i+.5)/36,x=.935*cos(a),y=rootY+.935*sin(a)
    if(i%3===0){
       f.egg(bronze,x,y,.173,.036,.036,.023,0,10)
       f.egg(tin,x,y,.191,.018,.018,.009,0,8)
    }else{
       const map=(u,v,h)=>[(.923+v)*cos(a+u),rootY+(.923+v)*sin(a+u),.197+h]
       leafRelief(f,map,[-.064,.006],[.064,.017],.029,[green,bronze,tin],.015,6,.006)
    }
 }
}
function relief(b,f,d){
 // Layered cheek scrolls and whiskers. The ends roll back into the
 // casting so they cannot read as floating strands in silhouette.
 const flutes=[
    [[.349,.232,.661],[.497,.287,.602],[.674,.293,.406],[.822,.397,.333],[.835,.51,.285],[.754,.581,.322],[.697,.516,.374],[.73,.451,.373]],
    [[.387,.142,.721],[.562,.168,.614],[.748,.143,.431],[.897,.183,.343],[.922,.281,.27]],
    [[.462,.009,.622],[.581,-.056,.538],[.742,-.043,.432],[.883,-.113,.295],[.945,-.264,.203]],
    [[.396,-.141,.561],[.504,-.228,.466],[.635,-.264,.342],[.684,-.395,.258],[.633,-.475,.251],[.567,-.42,.263]]]
 for(let [j,path] of flutes.entries()){
    const p=side(path,d)
    sweep(b,p,[.082,.142,.105,.091,.021],[deep,feld,jade,seal],.843,11,27,X,-d*.164,1)
    const line=p.map(([x,y,z],i)=>[x,y-.009,z+.116*(1-smooth(i/(p.length-1),.476,1))])
    sweep(f,line,[.008,.031,.018,.005],[bronze,tin,jade],.761,8,23,Y,-d*.214)
 }
 const whiskers=[
    [[.241,.245,1.103],[.36,.328,1.088],[.489,.302,1.024],[.568,.187,.986],
     [.714,.078,.859],[.859,.142,.673],[.877,.273,.586],[.805,.371,.544],[.741,.342,.581],[.743,.29,.612]],
    [[.209,.213,1.117],[.378,.204,1.089],[.494,.14,.982],[.523,.017,.917],[.628,-.094,.798],[.795,-.149,.569],[.827,-.246,.389]]]
 for(let [j,P] of whiskers.entries()){
    const q=side(P,d)
    sweep(b,q,j?[.026,.033,.025,.017,.008]:[.042,.061,.043,.036,.033,.044,.024,.006],[bronze,edge,green,feld,edge],.861,11,37,Y,-.441*d,1)
    if(!j){
       const z=q.map(([x,y,z],i)=>[x,y+.012,z+.041-.017*i/q.length])
       sweep(f,z,[.002,.012,.008,.003],[edge,tin,jade],.847,7,31)
    }
 }
 const horn=side([[.352,.697,.352],[.451,.866,.411],[.584,1.01,.412],[.745,1.122,.361],[.854,1.204,.242],[.88,1.319,.185],[.834,1.389,.186]],d)
 sweep(b,horn,[.161,.141,.121,.1,.078,.041,.004],[seal,jade,feld,edge,tin],.928,14,31,X,d*.451,1)
 const spur=side([[.563,.985,.41],[.614,1.124,.466],[.632,1.246,.434],[.595,1.326,.419]],d)
 sweep(b,spur,[.091,.058,.028,.003],[jade,edge,tin],.963,10,13,X)
 // Small molded annulets encircle the roots of the two horns.
 const path=new T.CatmullRomCurve3(horn.map(p=>vec(...p)),false,'catmullrom',.49)
 for(let j=0;j<3;j++){
    const t=.294+j*.038,r=.134-j*.005
    const axis=path.getTangent(t),u=axis.clone().cross(vec(0,0,1)).normalize(),v=axis.clone().cross(u)
    const anchor=path.getPoint(t)
    const band=[]
    for(let k=0;k<=28;k++){
       const a=tau*k/28
       band.push(anchor.clone().addScaledVector(u,r*cos(a)).addScaledVector(v,r*.954*sin(a)).toArray())
    }
    sweep(f,band,[j===1?.011:.014,j===1?.011:.014],j===1?tin:edge,1,6,28,axis.toArray())
 }
 for(let i=0;i<4;i++){
    const v=i/3
    const curl=side([[.132+.16*v,-.294,.918-.134*v],[.178+.163*v,-.446,.819-.184*v],
       [.161+.254*v,-.518,.628-.124*v],[.09+.247*v,-.613+.095*v,.385],[.061+.328*v,-.622+.013*v,.201]],d)
    sweep(b,curl,[.061,.071,.093,.057,.009],[shadow,jade,feld,seal],.576,9,18,X,-.234*d,1)
 }
}
function glabella(b,f){
 sweep(b,[[0,.489,.859],[0,.641,.707],[0,.794,.605],[0,.877,.426],[0,1.02,.327],[0,1.133,.236]],
    [.046,.144,.153,.118,.081,.008],[deep,jade,green,feld],1.123,14,25,X,.067,1)
 for(let d of pair){
    sweep(f,side([[.114,.496,.826],[.114,.581,.787],[.173,.736,.694],[.211,.798,.585],[.304,.855,.448],[.282,.942,.314]],d),
       [.009,.034,.023,.021,.003],[bronze,edge,jade,green],.889,10,19,Y)
    sweep(f,side([[0,.58,.851],[.058,.668,.821],[.097,.79,.719],[.051,.87,.611],[0,.938,.536]],d),[.009,.023,.015,.012,.003],[edge,tin,bronze,gilt],.706,8,22)
 }
 f.egg(0x65af92,0,.739,.737,.073,.124,.076,0,24,-.785)
 f.egg(0xf1db86,-.021,.753,.809,.015,.023,.007,0,12,-.79)
 for(let j=0;j<3;j++){
    const y=.433-.048*j
    sweep(f,[[-.122,y,1.09],[-.04,y-.003,1.157],[0,y-.033,1.168],[.04,y-.003,1.157],[.122,y,1.09]],
       [.001,.008,.007,.008,.001],[jade,edge,jade],.92,7,13,Y)
 }
}
export function castSpout(b,f,shade=true){
 const i=b.n,k=f.n
 plaque(b,f);muzzle(b,f)
 for(let d of pair){eyes(b,f,d);relief(b,f,d)}
 glabella(b,f)
 b.code.fill(19,i,b.n)
 f.code.fill(20,k,f.n)
 if(shade)patina(sky,[[b,i],[f,k]],1.037)
}
export function chiShou(s){
 const {b}=s,f=b.detail
 const x=spring.x+jet.x,y=jet.y,z=spring.z+jet.z
 b.frame(x,y,z,0,()=>f.frame(x,y,z,0,()=>castSpout(b,f)))
 s.spring.head=vec(x,y,z)
}
const bump=(x,y,a,c,p,q)=>exp(-((x-a)**2/(p*p)+(y-c)**2/(q*q)))
const upper=[
 [-.223,.41,.763,-.229,.891],[.124,.632,.804,-.193,.884],[.294,.672,.829,-.168,.923],
 [.456,.631,.838,-.099,.914],[.579,.562,.741,-.047,.917],[.656,.451,.633,.052,.873],
 [.732,.363,.512,.111,.843],[.798,.387,.428,.127,.729],[.907,.441,.454,.127,.779],
 [1.006,.438,.506,.133,.874],[1.096,.358,.495,.153,.912],[1.147,.217,.425,.189,.952],[1.167,.001,.314,.312,1]]
const snout=[
 [.364,.351,-.026,-.487],[.529,.419,-.092,-.501],[.684,.398,-.134,-.434],
 [.876,.39,-.133,-.342],[.981,.372,-.127,-.292],[1.033,.29,-.133,-.236],[1.066,.175,-.151,-.21],[1.072,.001,-.162,-.168]]
function muzzle(b,f){
 shell(b,upper,(q,v,p,[x,y,z])=>{
    const d=abs(x)
    const cut=bump(d,y,.177,.391,.062,.049)*smooth(z,1.011,1.097)
    const pit=bump(d,y,.341,.421,.16,.133)*(1-smooth(z,.681,.816))
    const stain=1-.826*cut-.492*pit
    const hue=face(.435+.38*q+.13*v,stain*(.862+.314*v))
    return hue
 },78,59,(x,y,z,p,q,v)=>{
    const d=abs(x)
    const pit=.053*bump(d,y,.338,.423,.129,.132)*smooth(z,.362,.556)*(1-smooth(z,.714,.82))
    const nostril=.071*bump(d,y,.173,.38,.061,.048)*smooth(z,1.01,1.107)
    const jowl=.037*bump(d,y,.512,.167,.123,.114)
    const ridges=.012*cos(62*d+.18*sin(y*18.27))*bump(d,y,0,.589,.219,.123)
    return [x*(1+jowl),y+ridges,z-nostril-pit+.36*jowl]
 })
 shell(b,snout,(q,v)=>face(.219+.168*q+.245*v),48,27,(x,y,z)=>[x,y-.012*sin(x*29)*sin(x*29),z])
 // The back of the mouth recedes into the cast shadow.
 b.egg(black,0,-.02,.536,.372,.196,.176,0,18)
 const mirror=p=>[...side(p,-1),...p.slice(0,-1).reverse()]
 const roll=q=>[...q,...q.slice(0,-1).reverse()]
 const upperLip=mirror([[.596,.084,.344],[.551,.035,.485],[.439,.072,.717],[.432,.109,.897],[.396,.131,1.036],[.251,.151,1.117],[.075,.179,1.138],[0,.181,1.138]])
 sweep(b,upperLip,roll([.064,.081,.065,.052,.047,.041,.035,.035]),roll([shadow,seal,jade,feld,edge]),1.084,12,52,Y,.053)
 sweep(f,upperLip.map(([x,y,z])=>[x,y+.008,z+.036]),roll([.005,.009,.012,.011,.007]),roll([jade,edge,tin]),.816,6,48)
 sweep(b,mirror([[.49,-.054,.51],[.398,-.123,.661],[.386,-.127,.892],[.341,-.114,.992],[.209,-.132,1.048],[0,-.139,1.051]]),
       roll([.062,.05,.039,.035,.032,.027]),roll([deep,seal,jade,feld]),1.057,10,46)
 for(let d of pair){
    for(let j=0;j<3;j++){
       const x=.316-.008*j,z=.984-j*.111
       sweep(f,side([[x,.178,z],[x-.007,.133,z+.008],[x-.009,.049,z+.011],[x-.014,.007-j*.004,z-.015]],d),
         [.047,.043,.026,.002],[bronze,bone,tin],.978,9,11,X,-.15)
       if(j<2)sweep(f,side([[x-.029,-.166,z-.056],[x-.026,-.111,z-.052],[x-.044,-.047,z-.069]],d),
          [.041,.024,.002],[edge,bone],.887,8,8,X)
    }
    const h=side([[.093,.377,1.131],[.147,.431,1.13],[.209,.418,1.106],[.241,.373,1.099],[.212,.341,1.111],[.138,.35,1.133],[.093,.377,1.131]],d)
    sweep(f,h,[.008,.022,.032,.019,.007,.009,.008],[seal,mint,jade,deep],.833,9,24,Y)
    f.egg(black,d*.17,.386,1.116,.065,.027,.012,0,18,.172,d*.17,.396*d)
    sweep(f,side([[.081,.355,1.136],[.056,.286,1.155],[.112,.246,1.144],[.153,.259,1.152],[.133,.283,1.155]],d),
       [.009,.016,.011,.012,.002],[green,mint,bronze],.71,7,16,Y)
 }
}
function eyes(b,f,d){
 const cx=.358*d,y=.443,z=.664
 // Deep sockets and raised eyelids follow the curvature of the eyes.
 b.egg(0x0b2727,cx,y,z,.169,.156,.146,0,28)
 f.egg(tin,cx,y,z+.099,.119,.109,.064,0,24,0,d*.287,.135*d)
 f.egg(0x36594f,cx+.014*d,y+.004,z+.14,.086,.083,.035,0,28,-.07,d*.283)
 f.egg(0x142629,cx+.021*d,y+.003,z+.155,.059,.068,.031,0,22,-.12,d*.312)
 for(let j=0;j<18;j++){
    const a=tau*j/18,i=cos(a),h=sin(a)
    const ray=r=>[cx+d*(.013+i*r),y+h*r,z+.176-i*.019+(r<.067?.009:-.016)]
    f.rod(j%2?edge:jade,ray(.059),ray(.091),.0031,.0016,0,5)
 }
 f.egg(0xffe08e,cx+.023*d,y+.003,z+.178,.016,.052,.011,0,15,-.145,d*.164)
 f.egg(0xf0edc9,cx-.009,y+.033,z+.182,.013,.012,.006,0,10)
 for(let h of pair){
    const path=[]
    for(let i=0;i<=12;i++){
       const t=PI*i/12,c=-cos(t),s=sin(t)
       path.push([cx+d*.163*c,y+.042*c+h*.102*s,z+.05+.067*s-.069*c])
    }
    sweep(b,path,[.021,.048,h===1?.042:.037,.046,.012],h===1?[deep,jade,seal,deep]:[deep,feld,jade,seal],1.13,10,24,Y)
    if(h===1)sweep(f,path.map(([x,y,z])=>[x,y+.027,z+.024]),[.003,.012,.008,.011,.002],[gilt,mint,edge],.857,7,19,Y)
 }
 // Flame-shaped eyebrows are three separate undercut facets.
 for(let i=0;i<3;i++){
    const path=side([[.149,.459+i*.069,.737-i*.056],[.192,.596+i*.055,.748-i*.055],[.348,.67+i*.056,.702-i*.054],
      [.51,.679+i*.072,.603-i*.032],[.67,.753+i*.081,.512-i*.038],[.665,.887+i*.082,.364-i*.029]],d)
    const k=1-i*.222
    sweep(i?f:b,path,[.04,.068*k,.093*k,.07*k,.043*k,.003],[seal,feld,green,mint],1.18,10,21,Y,-d*.461,1)
    if(i===0)sweep(f,path.map(([x,y,z])=>[x,y+.021,z+.064]),[.007,.017,.013,.012,.002],[edge,gilt,bronze],.754,6,19)
 }
}
