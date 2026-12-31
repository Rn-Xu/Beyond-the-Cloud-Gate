// Blue-glazed umbrella pavilion. Each concave sector, valley, clay roll,
// verge, underside rib and hanging chime has its own physical thickness.
import {PI,half,tau,sin,cos,pow,abs,min,max,lerp,clamp,vec,col,tint,surface,T,Batch,WHITE,WOOD,GLAZE,TILE,DOOR} from './base'
import {pair,turn,flourish,gilt,bronze,wire,malachite,teal,lotusBoss,jewel,leafRelief} from './craft'

const red=0xe24f34,vinous=0x733028,cedar=0x9e3920,indigo=0x214467,sky=0x2e7884,sand=0xffda8b
export function canopyRoof(b,f,Y=2.854,R=2.627,H=1.144,sides=8,open=.159,small=false){
 const A=PI/sides
 for(let k=0;k<sides;k++){
    const yaw=k*tau/sides,step=R*sin(A)
    const P=(a,t,offset=0,d=0)=>{
        const x=a*step,z=R*cos(A)
        const r=1-t*(1-open/R)
        const v=pow(abs(a),4.469)
        const y=Y+offset+H*(.341*t+.659*t*t+v*.389*(1-t)**1.838)
        const u=x*r+sin(a*A)*d,w=z*r+cos(a*A)*d
        return [w*sin(yaw)+u*cos(yaw),y,w*cos(yaw)-u*sin(yaw)]
    }
    // All ridge tiles rest on rolled valleys; a slightly flared edge
    // catches the gold. The underside is visible from the stairs.
    const grid=(m,n,u,v)=>surface(m,n,(x,t)=>{
        const a=x*2-1
        const shade=col(v).multiplyScalar(.838+.078*t+.069*cos(a*8*PI))
        return [...P(a,t,u),x,t,shade]
    })
    b.add(grid(small?12:18,8,0,0x8dbeda),WHITE,TILE)
    b.add(grid(12,5,-.113,0x873923),WHITE,WOOD)
    b.add(surface(12,2,(a,t)=>P(a*2-1,0,-.114*t)),teal)
    const edge=(t,s,h=0,n=11)=>Array.from({length:n+1},(_,i)=>P(t(i/n),s(i/n),typeof h==='number'?h:h(i/n)))
    for(let dx of [0,-.111]){
       f.tube(dx?0xdc743e:wire,edge(u=>2*u-1,()=>0,dx),.029,19,6)
    }
    for(let i=0;i<7;i++){
       const u=2*i/7-1,side=i===0
       const rim=edge(()=>u,t=>t*.962,side?.043:.013)
       f.tube(side?gilt:0x25435d,rim,side?.067:.038,12,side?8:6,side?.027:.013)
       if(side){
          const q=P(-1,0,.044),e=P(-1,0,.193,.137),j=P(-1,0,.219,.234),r=P(-1,0,.156,.273)
          f.tube(teal,[P(-1,.126,.068),q,e,j,r],.084,11,7,.027)
          f.tube(wire,[P(-1,.097,.143),P(-1,0,.128),P(-1,0,.261,.131),P(-1,0,.273,.217)],.019,9,6,.013)
          f.egg(gilt,...r,.052,.041,.051,GLAZE,8)
          const [X,y,Z]=P(-1,.016,-.086)
          f.rod(bronze,[X,y,Z],[X,y-.232,Z],.012,.009,0,6)
          turn(f,X,y-.388,Z,[[.011,.093,bronze],[.026,.101,gilt],[.044,.076,wire],[.127,.049,gilt],[.149,.017,teal],[.188,.009,wire]],10)
          f.egg(0x8aeccf,X,y-.394,Z,.027,.047,.026,GLAZE,8)
          f.tube(0xc63022,[[X,y-.403,Z],[X,y-.492,Z],[X+.031,y-.627,Z+.047]],.012,6,5,.026)
          f.tube(wire,[[X,y-.411,Z],[X+.011,y-.515,Z+.019],[X+.053,y-.623,Z+.084]],.004,5,4,.003)
       }else if(i%2===0){
          const [x,y,z]=P(u,0,-.049,.028)
          f.egg(gilt,x,y,z,.033,.029,.034,GLAZE,7)
       }
       if(i%2===0)f.tube(i?cedar:red,edge(()=>u,t=>t*.916,-.119),.048,9,6,.023)
    }
    const cab=P(0,.431,-.186)
    f.tube(0x943722,[P(-1,.441,-.156),cab,P(1,.441,-.156)],.061,7,6)
    f.tube(gilt,[P(-1,.436,-.22),P(0,.431,-.256),P(1,.436,-.22)],.018,7,5)
 }
 // Collar, lotus cup and rain pearl. The jewel is seated in the cup.
 const top=Y+H
 turn(b,0,top-.19,0,[[0,.032,bronze],[.017,.204,gilt],[.056,.265,teal],[.133,.278,malachite],
  [.188,.334,bronze],[.215,.332,gilt],[.253,.297,wire],[.302,.226,teal],[.366,.154,malachite],
  [.394,.143,gilt],[.457,.184,bronze],[.485,.198,wire],[.499,.032,wire]],24)
 f.egg(0x58ded0,0,top+.421,0,.152,.163,.152,GLAZE,18)
 turn(f,0,top+.556,0,[[0,.088,gilt],[.069,.082,bronze],[.217,.012,gilt],[.247,.002,wire]],12)
 for(let i=0;i<12;i++){
    const a=i*tau/12
    leafRelief(f,(u,v,k)=>[(v+k)*sin(a)+u*cos(a),top+.147+v*.971,(v+k)*cos(a)-u*sin(a)],[0,.062],[0,.236],.041,[gilt,bronze,wire],.002,7,.016)
 }
 f.ring(gilt,0,top-.147,0,.311,.026,half,0,0,24,5)
}
export function lotusPosts(b,f,h=2.723,u=1.387,v=1.303){
 for(let a of pair)for(let d of pair){
    const x=u*a,z=v*d
    turn(b,x,0,z,[[0,.174,0xd3af7b],[.092,.19,0xdcc296],[.114,.199,gilt],[.144,.163,bronze],[.21,.143,teal],
       [.236,.127,malachite],[.257,.141,gilt],[.299,.127,bronze],[.311,.101,cedar],[h-.495,.098,red],
       [h-.469,.113,teal],[h-.334,.123,malachite],[h-.296,.139,gilt],[h-.263,.146,cedar]],14)
    for(let n=0;n<3;n++){
       const w=.218+.066*n
       b.box(n===1?teal:cedar,x,h-.255+.087*n,z,w,.091,w,WOOD,0,n%2?.785:0)
       f.box(gilt,x,h-.224+.087*n,z,w+.009,.011,w+.009,0,0,n%2?.785:0)
    }
    b.rod(cedar,[x,h-.083,z],[x*1.046,h+.225,z*1.046],.108,.064,WOOD,7)
    for(let axis of [0,1]){
       const pt=(r,t,q)=>axis?[x-a*q,h+t,z-d*r]:[x-a*r,h+t,z-d*q]
       b.tube(0x973521,[pt(.031,-.563,0),pt(.177,-.456,0),pt(.244,-.317,0),pt(.516,-.197,0)],.061,9,6,.048,WOOD)
       flourish(f,(i,j,k)=>pt(.119+.558*i,-.483+.233*i+j*.431,.017+.052+k),.016)
    }
    for(let n=0;n<3;n++)f.ring(gilt,x,.365+.031*n,z,.101,.008,half,0,0,16,4)
 }
 for(let d of pair){
    b.box(red,0,h-.111,v*d,u*2+.326,.19,.18,WOOD)
    b.box(red,u*d,h-.111,0,.18,.19,v*2+.327,WOOD)
    for(let a of pair){
       f.box(gilt,0,h-.174,v*d+a*.091,u*2+.164,.027,.016)
       f.box(gilt,u*d+a*.091,h-.174,0,.016,.027,v*2+.164)
    }
    f.frame(0,h-.115,v*d+.103*d,d>0?0:PI,()=>lotusBoss(f,0,0,0,.134))
 }
}
