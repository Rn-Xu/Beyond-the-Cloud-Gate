import {T,PI,tau,half,abs,sin,cos,max,min,pow,sqrt,lerp,smooth,vec,col,tint,Batch,surface,WHITE} from './base'
import {pa,ramp,sweep,side,X,Y} from './carving'
import {pair,turn,weld,jewel,leafRelief} from './craft'
import {damascene} from './handcast'

const clay=0xb94a2a,ivory=0xead8a5,pearl=0xe9f1d8,coral=0x8f3629
const amber=0xf4b650,moss=0x4a7669,navy=0x192d3e,ink=0x112532,slate=0x314952
const bronze=0x7b4623,dark=0x493024,umber=0x533322,gold=0xc38739,edge=0xf1c571
const turquoise=0x57aea5,pool=0x226069,celadon=0x97cab0,jade=0x399a8a
const Z=[0,0,1]
const aged=[dark,bronze,gold,edge,gold,bronze]
const gild=[0x513226,0xc5843a,0xfad990,0xfbdd91,0xbf7430]
const blue=[0x132435,0x205161,0x358083,0x8cc9b2,0x165663]
const leaf=[0x132b3e,0x184957,0x27857a,0x74bc96,0xbfd091]
const podium=[
 [-.051,.652,ink],[-.008,.712,dark],[.016,.749,bronze],[.031,.751,gold],[.039,.75,edge],
 [.048,.739,bronze],[.054,.728,dark],[.063,.721,slate],[.094,.709,navy],[.115,.681,ink],
 [.121,.684,gold],[.129,.673,edge],[.136,.647,bronze],[.142,.623,navy],[.166,.607,pool],
 [.184,.577,ink],[.199,.548,bronze],[.202,.553,gold],[.217,.556,edge],[.224,.548,gold],
 [.234,.524,dark],[.242,.519,navy],[.257,.487,slate],[.273,.458,pool],
 [.32,.412,pool],[.367,.386,ink],[.408,.363,slate],[.438,.351,navy],[.473,.344,ink],
 [.489,.357,dark],[.497,.367,gold],[.508,.366,edge],[.514,.356,bronze],[.517,.352,ink],
 [.53,.369,pool],[.554,.397,pool],[.571,.423,navy],[.59,.468,slate],[.612,.498,pool],
 [.642,.532,navy],[.683,.58,dark],[.692,.591,gold],[.711,.596,edge],[.722,.594,bronze],
 [.728,.581,ink],[.732,.569,slate],[.749,.573,pool],[.772,.577,navy],[.783,.591,bronze],
 [.797,.6,gold],[.804,.593,edge],[.813,.587,gold],[.821,.565,bronze],[.827,.541,dark],
 [.825,.517,gold],[.819,.486,pool],[.805,.441,ink],[.771,.381,slate],[.769,.344,gold],
 [.751,.309,bronze],[.742,.299,dark],[.742,0,ink]]
