// Brass push plate and free ring. Local +Z is away from the slide rail.
import {T,surface,cos,sin,max,min,WHITE,PI,abs,tint,tau,vec} from './base'
import {fine,pair,leafRelief} from './craft'
import {BRASS,CINNABAR} from './woodscreen'
const amber=0xb58452,honey=0xe6bb76,patina=0x43645c,gloom=0x482c22,low=0x885333,gold=0xd8a354,lamp=0xe7ba78,flame=0xc77735
function medallion(b,k){
 const profile=[[.0,.026,patina],[.408,.022,low],[.706,.022,gloom],[.746,.028,lamp],[.788,.021,low],[.819,.018,patina],[.891,.019,patina],[.925,.027,flame],[.967,.031,gold],[1,.025,low],[1,-.006,gloom]]
 b.add(surface(k,profile.length-1,(u,v,i,j)=>{
    const [r,z,c]=profile[j],a=u*tau,C=cos(a),S=sin(a),w=r*(1+.068*cos(8*a)+.02*cos(16*a))
    return [.134*C*w,.145*S*w,z,u,v,c]
 },true),WHITE,BRASS)
}
const bump=(x,y,x0,y0,w,h)=>Math.exp(-(((x-x0)/w)**2+((y-y0)/h)**2))
function sculpture(X,Y){
 const x=abs(X),r=X*X+Y*Y
 const eye=bump(x,Y,.506,.076+(.505-x)*(-.143),.258,.243)
 const cheek=bump(x,Y,.557,-.286,.322,.256)
 const lip=bump(x,Y,.198,-.439,.214,.211)
 const nose=bump(x,Y,0,-.233,.35,.347)
 const mouth=bump(x,Y,.127,-.589,.421,.082)
 const jaw=bump(x,Y,0,-.681,.412,.16)
 const bridge=bump(x,Y,0,.273,.217,.596)
 const ridge=bump(x,Y,.462,.298+.393*(x-.441),.331,.159)
 const z=.021+.049*(1-r)+.013*cheek+.025*lip+.031*nose+.021*ridge-.02*eye+.012*bridge-.016*mouth+.011*jaw
 const fresh=.917+.17*ridge+.178*bridge+.186*lip+.041*sin(26*X+Y)-.581*eye-.731*mouth
 return [z,fresh]
}
function face(b,compact){
 const count=compact?36:56,bands=compact?13:23
 const C0=0x996135,C1=0x854d32
 b.add(surface(count,bands,(u,v,i,j)=>{
   const a=u*tau,X=v*cos(a),Y=v*sin(a),x=abs(X)
   const [z,k]=sculpture(X,Y)
   return [X*.109,Y*.108,z,u,v,tint(Y>-.418?C0:C1,k*(1-.541*v**3))]
 },true),WHITE,BRASS)
 for(let d of pair){
    const line=(points,r,n,end,c=gold)=>b.tube(c,points.map(([x,y,z])=>[d*x,y,z]),r,compact?max(5,Math.round(n*.761)):n,compact?5:7,end,BRASS)
    // Two stepped horn ridges pivot out from under the brow into the
    // outer moulding. The trailing scrolls roll back into the cheek.
    line([[.071,.033,.032],[.103,.062,.044],[.125,.108,.034],[.107,.094,.025]],.018,12,.001,low)
    line([[.039,.061,.048],[.068,.062,.068],[.088,.079,.062],[.091,.101,.042],[.075,.117,.031],[.054,.122,.018]],.016,19,.0024,0xc18d4b)
    line([[.044,.063,.061],[.069,.064,.081],[.089,.081,.069],[.093,.099,.049],[.083,.111,.036]],.0035,14,.0009,lamp)
    line([[.004,.026,.065],[.022,.027,.079],[.051,.037,.083],[.074,.054,.068],[.071,.076,.054],[.056,.078,.057],[.055,.067,.069]],.0092,21,.0038,gold)
    line([[.01,.035,.062],[.027,.051,.071],[.041,.06,.07],[.045,.081,.048],[.034,.091,.038]],.0068,11,.0015,0xc4914e)
    line([[.013,.014,.081],[.032,.023,.083],[.056,.026,.075],[.074,.037,.061],[.092,.046,.049],[.106,.059,.029]],.0057,15,.001,0xfbcd83)
    line([[.041,.034,.083],[.028,.034,.084],[.016,.04,.079],[.021,.051,.073],[.034,.061,.069]],.0028,11,.0013,lamp)
    // The eye is set behind a projecting upper lid. The iris has a dark
    // rolled limbal ring; the pinhead of light moves with the glaze.
    b.egg(gloom,d*.051,.005,.046,.027,.021,.021,BRASS,compact?12:18,0,d*.271,d*.239)
    b.egg(0x34534e,d*.051,.007,.055,.019,.015,.014,14,compact?10:17,0,d*.19,d*.209)
    b.egg(0x242328,d*.049,.006,.066,.008,.009,.0055,0,compact?9:16)
    b.egg(0xfcebb6,d*.046,.011,.071,.0027,.0027,.0015,0,7)
    line([[.023,.004,.068],[.038,.016,.07],[.053,.022,.066],[.067,.021,.058],[.081,.023,.047],[.09,.034,.045]],.0058,14,.0019,honey)
    line([[.025,.007,.066],[.036,-.006,.065],[.052,-.009,.062],[.069,-.005,.051],[.087,.015,.033]],.0049,16,.0029,amber)
    // Lip crease, cheek tufts, whisker dimples and two swept tusks.
    line([[.024,-.013,.069],[.035,-.022,.066],[.059,-.025,.058],[.076,-.019,.043],[.094,.002,.029]],.0061,15,.0028,0xb98852)
    line([[.041,-.034,.061],[.065,-.041,.049],[.085,-.043,.043],[.107,-.028,.03],[.105,-.008,.028],[.094,-.01,.032],[.093,-.018,.042]],.0096,21,.0023,0xc89354)
    line([[.012,-.056,.057],[.029,-.067,.056],[.054,-.067,.049],[.071,-.055,.042],[.089,-.056,.033],[.088,-.079,.028],[.078,-.087,.019]],.0086,18,.0017,amber)
    line([[.009,-.07,.061],[.028,-.081,.046],[.043,-.095,.042],[.069,-.099,.017]],.006,11,.0019,gold)
    line([[.038,-.055,.063],[.048,-.046,.073],[.05,-.035,.077],[.045,-.022,.081]],.0071,12,.0013,0xedcd8a)
    line([[.012,-.051,.08],[.024,-.052,.075],[.039,-.045,.064],[.041,-.037,.06]],.0037,9,.0012,gloom)
    // Bronze nose curls back around two recessed nostrils.
    line([[.002,-.033,.091],[.018,-.026,.093],[.026,-.018,.089],[.022,-.007,.086],[.012,-.008,.093],[.015,-.017,.092]],.0074,17,.0027,0xb57842)
    b.egg(gloom,.016*d,-.021,.093,.0071,.0049,.0024,0,10,0,0,.378*d)
    for(let j=0;j<3;j++){
       const x=.015+j*.0082,y=-.041+.003*j,z=sculpture(x/.109,y/.108)[0]
       b.egg(j===0?low:0xd9a05a,d*x,y,z,.0029,.00294,.0029,BRASS,6)
    }
    for(let a of [-1,1]){
       const x=d*.084,y=a*.089
       b.rod(0x985f32,[x,y,.012],[x,y,.022],.008,.006,BRASS,9)
    }
 }
 b.rod(0xe2bb79,[0,.061,.056],[0,.061,.07],.018,.012,BRASS,16)
 b.egg(0x37645c,0,.061,.07,.011,.012,.008,14,compact?10:15)
 b.egg(0xe7b774,0,.006,.084,.003,.013,.008,BRASS,9)
}
export function carvePull(b,x,y,sign,compact){
 const arcs={root:b.n,x,y:y-.08864}
 b.frame(x,y,sign*.061,sign===1?0:PI,()=>{
    medallion(b,compact?48:80)
    arcs.snout=b.n
    face(b,compact)
    arcs.link=b.n
    // The boss and retaining loop lie in the plane perpendicular to the
    // pendant. Their opening is slightly larger than the rod on the ring.
    b.egg(low,0,-.069,.058,.03,.023,.026,BRASS,compact?11:16)
    const at=b.n
    b.ring(gold,0,-.065,.113,.033,.0092,0,PI*.5,0,compact?28:40,compact?10:14);b.code.fill(BRASS,at,b.n)
    arcs.begin=b.n
    const radius=.092
    b.add(surface(compact?44:76,compact?8:14,(u,v)=>{
       const a=u*tau,t=v*tau,w=sin(a),c=cos(a),s=.0127+.00178*(1-c)+.00104*cos(8*t)*(1-c)
       const engraving=cos(t*5.+.647*sin(a*14.))
       const r=radius+s*cos(t),z=.113+s*sin(t)
       return [r*w,-.07594-radius+c*r,z,u*2,v,tint(0xc38847,.717+.186*sin(t)+.241*engraving)]
    },true),WHITE,BRASS)
    for(let k of [-1,1])for(let i=0;i<3;i++){
       const a=k*(1.862+i*.13),s=sin(a),c=cos(a)
       b.rod(i===1?patina:lamp,[s*radius-.006*c,-.07594-radius+c*radius+.006*s,.113],[s*radius+.006*c,-.07594-radius+c*radius-.006*s,.113],i===1?.019:.018,i===1?.019:.018,BRASS,12)
    }
 })
 arcs.end=b.n
 // Inner face is a flush recessed finger plate. This side slips between
 // the post and the paper wall. There is no second protruding knocker.
 b.frame(x,y-.051,-sign*.058,sign===1?PI:0,()=>{
    b.box(gloom,0,0,.001,.126,.218,.018,0)
    b.box(0x793f26,0,0,.009,.098,.19,.006,CINNABAR)
    for(let a of pair){
       b.box(0xbc844e,0,a*.081,.012,.092,.017,.011,BRASS)
       for(let d of pair)b.egg(gold,d*.043,a*.092,.018,.006,.006,.004,BRASS,8)
    }
    for(let e of pair){
       b.box(low,e*.063,0,.008,.012,.236,.036,BRASS)
       b.box(gold,0,e*.113,.009,.126,.013,.026,BRASS)
    }
    b.box(gold,0,.043,.022,.139,.038,.017,BRASS)
    b.box(patina,0,.037,.031,.093,.007,.006,14)
 })
 return arcs
}
