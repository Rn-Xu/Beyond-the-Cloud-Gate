import {T,PI,tau,cos,sin,abs,min,max,clamp,lerp,smooth,rng,surface,col,tint,WOOD,BARK,LEAF,PINE,WHITE,STONE,Batch} from './base'
import {weld} from './craft'
import {stem} from './bough'
import {grid,registerRange} from './distance'
import {distantGrid} from './horizonmesh'
import {herbarium,fern,broadleaf,starflower,rib} from './herbarium'

// Peaks are not islands. Their roots sink beneath the sea of cloud, so the
// carved island profile, clipped grass cap and pendant rock cannot repeat here.
// The high shoulder of each granite blade leans slightly against the last one.
const ribs=[
 [[0,0],[.033,1.13],[.31,1.029],[.56,.886],[.648,.662],[.791,.584],[.838,.472],[.947,.391],[.981,.272],[.994,.117],[1,0]],
 [[0,0],[.026,1.08],[.42,.92],[.538,.688],[.768,.624],[.833,.489],[.931,.457],[.945,.348],[.981,.321],[.995,.171],[1,0]],
 [[0,0],[.021,1.19],[.391,1.07],[.529,.816],[.772,.794],[.881,.637],[.897,.461],[.949,.43],[.968,.276],[.994,.143],[1,0]],
 [[0,0],[.031,1.16],[.346,.986],[.512,.835],[.63,.597],[.686,.54],[.82,.411],[.944,.293],[.957,.206],[.993,.109],[1,0]]]