function bronzeAt(y){
 for(let i=1;i<podium.length;i++){
    const [h,r]=podium[i]
    if(h<y)continue
    const [h0,r0]=podium[i-1]
    return lerp(r0,r,(y-h0)/(h-h0))
 }
 return .29
}
function petal(b,start,end,span,color,small,down=1,spiral=0){
 const dye=ramp(color)
 // Raised central vein, a paired engraved flute and a folded lip.
 const g=surface(small?8:14,small?9:16,(u,v)=>{
    const x=2*u-1
    const q=pow(sin(PI*v),.607)
    const A=x*span*q*(.617+.628*v)+spiral*sin(PI*v)
    const peak=.701+.244*cos(PI*x)+.118*cos(PI*x*3)+.082*cos(PI*x*5)
    const y=lerp(start,end,v)+.0056*q*x*x*down
    const relief=span>.181?.0367:.0231
    const r=bronzeAt(y)+relief*peak*q-.0076*pow(x,8)+.003-.005*pow(1-q,4)
    let c=dye(v,.798+.131*cos(x*PI)+.139*sin(x*2*PI))
    c.lerp(col(edge),.814*smooth(abs(x),.791,.967)*q)
    c.lerp(col(gold),.786*(1-smooth(abs(x),0,.207))*q)
    return [r*sin(A),y,r*cos(A),u,v,c]
 },down<0)
 b.add(g,WHITE)
}
function lotus(b,f,small){
 turn(b,0,0,0,podium,small?64:96)
 for(let i=0;i<16;i++){
    let a=tau*i/16
    f.frame(0,0,0,a,q=>{
       petal(q,.49,.239,.157,i%2?blue:leaf,small,-1,.0146)
       petal(q,.132,.192,.171,i%2?aged:blue,small,1,.0383)
       petal(q,.524,.684,.191,i%2?leaf:gild,small,1,-.033)
       const seat=bronzeAt(.305)
       q.egg(0x633526,0,.305,seat+.011,.029,.038,.019,0,12,-.63)
       q.egg(0xd1a457,0,.305,seat+.019,.027,.034,.017,0,small?10:16,-.63)
       q.egg(i%4===0?coral:jade,0,.306,seat+.028,.017,.023,.012,0,small?9:14,-.63)
       q.egg(0xfedc97,-.003,.316,seat+.033,.0036,.0041,.0036,0,7)
       q.box(bronze,0,.755,.573,.051,.059,.02,0,0,0,PI/4)
       q.box(edge,0,.755,.586,.038,.038,.011,0,0,0,PI/4)
       q.egg(i%4===0?amber:turquoise,0,.755,.595,.013,.013,.009,0,8)
       q.egg(ink,0,.081,.709,.027,.024,.012,0,12)
       q.egg(gold,0,.081,.711,.018,.016,.016,0,small?10:18)
    })
    f.frame(0,0,0,a+PI/16,q=>{
       petal(q,.237,.468,.053,gild,true,1,-.012)
       if(!small){
          for(let s of pair){
             const arc=[[.024,.744,.579],[.061,.746,.576],[.082,.77,.569],[.117,.771,.56]]
             sweep(q,side(arc,s),[.0011,.005,.004,.002],aged,.771,5,8,Y)
          }
       }
    })
 }
 // Low foot of the moon carrier. Split the weight over four scrolls.
 for(let d of pair)for(let k of pair){
    const z=k>0?.174:-.269
    const scroll=side([[.047,.761,z],[.241,.803,z],[.381,.857,z-.019],[.442,.942,z-.053],[.385,.993,z-.07],[.324,.961,z-.081],[.333,.923,z-.078],[.364,.924,z-.073]],d)
    sweep(b,scroll,[.037,.069,.061,.043,.037,.027,.024,.006],aged,.787,small?8:12,small?26:41,Z,-.112*d)
    if(k>0)sweep(b,[[0,.755,-.093],[d*.16,.806,-.122],[d*.31,.878,-.156],[d*.507,.987,-.172]],[.064,.104,.098,.031],blue,.66,9,17,Z)
 }
}

