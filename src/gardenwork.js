import {T,PI,tau,half,sin,cos,abs,hypot,min,max,sqrt,lerp,smooth,vec,col,group,mesh,tint,surface,Batch,PAVE,WOOD,TILE,GLAZE,WHITE} from './base'
import {pair,gilt,wire,bronze,teal,turn,fine,leafRelief,lotusBoss,flourish,jewel} from './craft'
import {silkLamp} from './reedhouse'
import {canopyRoof,lotusPosts} from './lotusroof'
import {cushion,scroll,book,vessel} from './studio'

const cinnabar=0xcf4726,red=0xbd351b,brick=0x773024,cherry=0xffb776,
 ink=0x12383f,jade=0x2c9185,ivory=0xffebbf,earth=0x875534,pine=0x263830,reed=0xd9ac5e

// The threshold is level with the earth. Each reveal is built to the
// boundary of the round opening. The ground remains the walking surface.
export function moonPass({b,s,f,l}){
  const W=2.613,H=2.953,y=1.183,R=1.462
  const edge=(u,t,d,z)=>{
     const start=Math.acos(-y/R)
     const a=(2*u-1)*start,r=R+t*(min(W/abs(sin(a)),(cos(a)>0?H-y:-y)/cos(a))-R)
     return [r*sin(a),y+cos(a)*r,z*d]
  }
  for(let d of pair){
    b.add(surface(96,2,(u,v)=>[...edge(u,v,d,.146),u,v],d<0),0xf4deaf)
    const P=(u,r,z)=>edge(u,r,d,z)
    for(let x of pair){
       if(d>0){
       b.box(0xe1c48b,2.529*x,1.344,0,.171,3.096,.378,PAVE)
       b.box(0xa99a7b,1.808*x,-.143,0,1.603,.313,.333,PAVE)
       b.box(0x425856,2.563*x,.237,0,.25,.634,.484)
       f.box(0xd5914d,2.563*x,.551,0,.266,.042,.498)
       }
       f.box(0x275e56,2.115*x,.191,.179*d,.917,.391,.062)
       for(let i=0;i<3;i++)f.box(0x929568,(1.809+i*.28)*x,.192,.221*d,.241,.213,.024)
       for(let j of pair)f.box(0x2b3934,2.077*x,.201+j*.174,.245*d,.968,.042,.071)
       f.frame(1.961*x,1.45,.151*d,d>0?0:PI,f=>{
          // Incised hexagonal blind window with paired green jade swallows.
          for(let j of pair){
            f.box(0x305968,j*.309,0,.031,.056,.612,.086)
            for(let a of pair)f.box(0x305968,j*.154,a*.416,.031,.436,.055,.084,0,0,0,j*a*-.681)
          }
          for(let j of [-1,0,1]){
            f.box(gilt,j*.16,0,.043,.017,.962-abs(j)*.226,.028)
            f.box(teal,0,j*.195,.051,.59,.018,.039)
          }
          for(let j of pair)for(let a of pair)leafRelief(f,(u,v,h)=>[u,v,.068+h],[0,0],[j*.197,.257*a],.041,[teal,ink,gilt],.046,6,.031)
          jewel(f,0,0,.073,.05,jade)
       })
    }
    const path=Array.from({length:58},(_,i)=>P(i/57,0,.153))
    b.tube(0x365465,path,.112,63,8,.112)
    for(let x of [-.043,.054]){
      f.tube(x<0?wire:0xcb8553,path.map(([X,Y,Z])=>[X*(1+x),y+(Y-y)*(1+x),Z+d*.089]),.016,61,6,.016)
    }
    for(let j=0;j<=24;j++){
       const [X,Y,Z]=P((j+.5)/25,0,.266)
       f.box(j%2?gilt:0x63c2b4,X,Y,Z,.051,.051,.023,0,0,0,PI/4)
    }
    if(d>0)b.box(earth,0,2.936,0,5.397,.231,.431,WOOD)
    f.box(teal,0,2.937,.231*d,5.315,.118,.034)
    for(let j=-3;j<=3;j++)f.frame(j*.745,2.94,d*.255,d>0?0:PI,f=>lotusBoss(f,0,0,0,.1))
    const roof=(u,v,offset=0)=>[(u-.5)*5.915,3.086+.31*v**1.36+.264*(2*u-1)**8+offset,d*.573*(1-v)]
    s.add(surface(37,5,(u,v)=>[...roof(u,v),u*2.771,v],d<0),0x81a8b7,TILE)
    s.add(surface(37,1,(u,v)=>roof(u,0,-v*.109),d>0),ink)
    s.add(surface(37,4,(u,v)=>roof(u,v,-.109),d>0),0x8e391b,WOOD)
    for(let j=0;j<=32;j++){
       const x=j/32,p=roof(x,0,.016)
       f.tube(j%2?0x234859:0x3a5861,[0,.31,.63,.98].map(v=>roof(x,v,.011)),.043,5,6,.039)
       f.rod(ink,p,[p[0],p[1],p[2]+.054*d],.052,.049,0,9)
       f.rod(gilt,[p[0],p[1],p[2]+.054*d],[p[0],p[1],p[2]+.06*d],.029,.031,0,7)
    }
    for(let x of pair){
       b.box(brick,d*2.526,2.467,x*.292,.078,.078,.61,WOOD)
       silkLamp(b,f,l,d*2.521,2.13,x*.531,.127)
    }
  }
  const path=Array.from({length:28},(_,i)=>[(i/27-.5)*6.014,3.424+.289*(i/13.5-1)**8,0])
  b.tube(0x28424a,path,.081,32,8,.077)
  f.tube(gilt,path.map(([x,y,z])=>[x,y+.078,z]),.014,32,5,.014)
  b.add(surface(56,1,(u,v)=>edge(u,0,1,(v-.5)*.301)),teal)
}
export const span=4.78
export function arcBridge({b,s,f,l}){
  const curve=x=>.131+.961*(1-x*x)**1.197
  for(let k=0;k<38;k++){
     const a=k/19-1,q=(k+1)/19-1
     const y=curve(a),z=curve(q)
     const x=(a+q)*span/2,r=Math.atan2(z-y,(q-a)*span)
     const W=hypot((q-a)*span,z-y),Y=.5*(y+z)
     s.box(k%2?0xf5a069:0xe99059,x,Y-.083,0,W+.001,.167,2.277,WOOD,0,0,r,.283,1.644)
     for(let d of pair){
        f.cyl(brick,x,Y+.006,d*.862,.027,.015,.031,0,7)
        f.box(rose(k),x,Y-.097,1.148*d,W-.018,.157,.022,0,0,0,r)
     }
  }
  function rose(i){return i%2?0x803721:0xc25a2b}
  for(let d of pair){
    const z=d*1.066
    s.box(0xb7b59b,d*(span-.173),-.109,0,.349,.323,2.417,PAVE)
    s.box(0x83776b,d*(span-.089),-.221,0,.593,.406,2.232,PAVE)
    for(let x of [-.886,-.467,0,.467,.886]){
        const h=curve(x)-.217
        b.cyl(brick,x*span,.5*h-.384,z,.115,h+.779,.113,WOOD,10)
        f.cyl(teal,x*span,h-.156,z,.136,.139,.152,0,10)
        f.cyl(gilt,x*span,h-.217,z,.139,.029,.14,0,10)
    }
    const line=(dy,p=0)=>Array.from({length:25},(_,i)=>[span*(i/12-1),curve(i/12-1)+dy,z+d*p])
    for(let dy of [-.237,.343,.876]){
       const r=dy<0?.135:dy<.4?.051:.068
       b.tube(dy<0?brick:red,line(dy),r,28,8,r,WOOD)
       f.tube(dy<0?teal:gilt,line(dy+.023,r-.001),.018,27,5,.018)
    }
    for(let i=0;i<=8;i++){
       const a=i/4-1,x=span*a,y=curve(a)
       turn(b,x,y,z,[[-.093,.099,brick],[.067,.109,ink],[.136,.106,teal],[.162,.094,gilt],[.179,.066,cinnabar],
        [.794,.059,red],[.816,.084,gilt],[.912,.084,brick],[.975,.096,teal],[1,.081,gilt]],10)
       if(i===0||i===8){
          f.cyl(ink,x,y+1.041,z,.151,.071,.161,0,8)
          l.cyl(0xffd579,x,y+1.229,z,.117,.279,.111,0,8)
          for(let j=0;j<6;j++){
             const A=j*tau/6
             f.cyl(earth,x+.116*sin(A),y+1.228,z+.116*cos(A),.013,.337,.013,0,5)
          }
          turn(f,x,y+1.362,z,[[0,.151,teal],[.021,.19,gilt],[.083,.122,ink],[.191,.037,jade],[.235,.053,gilt],[.281,0,wire]],8)
       }else f.egg(0xffb54b,x,y+1.051,z,.083,.109,.083)
       if(i===8)continue
       for(let q=0;q<=4;q++){
          const t=a+(q+.54)/20
          f.cyl(q===2?teal:red,t*span,curve(t)+.61,z,.017,.549,.021,0,6)
       }
       const h=.125+a
       f.frame(h*span,curve(h)+.611,z,d>0?0:PI,f=>{
          f.box(brick,0,0,.029,.316,.316,.059,0,0,0,.7854)
          f.box(gilt,0,0,.066,.26,.26,.021,0,0,0,.7854)
          f.box(jade,0,0,.083,.227,.227,.016,0,0,0,.7854)
          lotusBoss(f,0,0,.096,.092)
       })
    }
  }
}