function spire(b,x,y,z,R,H,ratio,seed,form,samples,az,detail,far,slot=-1){
 const random=rng(seed),phase=random(0,tau),tilt=random(-.318,.358),wind=random(-.231,.191)
 const yaw=az+random(-.38,.36),sy=sin(yaw),cy=cos(yaw)
 const bank=ribs[form],slabs=[],hero=detail||samples>=11
 const bevel=random(.904,1.327),saddle=random(-.164,.117),grain=random(.093,.183)
 // Cut the abrupt corners of the skyline only. Broad ledges below
 // the crown can then take a streak of soil, while the summit rounds
 // off toward the dominant buttress instead of ending in a flat slab.
 const rscale=rng(84337+13*seed),mass=rscale(.47,1.08),bias=rscale(-.477,.432)
 // Leave the hand-set footprints of the moon garden and the pine pass
 // unchanged. The other summits keep a landing shelf inside the torn rim.
 const broken=detail&&seed!==82*5337+81&&seed!==84*5337+81
 const crown=rscale(-PI,PI),fall=rscale(.76,1.27),lee=rscale(-.64,.552)
 const source=bank.map(([s,W],j)=>{
    const pin=smooth(s,.61,.991)
    const shape=1+pin*(mass-.746)+.067*sin(7.719*s+phase)*sin(PI*s)
    const q=s+(1-s)*.134*pin*bias
    return [q,W**bevel*(1+saddle*sin(s*4.71)*sin(PI*s))*shape]
 })
 for(let i=0;i<source.length;i++){
    const [s,r]=source[i]
    if(i>=4&&i<source.length-1&&(hero||i>=7&&i<=8)){
      const before=source[i-1],next=source[i+1]
      const alpha=i>=7?.262:.164,beta=i>=7?.228:.172
      const lip=i===4||i===6
      slabs.push([lerp(s,before[0],alpha),lerp(r,before[1],alpha),lip?.827:1])
      slabs.push([lerp(s,next[0],beta),lerp(r,next[1],beta),lip?1.044:1])
    }else slabs.push([s,r,1])
 }
 const N=slabs.length-1,shapes=[],corners=[]
 const light=far?0x9b9db1:0xabaeba
 for(let i=0;i<samples;i++){
    // Recesses and buttresses line up down the face but are out of phase
    // from one spur to the next. An asymmetrical skyline catches the key.
    const a=tau*(i+random(-.151,.151))/samples
    const face=sin(a*3+phase)*grain+sin(a*5-.76*phase)*.119+.036*cos(9*a+.27)
    const groove=((i%5)===1?.196:.03)*random(.51,1.51)
    const summit=sin(a+phase)*.353+sin(3*a-phase*.58)*.184+random(-.231,.248)
    const r=1+face-groove+random(-.054,.056)
    shapes.push([a,r,groove,summit,random(-.111,.136)])
 }
 const g=surface(samples,N,(u,v,i,j)=>{
    if(i===samples)return corners[j]
    const [q,r,shadow]=slabs[j],[theta,span,groove,shoulder,edge]=shapes[i]
    const a=theta+q*wind+sin(3.76*q+phase)*.047
    const th=r===0?0:min((1-q)*.981,.093)*shoulder*(.874+.136*cos(a*2+q*5.259))
    const taper=q+th,root=1-q
    const cleft=.039*sin(22.24*q+phase+theta*3.8)+.027*cos(11.83*q+theta*5.117)
    // Main peaks have weathered shoulders wide enough for a pair of
    // walking feet. Work with the same radial samples as the silhouette
    // so there are no cap seams, hidden discs or detached rock platforms.
    const shoulderMix=detail?smooth(q,.894,.956):0
    const factor=span+cleft+random(-.019,.019)
    // One windward prow, a secondary ridge and recessed seams. Shape the
    // granite itself so that collision and the visible outline agree.
    const split=cos(theta-crown),spur=cos(3*theta+phase)
    const chisel=broken?smooth(q,.731,.886)*smooth(1-q,.0058,.061):0
    const cleave=.217-.129*split+.076*spur+.171*groove+.041*sin(5*theta-2.4*phase)
    const drop=R*chisel*fall*max(.046,cleave)
    const crownScale=broken?.672:.318
    const fluting=chisel*(.092*split-.068*spur+.037*cos(theta*7+q*11.41)+.157*(factor-.95))
    const w=R*r*lerp(factor,.909+crownScale*(factor-.91),shoulderMix)*(1+shoulderMix*.288+fluting)
    const drift=R*(tilt*(.764*root+.711*sin(q*PI))+.136*cos(4.2*q+phase)*sin(PI*q)+bias*.352*sin(PI*q**5))
    const blunt=R*wind*(root+.651*sin(q*tau))
    const dx=w*sin(a)+drift+chisel*R*(.09*sin(crown)+lee*.071)
    const dz=w*ratio*cos(a)+blunt+chisel*R*.067*cos(crown)
    const cap=(1-q)*H*.164+r*(.227+.196*cos(a*3+phase))
    const X=x+dx*cy-dz*sy,Y=y-lerp(H*(1-taper),cap,shoulderMix)-drop,Z=z+dx*sy+dz*cy
    const dry=.423+.617*smooth(q,.281,.989)
    const occlusion=(1-2.096*groove+.382*edge)*shadow
    const flake=.941+.193*sin(5.914*theta+q*3.674)+.079*sin(12.632*q+theta*2.41)
    const damp=broken?1-.34*(1-smooth(w/R,.012,.082))-.164*chisel*smooth(cleave,.253,.537):1
    const c=tint(light,dry*occlusion*flake*damp)
    c.lerp(col(far?0x506984:0x3c6073),.277*(1-smooth(q,.42,.916)))
    const lichen=smooth(q,.937,.998)*(.317+.49*smooth(cos(a*3.036+phase+q*8.141),-.939,.63))
    const moss=shadow>1?.369*smooth(cos(a*2.22-q*4.6),-.24,.57):0
    c.g+=j===N?.914:min(.896,lichen*(1-.487*chisel)+moss+.236*chisel*max(0,spur)*smooth(q,.79,.963))
    const point=[X,Y,Z,u*max(1,R*.22)+phase,q*H*.07,c]
    if(broken){
       point[3]=-32.-32.*(slot%4)-(X-x)*3.57/R
       point[4]=-32.-32.*Math.floor(slot/4)-(Z-z)*3.57/R
    }
    if(i===0)corners[j]=point
    return point
 })
 if(broken){
    // Each angular column used to end at its own copy of the same pole.
    // A single vertex at the centre gives a continuous lichen colour and
    // normal. Drop the null triangle of every quad in the two end rows.
    const cap=N*(samples+1),index=g.index.array
    const compact=new index.constructor(index.length-samples*6)
    const vertex=i=>i<=samples?0:i>=cap?cap:i
    let at=0
    for(let i=0;i<index.length;i+=3){
       const a=vertex(index[i]),b=vertex(index[i+1]),c=vertex(index[i+2])
       if(a===b||a===c||b===c)continue
       compact[at++]=a;compact[at++]=b;compact[at++]=c
    }
    g.setIndex(new T.BufferAttribute(compact,1))
    g.computeVertexNormals()
    g.attributes.color.setXYZ(cap,.241,1.159,.289)
 }
 b.add(weld(g,samples),WHITE,STONE)
 return g
}

