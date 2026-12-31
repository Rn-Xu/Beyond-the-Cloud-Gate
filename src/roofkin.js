// The small processional figures repeat characters from the world.
// Size and draft are adjusted at installation to match each slope.
import {T,PI,half,sin,cos,tau,tint,abs,min,max,smooth} from './base'
import {X,Y,ramp} from './carving'
import {tools,lr,ink,teal,pond,green,light,straw,ochre,ivory,honey,red,rouge,indigo,spring,moss,porcelain,coal,umber,Z} from './chiforge'
const shell=0x89b699,och=0xb56630,earth=0x733421,bone=0xf5deb5,
   cream=0xe0dabe,snow=0xefefcd,russet=0x953224,slip=0xccdfb2,sky=0x5f9caa,jade=0x93cbba,blue=0x275373,pearl=0xe6e1bf
const warm=[earth,och,honey,straw,bone],sea=[ink,teal,pond,light,ivory],pure=[0x9d7c58,straw,cream,snow],swirl=[ink,teal,moss,light,ivory]
const M=(d,P)=>P.map(([x,y,z])=>[x*d,y,z])
function foot(t,k){
 const {at,solid,bead,rich,near,full,cord,band}=t
 solid([[-.177,.004,.039,.016],[-.139,.066,.068,.006],[-.066,.083,.077,-.026],[.053,.083,.067,-.028],[.126,.071,.071,.006],[.154,.052,.06,.031],[.172,.003,.049,.034]],(q,v,p)=>tint(q<-.06?ink:teal,.853+.183*q),19,17)
 for(let d of lr){
   at([ink,teal,green,0x79ad83,spring,teal],M(d,[[.019,.031,-.14],[.057,.05,-.093],[.081,.044,-.031],[.069,.033,.057],[.061,.021,.12],[.049,.043,.159],[.019,.069,.163],[0,.052,.14]]),
    [.013,.028,.032,.023,.024,.017,.012,.002],9,0,19,Y,.63)([d,.131,.013],straw,.0037,.089,.839)
   if(!near)continue
   at([teal,blue,sky,jade],M(d,[[.022,.029,.131],[.078,.031,.082],[.08,.066,.022],[.074,.079,-.04],[.028,.076,-.094]]),
     [.003,.021,.021,.013,.004],10,0,12,Y,.533)
   if(rich)bead(honey,d*.096,.042,-.019,.0067,.012,.013)
 }
}
function ear(t,d,x,y,z,V,fur,inner){
 const {at,near,rich}=t
 const P=M(d,[[x,y,z],[x+.021*V,y+.027*V,z-.012*V],[x+.042*V,y+.073*V,z-.022*V],[x+.051*V,y+.104*V,z-.014*V]])
 at(fur,P,[.025*V,.036*V,.019*V,.001],13,0,14,X,.63)([d*.44,.161,.704],ivory,.0034)
 if(near)at(inner,P.map(([x,y,z],i)=>[x,y,z+[.004,.019,.011,0][i]*V]),[.004,.021*V,.011*V,.001],9,0,10,X,.366)
}
function snout(t,face,nose,high,z0,width){
 const {bead,rich,near,at,cord}=t
 bead(face,0,high,z0-.022,width*1.12,width*.694,.033,0,0,0,19)
 bead(nose,0,high+.007,z0+.007,width*.581,.012,.011,.2,0,0,14)
 if(!rich)return
 for(const d of lr){
   cord(M(d,[[0,high+.007,z0+.015],[0,high-.002,z0+.012],[width*.333,high-.011,z0+.007],[width*.788,high-.006,z0-.001]]),.0028,umber,.0015,9)
   bead(earth,d*.009,high+.009,z0+.016,.0038,.0021,.002)
 }
}
export function moonfox(b,k=0){
 const t=tools(b,k),{at,bead,rich,full,near,solid,cord,eye,band}=t
 foot(t,1)
 const coat=ramp([0xc7af94,bone,cream,snow])
 // Sitting with one raised paw. The ruff overlaps the shoulder and
 // breaks up the transition from the mask to the body.
 solid([[-.167,.002,.135,.113],[-.126,.066,.192,.074],[-.052,.081,.22,.066],[.018,.076,.212,.071],[.076,.059,.189,.102],[.093,.003,.158,.143]],
    (q,v)=>coat(.57+.36*q),22,18)
 at(pure,[[0,.13,.008],[0,.177,.04],[0,.225,.074],[0,.243,.101]],[.076,.071,.05,.023],13,0,14,X)
 solid([[-.016,.005,.271,.257],[.029,.062,.31,.204],[.081,.088,.346,.19],[.121,.086,.337,.188],[.154,.073,.31,.183],[.18,.051,.261,.193],[.219,.028,.237,.208],[.23,.002,.227,.22]],
   (q,v,p)=>coat(.57+.197*q+.218*abs(p)),25,25)
 snout(t,bone,coal,.216,.223,.026)
 for(const d of lr){
   ear(t,d,.054,.296,.061,1.134,[straw,bone,snow,0xd2c6ac],[0xa06a45,0xd9926a,ivory])
   at(pure,M(d,[[.037,.238,.08],[.072,.235,.109],[.101,.234,.082],[.117,.261,.027]]),[.024,.041,.029,.002],13,0,13,Y,.757)
   const mask=M(d,[[.028,.243,.197],[.057,.25,.169],[.082,.263,.135],[.086,.279,.088],[.069,.304,.057]])
   at([straw,red,russet,honey,straw],mask,[.002,.017,.022,.011,.002],10,0,17,Y,.411)
   if(near){
     const lid=M(d,[[.034,.238,.186],[.061,.242,.166],[.084,.252,.135],[.094,.266,.107]])
     at([earth,coal,coal,rouge],lid,[.002,.006,.008,.002],10,0,12,Y,.711)
     if(rich){
        bead(och,d*.077,.251,.153,.009,.01,.01)
        bead(ink,d*.081,.249,.161,.0063,.007,.0065)
        bead(snow,d*.084,.252,.166,.002)
        at([russet,red],M(d,[[.054,.234,.168],[.083,.228,.145],[.103,.237,.112]]),[.0015,.004,.0015],8,0,9,Y)
     }
     const paw=d>0?[[.036,.161,.049],[.059,.126,.072],[.06,.121,.131],[.079,.164,.153]]:[[.043,.181,.042],[.054,.127,.072],[.041,.083,.128],[.047,.09,.16]]
     at(pure,M(d,paw),[.032,.024,.019,.015],12,0,15,X)
     const [x,y,z]=paw[3]
     bead(snow,d*x,y,z,.023,.024,.019)
     if(rich){
         bead(0xd5916a,d*x,y,z+.017,.011,.009,.003)
         for(let j=-1;j<2;j++)bead(0xc98c5e,d*x+j*.009,y+.012,z+.014,.0036,.0047,.003)
     }
   }
   // Three clouds of fur turn up into a flame.
   const p=M(d,[[.004,.126,-.079],[.084,.122,-.144],[.131,.184,-.18],[.14,.229,-.139],[.121,.268,-.087],[.107,.312,-.111]])
   at([0xa89482,ivory,snow,bone,honey,russet],p,[.026,.047,.069,.048,.027,.002],14,0,21,X,.829)([d,0,0],honey,.005)
   if(rich)at([bone,ivory,red],M(d,[[.056,.126,-.139],[.138,.147,-.167],[.181,.198,-.145],[.192,.23,-.095],[.167,.227,-.058]]),[.006,.032,.026,.014,.002],10,0,13,X,.528)
 }
 at([ivory,cream,snow,0xeaba72,red],[[0,.099,-.118],[0,.156,-.185],[0,.229,-.217],[0,.289,-.169],[-.014,.325,-.119],[.022,.381,-.098]],[.047,.076,.082,.064,.046,.002],15,0,22,X,.873)([0,0,-1],honey,.006)
 if(near){
   band(red,0,.201,.059,.064,.008,PI/2)
   bead(honey,0,.174,.136,.022,.022,.019)
   at([russet,red,och],[[0,.201,.112],[0,.19,.127],[0,.182,.137]],[.006,.009,.007],9,0,8,X)
   t.at([honey,russet,red],[[0,.32,.151],[0,.291,.173],[0,.267,.184]],[.0016,.011,.002],9,0,10,X,.374)
 }
}
export function ocean(b,k=0){
 const t=tools(b,k),{at,bead,near,rich,full,solid,eye,cord,band}=t
 foot(t,2)
 const steps=t.N(27,8),sides=t.N(32,8)
 const ocean=ramp([ink,blue,0x31587b,0x416780,teal]),clouds=ramp([teal,green,light,pearl])
 // Support carved as a curl of water.
 at([teal,green,sky,jade,pearl],[[0,.043,-.041],[0,.089,-.121],[0,.162,-.108],[0,.197,-.061],[0,.184,.076]],[.064,.078,.074,.062,.037],15,0,18,X)
 const first=b.n
 solid([[-.188,.007,.187,.143],[-.142,.046,.213,.143],[-.062,.073,.239,.123],[.016,.114,.298,.112],[.121,.131,.321,.119],[.218,.111,.303,.173],[.266,.083,.288,.213],[.283,.033,.265,.256],[.285,.003,.261,.259]],
   (q,v,p)=>q<-.364?clouds(.893-.086*q):ocean(v,.921+.118*q),32,27)
 if(near){
   // Raised gill folds and the lip follow the oblong ceramic body.
   const pt=(u,v,lift)=>{
     const f=u*sides,j=Math.floor(f),h=v*steps,i=Math.floor(h)
     const a=3*(first+i*(sides+1)+j),z=3*(sides+1),q=f-j,l=h-i
     return [0,1,2].map(o=>{
       const e=a+o,S=P=>(P[e]*(1-q)+P[e+3]*q)*(1-l)+(P[e+z]*(1-q)+P[e+z+3]*q)*l
       return S(b.pos)+lift*S(b.norm)
     })
   }
   const row=(u,z,n,v0=.298)=>Array.from({length:n},(_,i)=>{
     const v=v0+(.933-v0)*i/(n-1)
     return pt(.75+(u-.75)*(.49+.51*sin(PI*v)),v,z)
   })
   for(let d of lr){
     const lip=Array.from({length:19},(_,i)=>pt(.75+d*.189,.371+.591*i/18,.0001))
     at([pond,honey,straw,honey],lip,[.002,.005,.005,.003,.0016],9,0,18,Y)
     if(rich)for(let i=1;i<=3;i++)cord(row(.75+d*i*.048,.00035,14,.411),.0026,0x829782,.0016,14)
   }
   if(rich)cord(row(.75,.00024,14,.422),.0025,0x829782,.0014,14)
 }
 at([blue,teal,blue,green,sky],[[0,.181,-.067],[0,.189,-.158],[0,.234,-.219],[0,.301,-.204],[0,.339,-.158]],[.065,.051,.044,.03,.027],14,0,17,X,.997)
 at([blue,teal,green,honey],[[0,.263,.048],[0,.29,-.034],[0,.319,-.087],[0,.351,-.118]],[.021,.029,.017,.002],9,0,12,X,1.54)
 for(const d of lr){
    const tail=M(d,[[.001,.323,-.177],[.048,.354,-.158],[.104,.371,-.153],[.143,.411,-.162],[.145,.45,-.201]])
    at([blue,teal,sky,light,ivory],tail,[.019,.051,.049,.027,.002],13,0,19,Z,.412)([0,.681,-.7],honey,.005)
    const fin=M(d,[[.091,.192,.076],[.149,.198,.026],[.195,.247,-.028],[.227,.267,-.088],[.244,.263,-.143]])
    at([ink,blue,teal,green,honey],fin,[.019,.036,.039,.021,.002],12,0,17,Z,.507)([d*.306,.885,.37],straw,.0045)
    eye(d,.113,.224,.173,.022,-1)
    if(!near)continue
    at([teal,sky,jade,pearl],M(d,[[.022,.061,.019],[.062,.116,-.039],[.113,.124,-.093],[.126,.099,-.141],[.096,.075,-.167],[.067,.094,-.153],[.069,.107,-.124]]),[.028,.036,.032,.029,.021,.014,.003],10,0,23,Y)
    if(rich){
      for(let i=0;i<3;i++){
         const f=i/2,x=.133+f*.067,y=.185+f*.041,z=.018-f*.062
         at([blue,sky,light,ivory],M(d,[[x-.033,y,z],[x,y,z-.029],[x+.017,y+.009,z-.082],[x+.024,y+.049,z-.124]]),[.013,.014,.012,.0017],10,0,13,Y,.661)
      }

      const mark=M(d,[[.019,.289,.265],[.062,.306,.157],[.092,.284,.113],[.101,.27,.033],[.066,.233,-.034]])
      at([ochre,honey,straw,ochre],mark,[.002,.008,.006,.004,.0014],9,0,13,X)
      for(let [x,y,z] of [[.083,.298,.135],[.104,.278,.085],[.114,.254,.064],[.12,.241,.123],[.111,.235,.033]])bead(straw,x*d,y,z,.006,.005,.006,0,0,0,10)
    }
 }
 if(near){
    bead(ochre,0,.313,.179,.027,.011,.031,.183)
    bead(0x9fddc9,0,.32,.18,.017,.011,.021,.183)
 }
}
export function woodland(b,k=0){
 const t=tools(b,k),{at,bead,rich,full,near,solid,cord,eye}=t
 foot(t,0)
 // Fawn kneeling on a cloud, nose raised towards the evening star.
 solid([[-.183,.004,.12,.106],[-.144,.061,.167,.076],[-.061,.078,.168,.065],[.048,.063,.159,.066],[.111,.059,.164,.092],[.147,.003,.139,.121]],
   (q,v,p)=>tint(q<-.41?ivory:och,.946+.184*q),23,19)
 const bib=at([och,honey,och,honey],[[0,.115,.056],[0,.17,.093],[0,.23,.076],[0,.286,.104]],
    [.066,.053,.038,.042],22,0,21,X,1.051)
 if(near)bib.lobe(.75,.47,.139,-.449,.019,[straw,cream,ivory,bone])
 at([honey,straw,ivory],[[0,.115,-.14],[0,.148,-.193],[0,.191,-.207],[0,.201,-.19]],[.019,.028,.016,.002],9,0,10,X,.716)
 solid([[-.003,.002,.307,.288],[.044,.056,.338,.258],[.1,.072,.35,.24],[.148,.064,.321,.232],[.177,.044,.303,.236],[.221,.034,.293,.245],[.238,.004,.277,.264]],
   (q,v)=>tint(q<-.198?straw:honey,.818+.188*q),23,19)
 snout(t,ivory,ink,.266,.233,.033)
 for(let d of lr){
    eye(d,.061,.289,.128,.0184,-1)
    at([ivory,straw,honey],M(d,[[.027,.293,.073],[.064,.329,.031],[.101,.339,-.006],[.119,.358,-.029]]),
      [.011,.03,.022,.002],11,0,12,Y,.541)([d,.03,.881],ivory,.0031)
    // The fork is deliberately uneven to distinguish antler and ear.
    const bend=d>0?-.016:.003
    const horn=M(d,[[.03,.32,.096],[.035,.366,.081],[.046,.389,.034],[.069,.412+bend,.006],[.086,.461+bend,.001]])
    at(warm,horn,[.018,.014,.012,.009,.002],11,0,16,X)
    at([och,straw,bone],M(d,[[.044,.386,.039],[.054,.421,.054],[.069,.443,.084]]),[.011,.009,.002],9,0,10,X)
    if(!near)continue
    at([och,straw,ivory],M(d,[[.068,.412+bend,.006],[.067,.431+bend,-.028],[.056,.452+bend,-.052]]),[.009,.007,.002],8,0,8,X)
    at(warm,M(d,[[.036,.133,.071],[.059,.093,.105],[.066,.072,.071],[.057,.071,.011]]),[.024,.02,.019,.011],11,0,13,X)
    at([earth,och,honey,och],M(d,[[.022,.131,-.108],[.059,.117,-.085],[.065,.091,-.041],[.053,.079,-.099],[.034,.078,-.148]]),[.031,.039,.026,.016,.009],11,0,15,Y,.814)
    bib.lobe(.75+d*.069,.474,.081,-.352,.019,[honey,bone,ivory],1,.069*d)
    bead(och,d*.044,.11,-.1,.047,.051,.056,-.63,0,0,15)
    if(rich){
       const hornlet=M(d,[[.027,.322,.131],[.055,.326,.134],[.064,.319,.148],[.068,.304,.166]])
       at([och,straw,ivory],hornlet,[.007,.008,.006,.0017],9,0,11,Y)
       for(let [x,y,z] of [[.047,.151,-.119],[.065,.141,-.076],[.076,.131,-.101],[.069,.111,-.042],[.055,.15,-.046],[.065,.139,-.024]])bead(cream,d*x,y,z,.007,.007,.007,0,0,0,11)
    }
 }
 if(near){
   t.band(pond,0,.211,.086,.047,.007,PI/2)
   bead(straw,0,.192,.147,.016,.021,.015)
   if(rich)bead(green,0,.192,.159,.009,.013,.006)
 }
}
