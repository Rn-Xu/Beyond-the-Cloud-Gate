// The apothecary cabinet is curved into the west wall of the trunk.
// Paper drawer labels, dovetail cheeks, brass bails and loose herbs are
// separate pieces; the two drawers left open show their contents.
import {PI,half,tau,sin,cos,sqrt,abs,max,min,hypot,lerp,smooth,rng,col,tint,surface,WHITE,WOOD,GLAZE} from './base'
import {pair,turn,leafRelief,fine,flourish,weld} from './craft'
import {sweep,X,Y} from './carving'
import {treeLocal,houseFoot,addRadial,river,wood,heart,maroon,red,sap,edge,iron} from './heartwood'
import {slips,cloth,damask} from './keeperink'
import {book,scroll,vessel} from './studio'
import {littleLight} from './keepertea'
const brown=0x6a3524,russet=0xb16a46,copper=0xb47541,flax=0xeacea3,ebony=0x362729
const glaze=0x577467
const T0=houseFoot
export function medicine(b,h,c,k=0){
 const body=col(c),base=tint(body,.369),hot=body.clone().lerp(col(0xffe9bd),.324)
 const r=.373*h
 b.contact?.(0,.005,0,3.118*r,3.461*r,.713)
 const section=[[0,.62,base],[.032,.687,0x76533a],[.043,.657,0xdbc69b],[.128,.862,base],[.229,.984,body],
      [.486,1,hot],[.603,.98,hot],[.692,.807,body],[.714,.573,base],[.744,.561,0x57402f],[.762,.641,hot],[.807,.616,base],
      [.811,.004,base]]
 turn(b,0,0,0,section.map(([y,R,c])=>[h*y,r*R,c]),18)
 b.cyl(0x734929,0,h*.852,0,.637*r,h*.137,.63*r,WOOD,14)
 b.cyl(0xb88953,0,h*.934,0,.709*r,h*.063,.701*r,WOOD,14)
 b.egg(0x9d5f33,0,h*.96,0,.286*r,.056*h,.286*r,0,10)
 fine(b,f=>{
    for(let a of [.204,.616,.671])f.ring(a>.611?copper:0x67513a,0,h*a,0,a>.662?.87*r:.981*r,.014*h,half,0,0,19,4)
    for(let a=0;a<5;a++){
       const point=(u,v,d)=>{
          const A=tau*a/5+u
          return [(r+d)*sin(A),(.399+v*.139)*h,(r+d)*cos(A)]
       }
       leafRelief(f,point,[-.346,-.943],[.371,.987],.087,[glaze,0x2d423d,0xcfa866],.171,7,.003)
    }
    if(k%3){
       f.box(flax,0,.423*h,r+.001,.138*h,.31*h,.003)
       for(let i=0;i<4;i++)f.box(ebony,0,h*(.516-i*.061),r+.004,.081*h,.014*h,.002,0,0,0,.63*sin(i+k))
    }
 })
}
function drawer(b,k,extend){
 const W=.294,H=.221
 const varnish=[0x9c5931,0xc47d48,0xb77841,0xae7540,0x984c2a,0xb97b48][(k*31)%6]
 if(extend){
   b.box(0x65311d,0,-.085,-.175,W,.028,.33,WOOD)
   for(let d of pair)b.box(wood,d*.137,-.006,-.162,.023,.167,.279,WOOD)
   const rand=rng(174+k)
   for(let i=0;i<45;i++){
      const x=rand(-.105,.106),z=rand(-.217,-.038)
      const a=rand(0,tau),y=rand(-.038,.042)
      if(k===8)b.egg(i%2?0xd6a66b:0xc6864a,x,y,z,.016,.012,.023,0,7,.24,a)
      else b.egg(i%3?0x80954a:0x47552b,x,y,z,.013,.007,.035,0,6,.28,a)
   }
 }
 b.box(varnish,0,0,0,W,H,.043,WOOD)
 b.box(0x663522,0,.003,.022,W-.026,H-.029,.016,WOOD)
 b.box(varnish,0,.004,.033,W-.049,H-.051,.013,WOOD)
 b.box(0x804924,0,.039,.046,.172,.085,.013)
 // UVs stay inside a single drawer slip to isolate the mip levels.
 const u=k%6,v=Math.floor(k/6)
 b.add(surface(1,1,(a,d)=>[(a-.5)*.154,.039+(d-.5)*.076,.054,(u+.013+.974*a)/6,1-(963+144*v+139*(1-d))/1536]),WHITE,slips)
 b.box(0x764426,0,-.036,.047,.064,.055,.019,0,0,0,.785)
 b.egg(copper,0,-.031,.058,.024,.022,.016,GLAZE,10)
 fine(b,f=>{
    f.ring(0xaa6b3e,0,-.057,.069,.028,.005,0,0,0,13,5)
    for(let d of pair){
       f.box(ochre,d*.114,.003,.042,.008,.15,.009)
       if(extend)for(let e=0;e<3;e++)f.box(0x60301e,d*.147,.036-e*.044,-.016,.005,.02,.027)
    }
 })
}
const ochre=0xbf8047
function pharmacy(b){
 // A continuous back board hides the end grain against uneven bark.
 b.contact(0,.009,0,2.58,.791,.624,true)
 b.box(0x5c3224,0,1.196,-.21,2.101,2.156,.074,WOOD)
 for(let d of pair){
    const X=d*1.015
    b.box(heart,X,1.123,0,.083,2.117,.511,WOOD)
    b.box(0xc07848,X*.998,1.16,.248,.098,2.149,.031,WOOD)
    for(let u of pair){
       b.box(ebony,X*.961,.143,u*.19,.137,.286,.134,WOOD)
       b.box(ochre,X*.961,.052,u*.19,.142,.061,.136)
       b.contact(X*.963,.006,u*.19,.481,.42,.681)
    }
 }
 for(let h of [.19,.611,1.661,2.211]){
    b.box(h>2?0xc28b5e:0x985c38,0,h,0,2.17,.073,h>2?.59:.557,WOOD)
    b.box(0x60301e,0,h-.036,.254,2.169,.042,.058,WOOD)
    b.box(0xb37a4c,0,h+.019,.283,2.121,.018,.011)
 }
 for(let k of pair){
    const x=k*.478
    b.box(0x86422a,x,.401,.141,.92,.337,.182,WOOD)
    b.box(0xa3683e,x,.409,.234,.841,.279,.031,WOOD)
    b.box(0x803f26,x,.411,.251,.732,.198,.022,WOOD)
    b.box(ebony,k*.094,.408,.278,.127,.127,.026,0,0,0,.788)
    b.egg(edge,k*.094,.407,.302,.027,.031,.023,0,9)
    b.ring(ochre,k*.094,.368,.324,.044,.008,0,0,0,16,5)
    fine(b,f=>{
       for(let d of pair){
          const pt=(u,v,t)=>[x+k*(.162*u-.093),.405+d*(.036+.032*v),.276+t]
          flourish(f,pt,.008,0xb87849,edge)
       }
    })
 }
 b.box(ebony,0,1.132,.023,1.967,.969,.077,WOOD)
 for(let i=-3;i<=3;i++)b.box(0x6e3b27,i*.318,1.136,.159,.018,.978,.196,WOOD)
 for(let i=0;i<4;i++){
    const y=1.498-i*.238
    if(i>0)b.box(0x633526,0,y+.117,.156,1.927,.019,.212,WOOD)
    for(let j=0;j<6;j++){
       const k=i*6+j,depth=k===8?.203:k===17?.113:0
       b.frame((j-2.5)*.318,y,.253+depth,0,b=>drawer(b,k,depth))
    }
 }
 for(let x of [-.343,.327])b.box(heart,x,1.931,0,.041,.489,.481,WOOD)
 for(let i=0;i<3;i++)b.frame(-.662+.039*sin(i*17),1.704+i*.085,.089,.027*cos(i),b=>book(b,.421,.269,.084,i))
 for(let k of [-1,1])b.frame(k*.141,1.698,.042,0,b=>medicine(b,k===1?.324:.367,k>0?0x65917e:0xddccb4,k===1?1:0))
 for(let j=0;j<3;j++)b.frame(.68,1.748+(j===2?.092:0),[0,.155,.071][j],-.019,b=>scroll(b,.386,.051,j%2?red:river))
 for(let j=-2;j<3;j++){
    b.frame(j*.381,2.241,-.016,.193*sin(j),b=>medicine(b,[.421,.346,.481,.398,.367][j+2],
      [0x7e5030,0xbe8851,0x486564,0x8b593c,0xcfb68a][j+2],j+4))
 }
}
function sheafLeaf(b,origin,a,length,w,hue,roll,crisp=true){
 const [x,y,z]=origin
 const phi=roll(-.42,.574)
 const angle=roll(.307,.86)
 const drift=roll(-.153,.153)*length
 const ax=sin(a),az=cos(a)
 function pt(u,v){
    const q=sin(v*PI),half=w*q**.756*(1.062-.3*v)
    const r=length*(v*angle+.134*q)+.034*v*v
    const rim=(u-.5)*2
    const edge=half*rim*(1+.05*cos(39*v))
    const angle2=phi+.48*v
    const lateral=cos(angle2)*edge+drift*q
    const front=sin(angle2)*edge+r
    const Y=y-length*(.74*v+.216*v*v)+w*(.278*q*(1-abs(rim))+.117*q*sin(17*v)*rim)
    return [x+front*ax+lateral*az,Y,z+front*az-lateral*ax]
 }
 const c=tint(hue,roll(.647,1.149))
 b.add(surface(2,8,(u,v)=>[...pt(u,v),u,v,tint(c,(u===.5?1.431:u===0?.76:.893)*(.811+.171*v))]),WHITE)
 if(crisp){
    const path=Array.from({length:7},(_,k)=>pt(.5,k/7))
    sweep(b,path,[.0024,.002,.0012],tint(c,1.526),.977,4,7,[az,0,-ax])
 }
}
function wreath(b,x,y,z,k){
 const r=rng(k*187+4108)
 const hue=[0x99792f,0x67773b,0x544c2b,0xa68239,0x6a583a,0x80864e][k]
 const n=[13,18,11,17,18,15][k]
 const pt=q=>[x-.035*sin(4*q+k),y+q*.57,z+.065*cos(q*2+k)]
 const lane=pt(1)
 sweep(b,[lane,[x+.054,y+.277,z+.02],[x,y+.047,z]],[.007,.008],0x9a7652,1,5,9,X)
 for(let i=0;i<n;i++){
    const a=tau*(i+r(-.38,.38))/n,j=r(.024,.105),l=r(.207,.529)+(k===5?.198:k===2?.127:0)
    const A=x+j*cos(a),B=z+j*sin(a)
    const p=[[x+.022*cos(a),y+.163+r(-.062,.102),z+.027*sin(a)],[x+.012*cos(a),y+.026,z+.014*sin(a)],
       [x+j*.72*cos(a),y-l*.49,z+j*.59*sin(a)],[A,y-l,B]]
    sweep(b,p,[.004,.0048,.004,.002],[0x937047,0x766042,hue],.899,5,6,[cos(a),0,sin(a)])
    if(k===2){
       for(let m=0;m<6;m++){
          const u=sin(2.41*m)*.026,v=cos(2.41*m)*.026
          b.rod(brown,[A,y-l+.014*m,B],[A+u,y-l+.017*m,B+v],.003,.002,0,4)
          b.egg(m%3?0x9c251b:0xd04d28,A+u,y-l+.017*m,B+v,.019,.023,.019,0,7,.09,a,.11)
       }
       sheafLeaf(b,p.at(-1),a,.124,.019,hue,r,false)
    }else if(k===3){
       const q=[A,y-l-.147,B]
       for(let v of pair){
          const end=[A+.019*cos(a)*v,q[1]-.075*r(),B+.023*sin(a)*v]
          const mid=[A+.007*cos(a)*v,q[1]+.014,B+.011*sin(a)*v]
          sweep(b,[p.at(-1),mid,end],[.004,.014,.009,.001],[0x85613a,0xd8ae65,0xf1db99],.762,5,6,X)
       }
       sheafLeaf(b,p[2],a,.22,.012,0x938345,r,false)
    }else if(k===0){
       sheafLeaf(b,p[2],a,.131,.021,0x74753d,r,false)
       for(let v of [0,2.094,4.189]){
          const tip=[A+.038*cos(a+v),y-l-r(.027,.116),B+.034*sin(a+v)]
          b.rod(0x825b2c,p.at(-1),tip,.0041,.0031,0,5)
          b.egg(v?0xc69748:0xb87a33,...tip,.026,.018,.027,0,7,0,a)
          for(let g of pair)b.egg(0xdcaa54,tip[0]+.014*g,tip[1]-.01,tip[2]+.008,.014,.014,.018,0,6)
       }
    }else{
       for(let v of pair){
          sheafLeaf(b,p.at(-1),a+v,k===1?r(.133,.248):r(.172,.283),k===1?.039:.023,hue,r)
          sheafLeaf(b,p[2],a+.92*v,r(.112,.164),.027,0x9e914b,r,false)
       }
    }
 }
 for(let j=0;j<6;j++)b.ring(j===2?0xc79b49:0x884227,x,y+.013*j,z,.041,.009,half,0,0,13,5)
}
export function herbStore(s){
 const {b}=s
 addRadial(b,-half,T0,2.225,b=>b.frame(0,0,0,PI,pharmacy))
 const X=treeLocal([-1.461,T0+3.433,0])
 b.rod(0x764629,[X[0],X[1],X[2]-1.834],[X[0],X[1],X[2]+1.854],.051,.052,WOOD,11)
 for(let d of pair){
    const x=treeLocal([-1.461,T0+3.433,d*1.591])
    b.rod(soot,x,treeLocal([-2.299,T0+4.114,d*1.774]),.026,.029,0,7)
 }
 b.frame(...treeLocal([-1.461,T0+3.433,0]),0,b=>{
    for(let k of [0,1,2,3,5]){
       const z=(k-2.5)*.588,pt=[-.035*sin(4+k),-.029,z+.065*cos(2+k)]
       b.ring(0x835c39,pt[0],.003,pt[2],.071,.013,0,0,0,9,6)
       fine(b,f=>wreath(f,0,-.612,z,k))
    }
 })
 b.rod(soot,treeLocal([-1.461,T0+3.433,.844]),treeLocal([-1.461,T0+2.58,.844]),.015,.014,0,7)
 littleLight(s,treeLocal([-1.461,1.689,.839]),T0+2.609-1.689,.874)
}
const soot=0x39241b