// A bent trunk and asymmetric boughs root the foreground pines into the actual
// summit. Smaller silhouettes on the far ridge use crossed foliage only.
function pine(b,t,x,y,z,H,seed,living,depth,small,peak=null,ink=null){
 const random=rng(seed),a=random(0,tau),sn=sin(a),cs=cos(a)
 if(!living){
    // The trunk touches the sampled rock vertex. Give the crown two
    // different axes and a slight lean, so neighbouring trees break the
    // silhouette instead of repeating the same symmetrical cut-out.
    const k=random(.676,1.029),lean=random(-.142,.184)
    if(H>2.12){
       b.rod(0x674939,[x,y-H*.081,z],[x+cs*lean*H,y+H*.618,z-sn*lean*H],H*.046,H*.022,0,5)
    }
    for(let j=0;j<2;j++)t.plane(tint(j?0x86a27b:0x768e67,k+.127*j),
       x+cs*lean*H*.681,y+H*.413,z-sn*lean*H*.681,
       H*(.934+.364*depth)*random(.856,1.16),H*(j?.942:1),PINE,0,a+1.570796*j,-lean*(j?-.3:.821),1,1,j===1)
    return
 }
 const reach=random(.713,1.62),lift=random(.947,1.28)
 const p=(u,v,w=0)=>[x+H*(u*cs*reach+w*sn),y+v*H*lift,z+H*(w*cs*reach-u*sn)]
 const points=[p(0,-.118),p(.036,.129),p(.136,.267),p(.062,.42),p(.11,.551),p(.216,.671),p(.151,.812),p(.245,.914)]
 const r=[.096,.067,.056,.046,.032,.026,.021,.004]
 if(peak){
    taproots(b,peak,x,y,z,H,a,seed,small,ink)
    pineCrown(b,t,points,H,a,seed,small)
    return
 }
 const n=small?5:7
 const trunk=surface(n,7,(u,v,i,j)=>{
    const [X,Y,Z]=points[j],a=i===n?0:u*tau
    const s=r[j]*H*(1+.126*cos(a*3))
    return [X+s*sin(a),Y,Z+s*cos(a),u,2.714*v,tint(0x9a7652,.721+.363*v)]
 })
 b.add(weld(trunk,n),WHITE,WOOD)
 for(let i=0;i<6;i++){
    const [X,Y,Z]=points[i+2],h=H*random(.051,.187),k=a+2.41*i,r=H*(i===5?.068:.17+.198*(1-i/6))
    const tip=[X+r*cos(k),Y+h,Z+r*sin(k)]
    b.rod(0x5b4735,[X,Y,Z],tip,H*(.027-.002*i),.01*H,0,4)
    const width=H*(.536+random(-.098,.13))*(1-.033*i)
    for(let j=0;j<(small?2:3);j++){
       const yaw=k+j*1.331
       const g=surface(4,2,(u,v)=>{
          const d=width*(u-.5),l=(v-.28)*width,h=(1-4*(u-.5)**2)*.079*H
          return [tip[0]+d*cos(yaw)-l*sin(yaw)*.53,tip[1]+l*(.211+.136*j)+h,
                  tip[2]+d*sin(yaw)+l*cos(yaw)*.53,u,v,tint(0x96b071,.623+.511*v)]
       })
       t.add(g,WHITE,LEAF)
    }
 }
}