// A small armillary, scaled to read at eye level inside the pavilion.
// The equatorial ring is marked every ten degrees.
export function armillary(f,l,y=.71){
   const r=.486
   turn(f,0,y,0,[[-.084,.386,bronze],[.024,.361,teal],[.06,.389,gilt],[.093,.367,ink],[.125,.226,jade],
    [.188,.191,bronze],[.269,.111,gilt],[.481,.086,bronze],[.541,.176,wire],[.563,.179,bronze]],20)
   const H=y+.623
   for(let d of pair){
     f.tube(0xc58234,[[d*.26,y+.071,0],[d*.48,y+.176,0],[d*.57,H-.116,0],[d*.58,H+.061,0]],.07,13,8,.046)
     f.egg(gilt,d*.58,H+.061,0,.071,.059,.072)
     f.ring(0xea9444,0,H+.037*d,0,.587,.021,half,0,0,47,7)
   }
   f.cyl(ink,0,H,0,.586,.062,.586,0,48)
   for(let i=0;i<36;i++){
     const a=tau*i/36
     f.box(i%3===0?wire:0xc38656,.549*sin(a),H+.036,.549*cos(a),.012,.007,i%3===0?.098:.064,0,0,a)
     if(i%3===0)f.egg(gilt,.597*sin(a),H,.597*cos(a),.031,.027,.031,0,9)
   }
   f.ring(0xe4a952,0,H+.036,0,r,.029,0,.37,.146,47,6)
   f.ring(teal,0,H+.036,0,r*.876,.026,.38,half+.37,0,47,7)
   f.ring(wire,0,H+.036,0,r*.811,.011,.51,.43,.048,44,5)
   f.ring(gilt,0,H+.036,0,r*.619,.017,-.931,.83,0,38,5)
   const through=u=>[.217*u,H+.036+.439*u,-.134*u]
   f.rod(0xe8a753,through(-1.166),through(1.225),.016,.016,0,9)
   for(let d of pair)f.egg(teal,...through(1.076*d),.054,.056,.052,GLAZE,11)
   for(let i=0;i<12;i++){
     const a=tau*i/12
     f.egg(i%3?0xc78039:jade,r*sin(a)*.932,H+.036+cos(a)*r,-r*sin(a)*.361,.036,.035,.032,0,8)
   }
   l.egg(0xffeb97,0,H+.131,0,.127,.132,.127,0,18)
   l.egg(0x9eeed1,.206,H+.265,-.061,.041,.041,.041,0,11)
   l.egg(0xff8757,-.277,H+.239,.238,.042,.046,.042,0,12)
}
export function stars({b,s,f,l}){
   s.cyl(0xb0a68a,0,-.102,0,2.375,.424,2.38,PAVE,24)
   s.cyl(0xf6d996,0,.107,0,2.389,.032,2.391,0,24)
   s.cyl(0x74786f,0,.152,0,2.169,.11,2.183,PAVE,24)
   s.cyl(0xd8b784,0,.218,0,2.222,.067,2.227,PAVE,24)
   for(let d of [2.15,1.995,1.675,1.088,.845])f.ring(d>1.69?bronze:gilt,0,.245,0,d,.017,half,0,0,48,5)
   b.frame(0,.25,0,0,b=>fine(b,f=>lotusPosts(b,f,2.638,1.346,1.346)))
   canopyRoof(s,f,3.01,2.637,1.496,8,.154,b.compact)
   for(let d of pair){
      silkLamp(b,f,l,d*1.708,2.477,0,.186)
      b.box(brick,d*1.509,2.828,0,.621,.094,.14,WOOD)
      f.frame(.896*d,.257,.193,0,f=>cushion(f,.301,d===1?0xd45439:teal))
   }
   for(let i=0;i<12;i++){
      const a=tau*i/12
      f.frame(1.856*sin(a),.258,1.856*cos(a),a,f=>{
         f.box(ink,0,0,0,.18,.019,.18,0,0,PI/4)
         f.box(jade,0,.009,0,.128,.016,.128,0,0,PI/4)
         f.egg(gilt,0,.015,0,.052,.017,.054,0,7)
      })
   }
   turn(b,0,.251,0,[[0,.53,ink],[.039,.519,teal],[.081,.546,gilt],[.11,.493,bronze],[.142,.419,red],
    [.274,.34,brick],[.319,.412,gilt],[.361,.458,teal],[.413,.556,ink],[.441,.567,gilt],[.453,0,brick]],16)
}
// Eight-sided stone pagoda. Its windows are individual carved open frames.
export function shrineLight({b,s,f,l}){
   const ashes=0x758886,grey=0xb9b596
   turn(b,0,0,0,[[-.326,.382,ashes],[.081,.397,grey],[.117,.38,ivory],[.136,.299,ink],[.163,.296,teal],
      [.208,.214,gilt],[.234,.166,grey],[.286,.129,ashes],[.703,.144,grey],[.743,.229,ink],
      [.789,.239,gilt],[.864,.356,teal],[.912,.358,ink],[.945,.334,grey],[.971,.356,ivory]],8)
   l.cyl(0xffce73,0,1.237,0,.208,.523,.205,0,8)
   l.cyl(0xffeca1,0,1.234,0,.21,.251,.21,0,8)
   for(let i=0;i<8;i++){
     const a=i*tau/8
     b.cyl(ink,.274*sin(a),1.244,.274*cos(a),.038,.586,.032,0,7)
     f.frame(0,0,0,a+PI/8,f=>{
        for(let d of pair)for(let u of pair){
           const dy=d*(.262)
           f.rod(teal,[0,1.232+dy,.254],[u*.086,1.232+dy*.431,.254],.012,.013,0,5)
        }
        f.box(0xca8c39,0,1.242,.254,.099,.099,.022,0,0,0,.7854)
        jewel(f,0,1.242,.269,.034,jade)
     })
   }
   turn(b,0,1.502,0,[[0,.317,ink],[.031,.366,gilt],[.063,.419,teal],[.153,.271,ink],[.318,.082,teal],
    [.359,.096,gilt],[.403,.046,bronze],[.472,.079,teal],[.551,.049,gilt],[.609,.004,wire]],8)
   for(let i=0;i<8;i++){
     let a=i*tau/8
     f.tube(gilt,[[.453,1.629],[.413,1.58],[.268,1.667],[.082,1.828]].map(([r,y])=>[r*sin(a),y,r*cos(a)]),.022,7,5,.017)
   }
}
// Lotus spring. The bowl, the water, and the raised flowers have separate profiles.
export function stoneSpring({b,s,f,l}){
   turn(b,0,0,0,[[-.313,.57,ink],[.084,.622,0x7e8073],[.138,.531,teal],[.162,.41,gilt],
    [.254,.359,bronze],[.329,.424,teal],[.367,.543,gilt],[.411,.694,ink],[.536,.923,0x28726e],[.69,.984,0xa3baa3],
    [.783,1.033,ink],[.816,1.032,gilt],[.842,1.008,wire],[.841,.941,teal],[.812,.933,jade],[.526,.71,teal],[.394,0,ink]],40)
   f.cyl(0x42b6a9,0,.724,0,.889,.023,.889,GLAZE,40)
   for(let i=0;i<21;i++){
     const a=tau*i/21
     leafRelief(f,(u,v,h)=>{
        const r=.598+.429*v+h+.107*sin(PI*v),w=a+u
        return [sin(w)*r,.366+.412*v,cos(w)*r]
     },[0,0],[0,1],.128,[0x508579,ink,0xe3b864],0,8,.038)
     if(i%3===0){
        f.frame(.579*sin(a),.741,.579*cos(a),a,f=>{
           f.egg(i%2?0x2a7050:0x5a9846,0,.024,0,.159,.017,.214,0,13,-.113)
           for(let t=0;t<7;t++){
              const q=t*tau/7
              f.egg(t%2?0xe97982:0xffb5bb,.067*sin(q),.096,.067*cos(q),.054,.022,.111,0,8,-.622,q)
           }
           f.egg(gilt,0,.125,0,.048,.032,.048)
        })
     }
   }
   turn(b,0,.721,0,[[0,.229,ink],[.047,.216,jade],[.098,.129,gilt],[.148,.085,teal],[.404,.056,teal],[.461,.161,bronze],
    [.533,.223,teal],[.55,.23,wire],[.557,.159,jade],[.562,0,ink]],20)
   for(let k=0;k<3;k++)for(let i=0;i<8;i++){
      const a=tau*i/8+.371*k
      leafRelief(f,(u,v,h)=>{
         const r=.057+(1-.13*k)*(.344*v+.092*sin(PI*v))+h
         return [r*sin(a)+u*cos(a),1.104+.127*v+.106*k*v+.059*k,r*cos(a)-u*sin(a)]
      },[0,0],[0,1],.119,[k===0?0xb23d60:0xff8292,0xad3954,0xffce8a],0,8,.026)
   }
   l.egg(0xffdd8a,0,1.467,0,.122,.163,.122,0,21)
   for(let j=0;j<6;j++){
      const a=j*tau/6
      f.tube(0x90e6dc,[[.063,1.258],[.264,1.317],[.41,1.168],[.471,.724]].map(([r,y])=>[sin(a)*r,y,cos(a)*r]),.012,13,5,.025,GLAZE)
   }
}
