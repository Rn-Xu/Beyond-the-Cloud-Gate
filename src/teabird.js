// 枝雪 · A tea-spirit in the shape of a rosy-browed long-tailed tit.
// Local +Z is the beak. The body, skull, lids, wings and rectrices have
// separate pivots. The feet grip a ceramic lip and stay still on a bow.
import {T,PI,tau,half,sin,cos,hypot,abs,pow,sqrt,min,max,lerp,clamp,smooth,vec,col,tint,surface,rng,lit,flat,group,Batch,WHITE} from './base'
import {weld,pair,turn,gilt,wire,teal} from './craft'

const coal=0x172334,smoke=0x393248,dark=0x193238,ink=0x263750,aqua=0x369286,
 down=0xffeed2,frost=0xfffbec,peach=0xffc1a5,coral=0xde7643,amber=0xeba538
function shell(b,sections,n=36,cheek=false){
   const g=surface(n,sections.length-1,(u,t,i,k)=>{
     const a=tau*u,[y,w,h,z,c,patch]=sections[k]
     const radius=1+.011*sin(8*a+y*28)+.006*cos(17*a+sin(t*17))
     const pigment=col(c).lerp(col(peach),(1-Math.cos(a*3+t*6))*.033)
     if(patch)pigment.lerp(col(patch),smooth(cos(a),-.417,.558))
     const x=sin(a)*w*radius
     if(cheek){
        const d=((y+.009)/.021)**2+((abs(x)-.077)/.037)**2
        pigment.lerp(col(0xf39476),.82*Math.exp(-d)*smooth(cos(a),.04,.56))
        pigment.lerp(col(0x804026),.458*Math.exp(-((y-.028)**2/.00064+(abs(x)-.067)**2/.0005))*smooth(cos(a),.34,.75))
     }
     return [x,y,cos(a)*h*radius+z,u,t,pigment]
   })
   b.add(weld(g,n),WHITE)
}
// A folded vane tapered towards the tip. The rachis follows its own arc.
function plume(b,P,Q,N,bend,W,base,edge,tip,n=8,rachis=false){
   const origin=vec(...P),end=vec(...Q),drift=vec(...bend),normal=vec(...N).normalize()
   const tangent=end.clone().sub(origin),lateral=normal.clone().cross(tangent).normalize()
   const path=t=>origin.clone().lerp(end,t).addScaledVector(drift,sin(t*PI))
   const profile=surface(4,n,(u,t,i,j)=>{
      const s=u*2-1,z=path(t)
      const fine=pow(max(.001,sin(PI*t)),.486)
      const width=.031+fine*(.676+.546*t)
      const nick=j>2&&i===0&&j%3===1?.826:1
      z.addScaledVector(lateral,s*width*W*nick)
      z.addScaledVector(normal,width*(.212-abs(s)*.193)*W)
      const light=col(base).lerp(col(edge),smooth(abs(s),.13,1)*.593)
      light.lerp(col(tip),smooth(t,.726,1))
      return [...z.toArray(),u,t,light.multiplyScalar(.738+.371*t)]
   },true)
   b.add(profile,WHITE)
   if(rachis){
      const mid=Array.from({length:7},(_,i)=>{
         const t=.017+.152*i
         return path(t).addScaledVector(normal,.224*W*pow(sin(PI*t),.49))
      })
      b.tube(edge,mid,W*.046,7,4,W*.017)
   }
}
function eye(p,d,body,shiny,spec){
   // The clear ring sits in a recessed honey-coloured orbital rim.
   const socket=group(p,.0667*d,.019,.0861)
   socket.scale.set(1.022,1.022,.827)
   socket.rotation.y=.612*d
   const f=new Batch(),b=new Batch(),glow=new Batch()
   f.egg(0xffb38c,0,-.014,.001,.029,.018,.008,0,16)
   f.egg(0x4b2316,0,0,-.001,.022,.023,.013,0,20)
   f.ring(0xe69748,0,.002,.006,.019,.0026,0,0,0,22,6)
   f.tube(0xf48f4b,[[-.021,.012,.006],[-.012,.024,.007],[.007,.026,.005],[.02,.016,.002]],.0038,13,7,.0022)
   f.draw(socket,body)
   const lid=group(socket),orb=group(lid)
   b.egg(0x271317,0,0,.007,.0196,.0206,.0146,0,22)
   b.egg(0x6d3c18,.0009,-.002,.0152,.0178,.017,.0076,0,21)
   b.egg(0x080e19,0,.002,.0176,.0157,.016,.0059,0,19)
   b.draw(orb,shiny)
   glow.egg(WHITE,-.006,.0096,.023,.0052,.0052,.0027,0,8)
   glow.egg(0xffffcc,.0061,-.0061,.0237,.0021,.0021,.0012,0,7)
   glow.draw(orb,spec)
   return lid
}
function skull(parent,body,shiny,spec){
   const pivot=group(parent,0,.076,.065)
   const b=new Batch()
   shell(b,[[-.068,.002,.001,.013,0xe7b283],[-.059,.073,.069,.014,0xf0c6a0],[-.041,.104,.094,.012,0xffebd2],[-.023,.119,.111,.006,0xffdfbd],
      [-.009,.125,.116,0,0xffebcf],[.006,.128,.118,-.001,down],[.022,.127,.118,-.002,down],[.048,.119,.114,-.008,frost],[.073,.106,.104,-.014,down],[.094,.084,.078,-.016,frost],
      [.111,.056,.055,-.017,frost],[.12,.018,.027,-.017,frost],[.122,.001,.001,-.017,frost]],60,true)
   const eyes=[]
   for(let d of pair){
      eyes.push(eye(pivot,d,body,shiny,spec))
      // Cheek and ear-coverts are combed towards the back of the head.
      for(let i=0;i<18;i++){
         const t=i/17,y=-.042+t*.118,w=.095+.018*sin(PI*t)
         const cheek=i<7,black=i>11
         const a=[d*w*.833,y,.069-.017*t],z=[d*w*1.117,y-.033+.015*sin(i*3.83),-.057-.038*t-.017*cos(i*5.41)]
         plume(b,a,z,[d,.15,.026],[d*.033,-.004,.001],.015,
            cheek?0xffd9af:black?ink:down,cheek?0xffdab5:black?coal:frost,
            black?0x627779:cheek?0xffedc2:down,8)
      }
      for(let i=0;i<5;i++){
         const t=i/4
         plume(b,[d*(.057-.017*t),.058+t*.021,.061],[d*(.107-.025*t),.074+t*.041,-.127-.006*sin(i*5.12)],
            [d,.83,.06],[d*(.042-.013*t),.024,.005],.016,i===0?0x9b4134:i<3?dark:aqua,
            i===0?0xffb557:0x319b8a,i===0?coral:wire,11,i%2===0)
      }
      for(let i=0;i<4;i++){
         const u=i/3
         plume(b,[d*(.012+.011*i),.084,.033],[d*(.012+u*.04),.146-.026*u,-.148+.029*u],
            [d*.06,1,.36],[.004*d,.024,.012],.019,frost,i%2?peach:down,frost,8)
      }
   }
   const bill=(y,z,w,h,drop,bottom=false)=>{
      const g=surface(14,6,(u,t)=>{
          const a=tau*u,curve=(1-t)**.74+.013
          return [w*sin(a)*curve,y+h*cos(a)*curve-t**2*drop,z+.052*t,u,t,
             col(bottom?0xa54d20:0x4c3232).lerp(col(bottom?0xf0a141:0xd77535),.411*t+.392*max(0,cos(a)))]
      })
      b.add(weld(g,14),WHITE)
   }
   bill(-.003,.102,.017,.008,.004,true)
   bill(.006,.103,.02,.011,.009)
   for(let d of pair)b.egg(0x341b23,d*.007,.013,.124,.0023,.0019,.0042,0,7,.31)
   b.draw(pivot,body)
   return {pivot,eyes}
}
function foldedWing(core,d,mat){
   const root=group(core,d*.104,.063,-.029)
   const f=new Batch()
   f.egg(0x325757,d*.019,-.043,-.017,.038,.081,.093,0,21,-.396)
   // Dark primary tips, pale secondaries, and two arcs of golden coverts.
   for(let i=0;i<11;i++){
      let k=i/10
      plume(f,[d*(.013+.022*k),-.013,-.066+.118*k],
        [d*(-.024+.04*k),-.095-.092*k,-.232+.124*k],[d,.16,.09],
        [d*.05,-.016,.005],.0256,k<.4?coal:ink,i%2?0x588886:0x476770,i%3?0xf9dbbb:0x76bfb1,11,true)
   }
   for(let n=0;n<3;n++){
      for(let i=0;i<8-n;i++){
         const t=i/(7-n),base=.016-.049*n
         plume(f,[d*(.037+.005*n),base-.014*t,-.067+.114*t],
            [d*(.034+.017*sin(PI*t)),-.077-.034*n-.063*t,-.137+.149*t],
            [d,.19,.11],[d*.032,.001,.004],.022,n===1?0x72342a:n===0?teal:0x1c5a61,
            n===1?coral:0x438579,n===1?wire:n===0?down:0x87ae98,7)
      }
   }
   f.draw(root,mat)
   return root
}
export function snowfinch(){
   const root=group(),core=group(root,0,.186,0)
   root.name='盏中雀 · 枝雪'
   const mat=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:9,specular:0x0c0808})
   const glossy=lit(WHITE,{vertexColors:true,shininess:72,specular:0x75573a})
   const point=flat(WHITE,{vertexColors:true})
   const r=new Batch()
   for(let d of pair){
     const a=d*.053
     r.tube(0x935431,[[d*.04,.091,-.033],[a,.038,-.027],[a,.019,.006]],.009,7,6,.0065)
     for(let i=-1;i<=1;i++){
        r.tube(0xa2653b,[[a,.022,.002],[a+i*.013,.011,.024],[a+i*.022,-.002,.036-.008*abs(i)]],.0058,7,6,.003)
     }
     r.tube(0x875035,[[a,.017,.008],[a,.009,-.022],[a,.001,-.029]],.0051,6,6,.003)
   }
   r.draw(root,mat)
   const b=new Batch()
   shell(b,[[-.145,.002,.002,.012,0xb18365],[-.135,.053,.069,.008,0xe2a66e,peach],[-.117,.091,.102,.007,0xd89063,0xf3bf94],
     [-.093,.119,.122,-.004,0xa38279,0xffebca],[-.051,.139,.149,-.016,0x4c645e,down],
     [-.011,.141,.171,-.024,0x194a4a,frost],[.027,.133,.164,-.019,0x19404b,frost],
     [.071,.109,.142,-.011,0x22464e,frost],[.097,.074,.116,-.023,0x274545,down],[.111,.001,.002,-.025,0x394b45]],38)
   // Soft downward breast feathers preserve the plump silhouette under the chin.
   for(let i=-7;i<=7;i++){
      const t=i/7
      plume(b,[.076*t,.058,.106-.052*t*t],[.106*t,-.039-.033*(1-t*t)-.016*cos(i*5.921),.098-.031*t*t],[.5*t,0,1],
           [.009*t,-.003,.031],.017,i%2?down:frost,0xffedd1,frost,6)
   }
   // A little return token sits in the down.
   b.tube(0xa74126,[[-.102,.062,.044],[-.067,.029,.132],[0,.017,.155],[.067,.029,.132],[.102,.062,.044]],.004,16,7)
   b.ring(0xffb63c,0,.004,.165,.011,.003,0,0,0,17,6)
   b.egg(0xffb43d,0,-.019,.167,.022,.024,.011,0,13)
   b.egg(0x149780,0,-.018,.177,.017,.018,.007,0,13)
   b.egg(0xffebb1,-.006,-.011,.184,.003,.004,.0015,0,7)
   b.draw(core,mat)
   const tail=group(core,0,-.019,-.137),v=new Batch()
   for(let i=-4;i<=4;i++){
      const t=i/4,d=abs(t)
      plume(v,[.046*t,0,0],[.117*t,-.05-.051*d,-.447+.163*d],
        [0,1,.1],[.012*t,.013,.032],.029,d>.7?frost:coal,d>.7?peach:0x328a86,d>.7?frost:0x96e3ba,16,true)
   }
   v.draw(tail,mat)
   const wings=pair.map(d=>foldedWing(core,d,mat))
   const head=skull(core,mat,glossy,point)
   function pose(t,sip=0,flap=0,facing=0){
      const breath=.5+.5*sin(4.386*t)
      const bob=smooth(cos(1.218*t),.863,.986)
      const blink=1-.959*max(smooth(cos(t*2.389),.975,.999),sip*.841)
      for(let a of head.eyes)a.scale.y=blink
      core.position.y=.186+.004*breath-.039*sip
      core.rotation.x=.036*breath+.057*bob+.372*sip
      head.pivot.rotation.set(.081*sin(t*2.17)+.039*bob+.473*sip,
        (.171*sin(2.437*t)+.223*sin(5*t)*bob+facing)*(1-sip),.184*sin(1.365*t)*(1-sip),'YXZ')
      tail.rotation.set(.111+.068*sin(4.38*t)+.36*bob+.356*sip,.061*sin(t*2.892),.047*cos(t*4.295))
      for(let i=0;i<2;i++){
          const d=pair[i],u=flap*(.51+.474*sin(t*28.461))
          wings[i].rotation.set(-.12*flap,-d*(.075*breath+.9*flap),d*(.016+.083*bob+.384*flap+1.34*u),'ZYX')
      }
   }
   pose(0)
   return {root,core,head,wings,tail,pose}
}