const goldbud={...starflower,name:'苍松岩隙 · 小金盏',make(b,small){
 b.rod(0x87a442,[0,-.063,0],[0,.457,0],.028,.021,0,5)
 for(let i=0;i<5;i++){
    const a=2.397*i,k=.411+.197*sin(i*3.514)
    rib(b,[0,.044*i-.027,0],[k*cos(a),.193+.187*cos(1.817*i),k*sin(a)],.116,
       [0x20382b,0x4d783b,0xabb963],small?3:5,.187,.213)
 }
 b.frame(0,.448,0,0,()=>starflower.make(b,small))
}}

// A single greyscale atlas for all twelve pines. Rasterise tapered root
// footprints while their fitted paths are live. The UVs are affine on the
// actual rock, independent of the eye, time of day, or selected index LOD.
function rootAtlas(pal,small,plants){
 const side=small?112:192,width=side*4,bytes=new Uint8Array(width*width)
 const map=new T.DataTexture(bytes,width,width,T.RedFormat,T.UnsignedByteType)
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 pal.rootShade.value=map
 return function site(slot,x,z,R){
    const X=(slot%4+.5)*side,Y=(Math.floor(slot/4)+.5)*side,scale=side*3.57/R
    function spot(px,pz,r,d){
       const h=X+scale*(px-x)-.5,k=Y+scale*(pz-z)-.5,s=max(1.26,r*scale)
       const left=max(X-side/2,Math.floor(h-s)),right=min(X+side/2,Math.ceil(h+s)+1)
       const top=max(Y-side/2,Math.floor(k-s)),bottom=min(Y+side/2,Math.ceil(k+s)+1)
       for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
          const dist=((i-h)**2+(j-k)**2)/(s*s)
          const a=Math.round(255*d*(1-smooth(dist,.036,1)))
          bytes[j*width+i]=max(a,bytes[j*width+i])
       }
    }
    spot(x,z,R*.086,.366)
    const runs=[]
    const print=path=>{
       runs.push(path)
       for(let i=1;i<path.length;i++){
          const [a,,b,r]=path[i-1],[h,,k,u]=path[i]
          const n=Math.ceil(Math.hypot(h-a,k-b)/max(R*.0014,.41*min(r,u)))
          for(let j=0;j<=n;j++){
             const t=j/max(n,1),X=lerp(a,h,t),Z=lerp(b,k,t),s=lerp(r,u,t)
             spot(X,Z,s*2.68+R*.005,.421)
             spot(X,Z,s*1.386+R*.0019,.817)
          }
       }
    }
    print.plant=(ground,H)=>{
       const roll=rng(4165+slot*751)
       // Only the soil pockets between root forks can hold a rosette.
       // Reject steep drops and discard any site covered by a woody root.
       const sprouts=[]
       function set(spec,A,B,S){
          const h=ground(A,B)
          if(!Number.isFinite(h))return
          const span=.444*S
          if(abs(ground(A+span,B)-ground(A-span,B))+abs(ground(A,B+span)-ground(A,B-span))>.617*S)return
          for(const row of runs)for(const [X,,Z,r] of row){
             if((A-X)**2+(B-Z)**2<(r+span)**2)return
          }
          for(const [p,q,u] of sprouts)if((p-A)**2+(q-B)**2<(.46*(u+S))**2)return
          const gold=spec===goldbud
          const shade=gold?0xefce8f:roll()<.521?0xd6dda6:0x94c0af
          plants.place(spec,new T.Vector3(A,h-.018*S,B),S,roll(0,tau),shade,roll(-.151,.163))
          sprouts.push([A,B,S])
          spot(A,B,S*(gold?.49:.875),gold?.328:.52)
       }
       const view=roll(0,tau)
       for(let i=0;i<6;i++){
          const a=view+2.397*i+roll(-.364,.394),r=H*roll(.204,.384)
          const size=clamp(.069*H,.141,.277)*roll(.711,1.11)
          const X=x+cos(a)*r,Z=z+sin(a)*r
          set(i%3?broadleaf:fern,X,Z,i%3?size:size*1.361)
          const count=roll(1.1,3.53)
          for(let j=0;j<count;j++){
             const d=a+roll(-1.23,1.23)+2.41*j,reach=size*roll(.48,1.33)
             const bloom=i%3===1&&j===1
             set(bloom?goldbud:broadleaf,X+reach*cos(d),Z+reach*sin(d),bloom?roll(.079,.144):size*roll(.376,.683))
          }
       }
    }
    return print
 }
}
// Fit bends to the actual triangles, including the compact summit.
function taproots(b,peak,x,y,z,H,a,seed,small,ink){
 const p=peak.attributes.position.array,idx=peak.index.array
 const rnd=rng(57137+seed*113)
 function ground(X,Z){
   let best=-Infinity
   for(let i=idx.length-3;i>=0;i-=3){
      const A=idx[i]*3,B=idx[i+1]*3,C=idx[i+2]*3
      const dx=X-p[A],dz=Z-p[A+2],ux=p[B]-p[A],uz=p[B+2]-p[A+2]
      const vx=p[C]-p[A],vz=p[C+2]-p[A+2],det=ux*vz-vx*uz
      if(abs(det)<1e-9)continue
      const u=(dx*vz-dz*vx)/det,v=(dz*ux-dx*uz)/det
      if(u>=-.000001&&v>=-.000001&&u+v<=1.000001)best=max(best,p[A+1]*(1-u-v)+p[B+1]*u+p[C+1]*v)
   }
   return best
 }
 const n=small?6:10
 const branch=(path,minor)=>{
    if(path.length<3)return
    const count=path.length-1
    // The last cross-section closes beneath the sampled granite.
    const [X,Y,Z,R]=path[count]
    path[count]=[X,min(Y,ground(X,Z)-R*.8),Z,R*.23]
    ink(path)
    const steps=minor?6:n
    const g=surface(steps,count,(u,v,i,j)=>{
       const theta=tau*(i%steps)/steps,[X,Y,Z,R]=path[j]
       const before=path[max(0,j-1)],after=path[min(count,j+1)]
       const angle=Math.atan2(after[2]-before[2],after[0]-before[0])
       const k=R*(.931+.107*cos(theta*3+v*3.89)+.071*sin(2*theta-5.17*v))
       const under=.49+.581*smooth(cos(theta),-.573,.888)
       const bark=tint(0x8c775a,under*(.913-.281*v+.161*sin(3*theta+1.77*v)))
       return [X-k*sin(theta)*sin(angle),Y+k*cos(theta)*.812,Z+k*sin(theta)*cos(angle),v*.94,u,bark]
    })
    b.add(weld(g,steps),WHITE,BARK)
 }
 const spokes=small?5:7
 for(let k=0;k<spokes;k++){
    const angle=a+(k+rnd(-.21,.21))*tau/spokes,curl=rnd(-.446,.372),reach=H*rnd(.235,.387)
    const stout=H*rnd(.037,.064),path=[],m=small?6:9
    for(let i=0;i<=m;i++){
       const t=i/m,h=angle+t*curl+.106*sin(6.19*t+k*1.892)
       const s=reach*(.041+.959*t)
       const X=x+s*cos(h)+H*.017*cos(a)*(1-t),Z=z+s*sin(h)-H*.017*sin(a)*(1-t)
       const g=ground(X,Z)
       if(!Number.isFinite(g)||g<y-H*.144)break
       const r=stout*(1.276-1.243*t)*(.89+.146*sin(8.05*t+k))
       const Y=g+.113*H*(1-t)**6+r*(-.039+.211*sin(k+9.1*t))-.006*H*t**4
       path.push([X,Y,Z,r])
    }
    branch(path,false)
    if(small||path.length<7||k%3===1)continue
    const [X,Y,Z,R]=path[4],fork=[[X,Y,Z,R*.649]],h=angle+(k%2?.68:-.7)+.43*curl
    for(let j=1;j<6;j++){
       const d=.086*j*reach,F=h+.13*sin(j),x1=X+d*cos(F),z1=Z+d*sin(F),g=ground(x1,z1)
       if(!Number.isFinite(g)||g<y-H*.135)break
       fork.push([x1,g+R*.081,z1,R*(.661-.105*j)])
    }
    branch(fork,true)
 }
 ink.plant(ground,H)
}