const extent=2.66
function breadth(a){return pa([.161,.178,.167,.153,.137,.122,.101,.071,.036,.001],abs(a)/extent)}
function arc(a,t=0,h=0){
 const w=breadth(a),p=.827+w*t+.009*cos(3*a)
 return [p*sin(a),1.712-p*cos(a),-.165+h*w]
}
function phaseCap(b,x,y,z,r,stage,small){
 const nm=small?13:22,scale=Math.sin(PI*stage)
 const d=stage>.5?-1:1
 b.ring(dark,x,y,z,r*1.055,.161*r,0,0,0,nm,6)
 b.ring(gold,x,y,z+.097*r,r,.076*r,0,0,0,nm,5)
 b.egg(navy,x,y,z,r*.951,r*.948,r*.144,0,nm)
 const g=surface(small?3:6,nm,(u,v)=>{
    const a=PI*(v-.5),w=d*lerp(1,-cos(PI*2*(stage-.5)),u),k=cos(a)
    const X=k*w,Y=sin(a)
    const c=col(0xc88b42).lerp(col(0xf6edb7),.48+.28*X+.21*Y)
    return [x+X*r*.888,y+Y*r*.888,z+r*(.167+.102*sqrt(max(0,1-X*X-Y*Y))),u,v,c]
 },d>0)
 b.add(g,WHITE)
}
function lunarArc(b,f,small){
 const profile=[
   [-1,.074,dark],[-.961,.359,bronze],[-.921,.461,gold],[-.872,.492,edge],[-.803,.486,gold],
   [-.773,.43,dark],[-.719,.449,bronze],[-.681,.472,edge],[-.643,.436,bronze],[-.629,.376,dark],
   [-.594,.374,ink],[-.443,.422,pool],[-.174,.453,pool],[.028,.458,slate],[.357,.438,pool],
   [.537,.396,navy],[.568,.364,ink],[.591,.416,bronze],[.637,.467,edge],[.703,.474,gold],
   [.719,.439,bronze],[.761,.412,dark],[.788,.452,bronze],[.817,.479,gold],[.864,.47,edge],
   [.919,.423,gold],[.958,.312,bronze],[.999,.061,umber]]
 const whole=profile.concat(profile.slice().reverse().map(([q,h,c])=>[q,-h,c]),[profile[0]])
 const n=small?78:146
 b.add(surface(n,whole.length-1,(u,v,i,j)=>{
    const a=(2*u-1)*extent,[k,h,color]=whole[j]
    const striation=(j>=10&&j<17)?.093*cos(66*a+4*k):.037*cos(18*a)
    return [...arc(a,k,h),u,v,tint(color,.92+striation+.027*sin(131*a+k))]
 },true),WHITE)
 // The moon phases are raised ivory over a dark cloisonné well.
 for(let k=0;k<9;k++){
    const a=(k-4)*.381
    const [x,y,z]=arc(a,-.031,.503)
    const r=breadth(a)*.461
    phaseCap(f,x,y,z,r,(k+1)/10,small)
 }
 for(let d of pair)for(let s of pair){
    // Gilded tendril follows the tapering crescent on both faces.
    for(let k=0;k<6;k++){
       const a0=k*.381
       // Keep the stalk below the rim of each phase disk. Three
       // almond leaves start on the stalk and finish inside the bay.
       const line=u=>.103*sin(tau*u-.293)
       const run=Array.from({length:15},(_,i)=>{
          const u=i/14,a=d*(a0+.381*u)
          const x=line(u)
          return arc(a,x,s*(.471-.176*x*x-.128*pow(abs(2*u-1),6)))
       })
       const unit=breadth(a0+.196)*.044
       sweep(f,run,[.0016,unit*.779,unit,unit*.894,.0016],s<0?blue:aged,.836,6,small?13:23,Z,.096)
       for(let i=0;i<3;i++){
          const u0=i===0?.258:i===1?.351:.547
          const a1=a0+.381*u0,run0=[.067,.096,.072][i]
          const start=line(u0)
          const q=i===1?1:-1
          const dye=ramp(i===1?gild:leaf)
          const g=surface(small?4:8,small?8:14,(u,v)=>{
             const x=2*u-1,h=pow(sin(v*PI),.797)
             const a=d*(a1+run0*v-.016*x*h)
             const r=lerp(start,[ -.473,.481,-.465 ][i],v)+q*.134*x*h
             const z=.466-.191*r*r+(.061+.08*cos(PI*x)+.039*cos(2*PI*x))*h
             const c=dye(v,.886+.183*cos(PI*x*2)+.053*x)
             return [...arc(a,r,z*s),u,v,c]
          },q*s*d<0)
          f.add(g,WHITE)
       }
    }
    const end=Array.from({length:8},(_,i)=>arc(d*(2.26+i/7*.398),-.014,s*.448))
    sweep(b,end,[.005,.017,.013,.0034,.0001],s>0?gild:blue,.751,small?6:9,18,Z)
 }
 // The hinge pins carry two pendants in the same enamel as Yuebai.
 for(let d of pair){
    const anchor=arc(d*1.634,.031,.021)
    const [x,y,z]=anchor
    b.rod(bronze,[x,y,-.328],[x,y,.011],.057,.057,0,small?16:26)
    for(let j=0;j<6;j++){
       const a=tau*j/6,rx=sin(a),ry=cos(a)
       leafRelief(f,(u,v,h)=>[x+u,y+v,.005+h],[.011*rx,.011*ry],[.12*rx,.12*ry],.0245,[bronze,gold,edge],.003,small?5:8,.012)
    }
    b.ring(0xa45e29,x,y,.013,.056,.014,0,0,0,26,8)
    b.ring(edge,x,y,.027,.046,.005,0,0,0,24,6)
    b.egg(jade,x,y,.028,.042,.042,.024,0,small?12:24)
    b.egg(creamHue,x-.012,y+.012,.051,.007,.007,.002,0,8)
    b.ring(gold,x,y,-.331,.073,.012,0,0,0,24,6)
    b.egg(slate,x,y,-.322,.069,.069,.021,0,15)
    const cap=side([[.807,1.765,-.162],[.976,1.811,-.151],[1.071,1.882,-.119],[1.081,1.964,-.111],[1.02,1.986,-.114],[1.003,1.945,-.116],[1.028,1.927,-.107]],d)
    sweep(b,cap,[.024,.029,.017,.014,.012,.009,.002],aged,.886,small?6:10,small?18:32,Z)
    const link=side([[.869,1.752,-.157],[.967,1.789,-.113],[1.057,1.767,-.107],[1.118,1.729,-.102]],d)
    sweep(b,link,[.032,.023,.018,.009],gild,.829,9,17,Y)
    b.ring(bronze,d*1.118,1.708,-.102,.024,.006,0,half,0,18,6)
 }
}
const creamHue=0xd5e2bd
export function moonCasting(w,o,energy){
 const b=new Batch(),f=new Batch()
 lotus(b,f,w.compact)
 lunarArc(b,f,w.compact)
 const coat=damascene(w,energy)
 const body=b.draw(o,coat);body.name='承月 · 错金铜胎'
 w.masonry.push(body)
 const detail=f.draw(o,coat);detail.name='承月 · 九相掐丝'
 return {body,detail}
}
