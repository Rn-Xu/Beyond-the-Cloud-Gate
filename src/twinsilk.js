// Pair of narrow hanging silks seen through the moon window. Drawn into
// the same sized texture as the ordinary teaching scrolls. All brushwork
// is local, deterministic and done once, before play.
import {tau,PI,cos,sin,max,min,sqrt,abs,lerp,pow,rng,clamp,smooth} from './base'
export function pairedSilk(c,title,east){
 const light=east>0,rand=rng(light?27963:356)
 const ink=light?'#203233':'#102635',rice=light?'#edd9ac':'#e2d4ae',gold=light?'#a5743d':'#ccc294'
 const path=(a,color,line=0)=>{
    c.beginPath()
    for(const t of a)c.lineTo(t[0],t[1])
    if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 const dot=(x,y,r,color,ry=r)=>{
    c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fillStyle=color;c.fill()
 }
 const wash=(x,y,w,h,C)=>{
    const g=c.createLinearGradient(x,y,x,y+h)
    for(let [u,q] of C)g.addColorStop(u,q)
    c.fillStyle=g;c.fillRect(x,y,w,h)
 }
 const line=(a,b,w,C)=>path([a,b],C,w)
 const lens=(x,y,r,c0,c1)=>{
    const g=c.createRadialGradient(x,y,.03*r,x,y,r)
    g.addColorStop(0,c0);g.addColorStop(1,c1);dot(x,y,r,g)
 }
 c.save();c.lineJoin=c.lineCap='round'
 c.fillStyle=light?'#4d624e':'#3a5261';c.fillRect(1,1,510,1022)
 c.lineWidth=1
 // Two-colour woven diamonds return on the two vertical borders.
 for(let d of [-1,1])for(let k=0;k<32;k++){
    const x=256+d*241,y=k*32+15
    path([[x,y-13],[x+10,y],[x,y+13],[x-10,y],[x,y-13]],'#e1b67876',1.6)
    dot(x,y,2.6,'#bd974d')
 }
 for(let [p,t]of [[26,'#dda665'],[29,'#242d2b'],[32,'#f0db9b']]){
    c.strokeStyle=t;c.lineWidth=3;c.strokeRect(p,p,512-2*p,1024-2*p)
 }
 c.beginPath();c.rect(33,33,446,958);c.clip()
 const sky=light?[[0,'#b8b297'],[.17,'#efd1a0'],[.43,'#ffe2ae'],[.72,'#efc17f'],[1,'#bf946e']]:
   [[0,'#172e4a'],[.265,'#335372'],[.51,'#81a9b0'],[.68,'#e1c49b'],[1,'#97775e']]
 wash(31,33,451,965,sky)
 const sun=light?[333,316,65]:[159,263,79]
 const [X,Y,R]=sun
 lens(X,Y,R*2.18,light?'#fff3bb90':'#f9e3a59b','#ffe4af00')
 dot(X,Y,R,light?'#c44226':'#f8ebc8')
 if(!light){
   c.save();c.beginPath();c.arc(X,Y,R,0,tau);c.clip()
   for(let i=0;i<52;i++){
      dot(X+rand(-76,76),Y+rand(-73,74),rand(3,14),'#86624712')
   }
   c.restore()
   for(let i=0;i<110;i++){
      const x=rand(36,476),y=rand(40,388)
      if(x>309&&y<359||(x-X)**2+(y-Y)**2<8320)continue
      dot(x,y,rand(.37,1.47),'#fff7d3ad')
   }
   // A thin five-point path in the northern sky.
   const arc=[[86,184],[118,115],[167,140],[223,94],[278,121]]
   path(arc,'#f5d69896',1.3)
   for(let [x,y]of arc){
      lens(x,y,14,'#ffe49499','#ffc87200')
      dot(x,y,3.4,'#fff3b2');line([x-7,y],[x+7,y],1,'#ffeb9a');line([x,y-8],[x,y+8],1,'#ffe69b')
   }
 }
 for(let i=0;i<14;i++){
    const x=rand(-105,300),y=Y+rand(-67,198)
    line([x,y],[x+rand(73,260),y+rand(-5,.5)],rand(1,3),light?'#fff3d853':'#fff4dd38')
 }
 function mountain(level,peaks,col,veins,high){
    // Each summit has a different shoulder. The longest washes follow
    // the cliff face and end in mist, leaving unpainted intervals.
    const p=[]
    const top=x=>{
       let y=level
       for(let [center,height,half]of peaks){
          const t=clamp(abs((x-center)/half))
          y=min(y,level-height*(1-t**1.465)**2)
       }
       return y+8*sin(x*.089+level)+4*cos(x*.247)+2*sin(x*.674+1.35)
    }
    for(let x=28;x<490;x+=2)p.push([x,top(x)+rand(-3,3)])
    p.push([489,1000],[27,1000]);path(p,col)
    c.save();c.clip()
    for(let i=0;i<95;i++){
       const x=rand(23,490),y=top(x)-2,r=rand(12,high)
       const bias=x>223?1:-1
       path([[x,y],[x+rand(1,9),y+6],[x+8*bias,y+.24*r],[x+26*bias,y+r*.77],[x+32*bias,y+r],[x+10*bias,y+.51*r]],veins)
       if(i%2===0)line([x-2,y],[x+7*bias,y+r],rand(1,3),'#efd8a328')
       if(i%4===0)for(let j=0;j<4;j++)dot(x+rand(-12,9),y+rand(0,20),rand(.92,2.86),'#1c263333')
    }
    c.restore()
 }
 const mist=(y,n,offset=0)=>{
   const haze=light?'#eed9ac':'#e2e5c6'
   wash(33,y,449,n,[[0,haze+'00'],[.76,haze+'a8'],[1,haze+'22']])
   for(let j=0;j<22;j++){
     const x=rand(-78,411),h=y+rand(.27,.96)*n,w=rand(30,195)
     path([[x,h],[x+w*.43,h+rand(-3,2)],[x+w,h-1.4],[x+w*.37,h+rand(1,7)]],haze+'7e')
   }
 }
 mountain(551,light?[[101,127,82],[214,68,81],[393,121,91],[472,189,87]]:
    [[28,204,77],[170,116,103],[285,189,78],[422,107,113]],light?'#ac9573':'#607f8b','#51444544',135)
 mist(434,161)
 mountain(712,light?[[21,283,122],[159,168,141],[287,115,73],[438,247,108]]:
   [[32,175,120],[128,127,70],[339,296,121],[461,166,90]],light?'#77836f':'#3f6169','#192e3b48',181)
 mist(567,176)
 if(light){
    for(let k=0;k<14;k++){
       let x=412+rand(1,15),y=512+rand(-4,32)
       path([[x,y],[x-12,y+47],[x-26,646],[x-47,719]],'#fff3ceaf',rand(1,3.6))
    }
 }
 mountain(890,light?[[462,243,107],[178,87,176],[29,209,130]]:
     [[66,192,153],[228,165,96],[355,49,170],[499,156,111]],light?'#435855':'#213f4a','#0a1f2c95',245)
 mist(706,194)
 // Cinnabar and ivory cranes pass over the rising sun. Wings have
 // separate primary strokes. Dark ink gathers on their folded tips.
 function crane(x,y,k,yaw){
   c.save();c.translate(x,y);c.rotate(yaw);c.scale(k,k)
   const white='#fff7dc'
   path([[-17,-2],[-52,-31],[-70,-52],[-36,-45],[-4,-9],[9,1]],'#3d3830')
   path([[-15,-1],[-53,-40],[-34,-33],[11,1]],white)
   line([-23,1],[-76,4],1.8,ink);line([-24,5],[-68,12],1.39,ink)
   path([[-49,2],[-19,-8],[12,-4],[23,-2],[4,8],[-28,8]],ink)
   path([[-34,4],[-21,-6],[14,-4],[21,-2],[2,6],[-25,5]],white)
   path([[10,2],[-7,-12],[-18,-41],[-3,-63],[20,-99],[23,-77],[8,-41],[15,-14]],'#22272b')
   for(let i=0;i<7;i++)line([5,-42+i*3],[4+i*5,-97+i*4.7],3,ink)
   path([[8,2],[-9,-14],[-16,-39],[2,-64],[6,-54],[13,-58],[15,-37],[17,-12]],white)
   for(let i=0;i<5;i++)line([-9+4*i,-32],[6+2*i,-58+i*4],1.1,'#cab593')
   path([[17,-1],[42,-10],[54,-13],[60,-11]],ink,4)
   path([[17,1],[42,-7],[49,-10]],white,2.28)
   line([59,-12],[77,-12],1.5,ink);dot(56,-13,4,ink);dot(57,-16,3,'#c8341d',1.8)
   c.restore()
 }
 function pine(x,y,S,dir){
   c.save();c.translate(x,y);c.scale(S*dir,S)
   path([[-29,9],[-8,-34],[7,-93],[32,-123],[44,-168],[27,-182],[30,-190],[54,-169],[43,-119],[18,-88],[15,-34],[27,5]],ink)
   path([[-7,5],[9,-69],[12,-92],[34,-117],[39,-144]],'#bda27398',3)
   for(let [u,v,e,f,w]of [[10,-72,-47,-114,53],[26,-108,109,-118,47],[52,-154,99,-164,52],[45,-136,-16,-155,45],[32,-183,49,-202,68],[-1,-33,35,-54,33]]){
       const a=e>u?1:-1
       path([[u,v],[u+(e-u)*.38,v+8],[e,f]],ink,6)
       path([[e,f],[e+a*(w*.56),f+4],[e+a*(w*.884),f-3]],ink,3.7)
       for(let j=0;j<35;j++){
          const q=rand(-w,w),r=f-rand(3,14)*(1-q*q/w/w)
          dot(e+q,r,rand(4,18),j%4?ink:'#344944',rand(2.8,6.8))
          if(j%3===0)line([e+q,r-3],[e+q+rand(-8,7),r-13],1.1,gold+'9e')
       }
   }
   c.restore()
 }
 if(light){
    crane(234,447,1.097,-.182);crane(313,486,.676,.036)
    mountain(992,[[475,178,174],[42,103,147]],'#1e3936','#1128277c',141)
    pine(435,884,1.129,-1);pine(35,968,.647,1)
 }else{
    for(let n=0;n<7;n++){
       const x=282+n*21,y=303+17*sin(.68*n)
       path([[x-9,y-6],[x,y],[x+10,y-3]],'#fdedcbcc',1.6)
    }
    mountain(989,[[91,142,244],[372,19,181],[492,128,123]],'#142b35','#14212eee',136)
    c.save();c.translate(221,889)
    path([[-84,0],[-67,-13],[68,-13],[81,0]],ink)
    for(let p of [-54,-26,26,54])line([p,-10],[p,-88],6,ink)
    for(let y of [-6,-22,-75,-80])line([-65,y],[65,y],3.2,ink)
    for(let i=-3;i<=3;i++)line([i*14,-29],[i*14,-65],6,'#efd186aa')
    for(let [s,y]of [[1,-79],[.71,-122]]){
       c.save();c.translate(0,y);c.scale(s,s)
       const roof=[[-96,-25],[-77,-14],[-52,-17],[-24,-35],[0,-57],[31,-28],[60,-15],[84,-19],[96,-25],[82,-6],[50,1],[-43,1],[-78,-6]]
       path(roof,ink);path(roof.slice(0,9),gold,1.8)
       for(let k=-5;k<=5;k++)line([k*4,-41+abs(k)*3],[k*11,-9],1.46,'#b5986a86')
       c.restore()
    }
    line([0,-163],[0,-187],2,ink);dot(0,-188,3.4,gold);c.restore()
    pine(53,929,.882,1);pine(480,919,.65,-1)
 }
 // Label and seal are set by hand, separately for each scroll.
 c.fillStyle=light?ink:'#f8dfab';c.textAlign='center';c.textBaseline='middle'
 c.font='bold 64px KaiTi,STKaiti,"Noto Serif CJK SC",serif'
 const cx=light?113:392
 for(let [i,ch]of Array.from(title).entries())c.fillText(ch,cx,108+i*68)
 const S=light?181:320
 c.fillStyle='#a2271a';c.fillRect(S-19,233,38,41)
 c.strokeStyle=rice;c.lineWidth=1.5;c.strokeRect(S-16,236,32,35)
 c.font='25px KaiTi,STKaiti,serif';c.fillStyle='#fde49f';c.fillText(light?'日':'月',S,255)
 for(let j=0;j<2400;j++){
   c.fillStyle=j%2?'#47221510':'#fff5d716'
   c.fillRect(rand(30,480),rand(30,994),rand(.26,1.8),rand(1,19))
 }
 c.restore()
}