// Silhouettes use crossed cards on distant ledges. A walkable summit
// gets a fluted stem and true limbs. Seat each branch on the smoothed
// parent and each cluster on a terminal fork, including from beneath.
function pineCrown(b,t,path,H,a,seed,small){
 const rnd=rng(seed*83+5119),earth=0x95836a
 const trunk=stem(b,path,H*.082,H*.007,earth,small?16:29,small?8:14,seed,1)
 function needles(tip,R,angle,cover){
   const [X,Y,Z]=tip,tone=tint(cover?0x83ae91:0xacc779,rnd(.79,1.081))
   const rise=R*rnd(.41,.627)
   for(let j=0;j<3;j++){
      // One low skin echoes the spreading branch, two inclined fans
      // break its silhouette. All three cross at the woody tip.
      const turn=angle+j*1.17,up=j===2?-1.19:rnd(-.36,.22)
      t.plane(tone,X,Y+(j+1)*.018*rise,Z,R,rise,LEAF,up,turn,rnd(-.197,.21),1,1,j===1)
   }
 }
 for(let i=0;i<6;i++){
    const base=trunk.near(path[i+2])
    const k=a+2.409*i+rnd(-.23,.214),h=rnd(.052,.147),r=(i===5?.107:.416-i*.041)*rnd(.886,1.246)
    const sway=rnd(-.163,.184),fork=(t,u,d)=>[base[0]+H*(r*t*cos(k)-d*sin(k)),base[1]+H*u,base[2]+H*(r*t*sin(k)+d*cos(k))]
    const tip=fork(1,h,sway*.682)
    const arm=stem(b,[base,fork(.278,.014,sway*.348),fork(.643,h*.561-.041,sway*.226),fork(.826,h*.819,sway*.739),tip],
           H*(.031-.00393*i),H*.0042,earth,small?7:11,small?5:7,seed+i*137,.42)
    const width=H*(.358-i*.021)*rnd(.832,1.147)
    needles(tip,width,k,false)
    for(let j=0;j<(small?2:3);j++){
       const angle=k+(j%2?-1:1)*rnd(.97,1.71),D=width*rnd(.287,.563)
       const origin=arm.along(.364+j*.213)
       const Y=lerp(origin[1],tip[1],.665)+rnd(-.043,.111)*H
       const end=[origin[0]+cos(angle)*D,Y,origin[2]+sin(angle)*D]
       const mid=end.map((p,l)=>lerp(origin[l],p,.612))
       mid[1]-=.024*H
       stem(b,[origin,mid,end],H*(.011-.00087*i),.0027*H,earth,small?3:5,4,seed+227*i+j,.43)
       needles(end,width*rnd(.573,.956),angle,j%2)
    }
 }
 needles(trunk.along(.997),.233*H,a+1.113,false)
}

