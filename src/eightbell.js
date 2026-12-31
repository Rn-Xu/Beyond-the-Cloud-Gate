import {PI,tau,half,abs,sin,cos,lerp,smooth,pow,group,surface,Batch,WHITE} from './base'
import {pa,ramp} from './carving'
import {turn,gilt,bronze,wire,teal} from './craft'
const patina=0x512d27
export function bellPair(parent,kit,small,label='月白'){
 const mount=group(parent),hang=group(mount,0,-.101,0)
 const m=new Batch(),clapper=new Batch()
 // Real hollow bell with a scalloped bead and a separate tongue.
 m.ring(gilt,0,-.014,0,.013,.0031,0,0,0,small?18:28,7)
 const shape=[
    [-.124,.042,patina],[-.125,.048,bronze],[-.123,.052,gilt],[-.121,.054,wire],
    [-.118,.054,gilt],[-.117,.051,bronze],[-.113,.048,0x864425],[-.11,.047,0xebad4d],
    [-.107,.047,0xfece6a],[-.105,.046,bronze],[-.102,.045,patina],[-.099,.045,0xbb672c],
    [-.085,.044,0xb76e38],[-.064,.04,0xda9340],[-.055,.037,0xeeba60],
    [-.047,.033,0xa55d2e],[-.043,.029,patina],[-.041,.031,gilt],
    [-.037,.03,wire],[-.035,.026,bronze],[-.034,.022,gilt],[-.031,.018,0xeab857],
    [-.029,.016,0xbc7834],[-.026,.013,bronze],[-.023,.009,wire],[-.024,.001,0x8a5237],
    [-.037,.001,patina],[-.045,.021,0x46231c],[-.059,.032,0x582f24],[-.103,.038,0x74371d],[-.124,.042,patina]]
 turn(m,0,0,0,shape,small?40:72,(a,v,k)=>.0082*cos(12*a)*smooth(v,.32,.44)*(1-smooth(v,.54,.72)))
 const dim=[0x653729,0x85411a,0xb06a2c,0xe6a451,0xffda88]
 const radius=v=>pa([.04471,.04407,.0433,.042,.04,.03777,.033],v),tone=ramp(dim)
 for(let i=0;i<8;i++){
    const phi=tau*i/8
    const n=small?6:10
    m.add(surface(n,small?8:14,(u,v)=>{
       const x=2*u-1,y=-.101+.054*v,r=radius(v)
       const a=phi+x*.387*pow(sin(v*PI),.728)
       const ridge=sin(v*PI)*pow(1-x*x,.561)
       const q=r-.0002+.00291*ridge
       return [q*sin(a),y,q*cos(a),u,v,tone(.24+.552*v+.141*cos(PI*x*2)+.062*sin(v*tau))]
    }),WHITE)
    const s=sin(phi),q=cos(phi)
    const gem=i%2===0
    m.frame(.0441*s,-.076,.0441*q,phi,b=>{
       b.egg(gem?bronze:patina,0,0,0,.0091,.0141,.0025,0,small?8:12)
       b.egg(gem?teal:gilt,0,0,.0016,.0069,.0118,.0036,0,small?10:16)
       b.egg(gem?0x9edab0:wire,-.0012,.0051,.0046,.0018,.0023,.0007,0,7)
       b.egg(wire,0,-.021,.00171,.00232,.00277,.0017,0,6)
    })
 }
 clapper.rod(bronze,[0,.016,0],[0,-.027,0],.0031,.0027,0,9)
 clapper.egg(0xa45c25,0,-.03,0,.0119,.0113,.0119,0,small?10:18)
 clapper.ring(wire,0,-.03,0,.0109,.0018,half,0,0,small?14:22,5)
 clapper.egg(teal,0,-.041,0,.0067,.0085,.0067,0,small?8:12)
 m.draw(mount,kit.gold).name=label+' · 八瓣云铃'
 clapper.draw(hang,kit.gold).name=label+' · 铃舌'
 return {mount,hang}
}