// A hanging pine must have a ledge under the trunk. Grow a weathered
// buttress into the cliff at its anchor vertex, with the longest edge
// running along the contour and the base disappearing into the wall.
function shelf(b,X,Y,Z,dx,dz,r,seed){
 const span=Math.max(.15,Math.hypot(dx,dz)),cx=dx/span,cz=dz/span
 const random=rng(seed*233+941),tilt=random(-.236,.241),tall=random(1.48,3.815)
 const widths=[0,.637,.811,.868,.827,.624,0]
 const heights=[-tall,-tall*.641,-tall*.27,-.602,-.245,-.036,.053]
 const n=8
 const points=Array.from({length:n},()=>[random(.725,1.168),random(-.18,.158)])
 b.add(weld(surface(n,widths.length-1,(u,v,i,j)=>{
    const a=(i%n)*tau/n,[factor,offset]=points[i%n]
    const w=r*widths[j]*factor,t=w*sin(a)+r*tilt*(1-v)
    const along=.641*w*cos(a)-r*.563*(1-v)
    const up=r*(heights[j]+offset*widths[j]*(1-v))
    const hue=tint(0xa1a4ac,(.453+.593*v)*factor)
    if(j>=5)hue.g+=.817
    return [X+t*cz+along*cx,Y+up,Z-t*cx+along*cz,u,v,hue]
 }),n),WHITE,STONE)
}


// One bark mesh shares vertex buffers across levels. A distant crown
// drops intermediate samples but keeps the tips, forks and root ends.
// The rock, soil and collision grid always use their full geometry.
function windbreak(w,b,crowns){
 const o=b.draw(w.scene,w.pal.highland),g=o.geometry
 b.release()
 o.name='飞来峰 · 松干与盘根';o.renderOrder=19;o.userData.ridge=true
 g.computeBoundingBox()
 w.masonry.push(o)
 w.stageCells.push({o,bounds:g.boundingBox.clone().expandByScalar(.019),reflect:false})
 const bounds={distance:p=>{
    let d=Infinity
    for(const q of crowns)d=min(d,q.distanceToPoint(p))
    return d
 }}
 for(const far of [false,true]){
    const map=new Uint32Array(g.attributes.position.count)
    for(let i=0;i<map.length;i++)map[i]=i
    distantGrid(g,map,far)
    for(const [a,n,m,type,kind] of g.parametric){
       if(kind==='branch'||type!=='sheet')continue
       grid(map,a,n,m,min(n,far?3:5),far?max(3,Math.ceil(m*.477)):m)
    }
    const entry=registerRange(w,o,map,bounds,far?79:38,.981)
    if(entry)entry.sceneRange=true
 }
 g.shaped=null
}

// Keep a reproducible formation of larger peaks at rest just off the main
// flight paths. Their rock surfaces are indexed by the same clearance grid.
const landmarks=[[-22,-5,-81,11],[-70,-7,-16,12],[-30,-9,-135,14],[-154,24,-76,25],[-114,3,-141,14],[127,23,-158,22],[99,-7,-148,15],[64,-8,23,13],[-39,4,69,14],[18,20,130,21],[-102,26,46,15],[118,12,35,16],[-116,9,-25,19],[127,-8,-93,15]]
export function ranges(w){
 const {scene,pal,compact}=w,rng0=rng(1830)
 const b=new Batch(),t=new Batch(),distant=new Batch(),trees=new Batch()
 const plants=herbarium({w,p:scene}),site=rootAtlas(pal,compact,plants)
 const spars=new Batch(),crowns=[]
 function cluster(near,x,y,z,r,seed,form){
    const rand=rng(26931+seed*229),az=rand(-.637,.622)
    const side=near?b:distant,f=near?t:trees
    const h=y+(near?66:91)
    const wide=near?.771:rand(.471,.869)
    const k=near?compact?15:25:compact?9:14
    const peak=spire(side,x,y,z,r,h,wide,seed*5337+81,form,k,az,near,!near,seed-73)
    const wind=rand(.31,.785)
    const crown=near&&seed===84,lunar=near&&seed===82
    if(near||rand()>.451){
       const size=r*rand(near?.149:.058,near?.31:.146)
       // The pass above the bridge is planted separately from the
       // far silhouettes. Consume the same independent formation seed.
       if(crown)w.pinePass=peak
       else if(lunar)w.lunarRock=peak
       else if(near){
          const start=spars.n
          pine(spars,f,x,y,z,size,seed*167,true,wind,compact,peak,site(seed-73,x,z,r))
          crowns.push(new T.Box3().setFromArray(spars.a.subarray(3*start)))
       }else pine(side,f,x,y,z,size,seed*167,false,wind,compact)
    }
    const seedling=rng(173*seed+79)
    const top=peak.attributes.position
    const groups=near?3:2
    for(let j=0;j<groups;j++){
       if(seedling()<.213)continue
       const at=Math.floor(seedling(0,k)),row=j===0?3:j===1?6:10
       const count=near?3:2
       for(let g=0;g<count;g++){
         const idx=top.count-(k+1)*row+(at+g)%k
         const X=top.getX(idx),Y=top.getY(idx),Z=top.getZ(idx)
         const size=r*seedling(.037,.148)*(g===1?1.18:1)
         const point=seed*821+g*13+j
         if(lunar&&Y>y-3.5&&Math.hypot(X-18.22,Z-126.59)<size+5.18)continue
         if(crown&&Y>y-4.83&&Math.hypot(X-x,Z-z)<size+5.673)continue
         if(j>0){
            const slope=peak.attributes.normal.getY(idx)
            if(slope<.132)continue
            if(near){
               if(g===2)continue
               shelf(side,X,Y,Z,X-x,Z-z,.874*size,point)
            }
         }
         pine(side,f,X,Y+(near&&j>0?.013:-.015)*size,Z,size,point,near&&g===1&&size>2.02,wind,true)
       }
    }
    const count=near?5:2+(seed%3)
    const direction=rand(.0,tau)
    for(let j=0;j<count;j++){
       const angle=direction+j*2.39+rand(-.18,.18)
       const span=r*rand(.363,near?.978:1.081)
       const X=x+span*sin(angle),Z=z+.831*span*cos(angle)
       const Y=y-rand(.104,.347)*h+(j===0?h*.054:0)
       const radius=r*rand(.257,.651)
       spire(side,X,Y,Z,radius,max(32,Y+(near?63:85)),rand(.489,.844),
         seed*431+31*j,(form+j+1)%4,near?compact?8:11:compact?6:8,az,false,!near)
       if((near&&j%2===0)||(!near&&j===0&&rand()>.388)){
          const h=radius*rand(.174,.476)
          if(!crown||Y+h<y-.15||Math.hypot(X-x,Z-z)>h+5.13)pine(side,f,X,Y,Z,h,seed*5537+j,false,wind,compact)
       }
    }
 }
 for(let i=0;i<58;i++){
    const a=tau*(i+rng0(-.318,.362))/58,D=rng0(231,403),r=rng0(23.527,54.63)
    let y=rng0(-17,35)+16.27*sin(a*4.02+.71)+14.76*sin(a*7.4)
    if(abs(a-3.617)<.334||abs(a-2.738)<.171)y*=.614
    if(i%7===2)y+=16.781
    if(i%9===5)y*=.386
    const x=D*sin(a),z=-54+D*cos(a)
    cluster(false,x,y,z,r,229+i,i%4)
 }
 for(const [i,[x,y,z,r]] of landmarks.entries()){
    cluster(true,x,y,z,r,73+i,i%4)
    ;(w.peaks??=[]).push({x,y,z,r})
 }
 plants.commit()
 w.masonry??=[]
 const solid=new T.MeshBasicMaterial({colorWrite:false,fog:false,side:T.DoubleSide})
 w.ridgeDepth=[]
 for(const [bodies,foliage,name] of [[b,t,'近岭'],[distant,trees,'重峦']]){
    const peak=bodies.draw(scene,pal.highland),leaf=foliage.draw(scene,pal.mountainPine)
    peak.name=name+' · 石壁';leaf.name=name+' · 苍松'
    peak.renderOrder=name==='近岭'?18:23
    leaf.renderOrder=peak.renderOrder+1
    peak.userData.ridge=true
    w.masonry.push(peak)
    // Interleaved ridges have a great deal of overdraw below the horizon.
    // Resolve their visible surface before the six cloud samples, triplanar
    // grain and directional mist. Both passes share identical positions.
    const mask=new T.Mesh(peak.geometry,solid)
    mask.name='山体深度 · '+name;mask.renderOrder=16;mask.visible=false
    scene.add(mask)
    w.ridgeDepth.push({peak,mask})
    for(const o of [peak,leaf]){
       o.geometry.computeBoundingBox()
       const bounds=o.geometry.boundingBox.clone().expandByScalar(o===leaf?.166:.011)
       ;(w.stageCells??=[]).push({o,bounds,reflect:false})
    }
 }
 windbreak(w,spars,crowns)
}
