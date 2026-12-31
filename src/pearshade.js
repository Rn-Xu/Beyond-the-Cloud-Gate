// 棲霞樹舍 · 雪梨灯. Measurements are local metres before the 1.013
// suspension scale. The paper, inlaid branches and rails share one profile.
// Use the room's real timber, illuminated paper and relief batches. The
// same instructions form the two independently inspectable model exports.
import {PI,tau,half,sin,cos,lerp,tint,col,glow,surface,WHITE,WOOD,GLAZE} from './base'
import {fine,turn,pair} from './craft'
const plum=0x4c201f,lacquer=0x862f22,ash=0x2f2227,walnut=0x783a27
const iron=0x382e2c,metal=0xae6832,brass=0xd9984e,straw=0xeeb96b,edge=0xffdc97
const moss=0x467562,pine=0x174644,jade=0x418577,cream=0xffe7ba
const rouge=0x821d23,carmine=0xbd321f
const oct=PI/8,slope=Math.tan(oct),top=.6081
const apothem=y=>.223-.046*(y/.28)**4
const face=(x,y,pad=0)=>{
   const z=apothem(y),t=x/(slope*z)
   return [x,y,z+.0067*(1-t*t)*(1-(y/.29)**2)+pad]
}
const at=(x,y,pad=0)=>face(x*apothem(y)*slope,y,pad)
// A small laid silk shape, with a fold up the central vein. Width is
// measured perpendicular to the stem. Leave blunt tips to keep all the
// triangles nondegenerate even after the distant index is selected.
function inlay(f,x,y,a,len,width,pad,palette,compact,thread=null){
 const dx=sin(a),dy=cos(a)
 f.add(surface(compact?2:4,compact?4:6,(u,v)=>{
    const w=2*u-1
    const s=len*v,fold=sin(PI*v)
    const k=width*w*(.042+.957*fold**.692)
    const raised=(1-w*w)*fold
    return [...face(x+dx*s+dy*k,y+dy*s-dx*k,pad+.0039*raised),u,v,
      col(palette[0]).lerp(col(palette[1]),.18+.56*raised+.24*u)]
 }),WHITE)
 if(thread!==null){
    // A couched silk vein with its base pressed into the fold. Sample the
    // same ridge as the leaf so that the thread cannot cut across it.
    const steps=compact?4:6
    const points=Array.from({length:steps+1},(_,i)=>{
       const v=i/steps
       return face(x+dx*len*v,y+dy*len*v,pad+.0039*sin(PI*v)+.00028)
    })
    f.tube(thread,points,.00118,steps*2,5,.00049)
 }
}
function pearFlower(f,x,y,a,r,small,compact){
 const hue=small?[0x9e4d27,0xffb55c]:[0xb15e42,0xffdfac]
 for(let i=0;i<5;i++){
    const q=a+i*tau/5+.027*sin(7*i+a)
    inlay(f,x+.005*sin(q),y+.005*cos(q),q,r*(.95+.07*sin(i*2.62+a)),.353*r,.0084,hue,compact)
 }
 const ctr=face(x,y,.012)
 f.egg(plum,...ctr,.295*r,.295*r,.125*r,0,compact?6:9)
 f.egg(small?straw:brass,...face(x,y,.012+.08*r),.173*r,.184*r,.125*r,0,compact?6:8)
 if(!small)for(let k=0;k<5;k++){
    const t=a+(k+.5)*tau/5
    f.egg(cream,...face(x+.267*r*sin(t),y+.267*r*cos(t),.015),.0027,.0027,.0019,GLAZE,5)
 }
}
function blossom(f,side,compact){
 const d=side%2===0?1:-1
 const x=d*(.011+.006*sin(side*4.247)),y=.008+.033*cos(2.73*side)
 const spray=(c,path,r,s)=>f.tube(c,path.map(([a,b])=>face(a,b,.0036)),r,compact?17:27,compact?5:6,s)
 spray(plum,[[-.047*d,-.207],[-.024*d,-.164],[.008*d,-.11],[-.006*d,-.047],[x,y],[x*.62+.018*d,y+.043],[.048*d,y+.102]],.007,.0017)
 spray(walnut,[[.008*d,-.11],[-.012*d,-.094],[-.042*d,-.068],[-.052*d,-.038]],.0045,.0014)
 spray(walnut,[[x*.62+.018*d,y+.043],[.004*d,y+.082],[-.039*d,y+.119]],.0036,.0016)
 inlay(f,-.011*d,-.142,1.11*d,.077,.014,.005,[pine,jade],compact,0xc69148)
 inlay(f,-.034*d,-.076,-1.006*d,.054,.012,.005,[0x233f36,moss],compact,0x85925b)
 inlay(f,.01*d,y+.084,-1.312*d,.063,.013,.006,[pine,moss],compact,0xa9964a)
 inlay(f,.046*d,y+.093,.311*d,.039,.011,.006,[0x544122,brass],compact)
 pearFlower(f,x,y,.21+side*.71,.042,false,compact)
 pearFlower(f,-.045*d,-.052,.61+side,.021,true,compact)
 f.egg(rouge,...face(-.04*d,y+.121,.006),.009,.012,.006,0,compact?6:9)

 if(!compact)f.egg(edge,...face(-.043*d,y+.126,.011),.0027,.0042,.002,0,6)
}
// Eight panels captured between ebony stiles. The ink and silk are
// slightly proud of the warm paper. No alpha-cut textures or decals.
function panel(b,l,f,i,compact){
 const a=i*PI*.25
 const steps=compact?6:10
 l.frame(0,0,0,a,l=>{
    l.add(surface(steps,compact?14:24,(u,v)=>{
       const x=2*u-1,y=(v-.5)*.56
       const fringe=(1-x*x)*sin(PI*v)**.76
       const ink=col(i%3?0x914022:0x913923).lerp(col(i%3?0xffce76:0xffba68),.28+.72*fringe)
       ink.lerp(col(0xffedc8),.532*fringe)
       ink.multiplyScalar(.961+.038*cos(u*37.69)+.021*sin(v*69.11))
       return [...at(x,y),u,v,ink]
    }),WHITE,90)
 })
 b.frame(0,0,0,a,b=>{
    const path=[-.277,-.22,-.15,0,.15,.22,.277].map(y=>at(-1,y,.0008))
    b.tube(ash,path,.0103,compact?8:14,compact?5:7,.0103,WOOD)
 })
 f.frame(0,0,0,a,f=>{
    const path=[-.254,-.223,-.161,0,.161,.223,.254].map(y=>at(-1,y,.0114))
    f.tube(metal,path,.0024,compact?6:12,4,.0024)
    blossom(f,i,compact)
    for(const dir of pair){
       const pts=[[-.987,.177],[-.784,.177],[-.643,.21],[-.296,.21],[0,.189],[.296,.21],[.643,.21],[.784,.177],[.987,.177]]
       const p=pts.map(([x,y])=>at(x,dir*y,.0046))
       f.tube(lacquer,p,.0042,compact?17:25,5,.0042)
       f.box(brass,...at(0,dir*.223,.005),.024,.024,.008,0,0,0,PI/4)
       f.box(pine,...at(0,dir*.223,.010),.014,.014,.004,0,0,0,PI/4)
       f.rod(walnut,at(-.984,.251*dir,.008),at(.984,.251*dir,.008),.008,.008,0,6)
       if(!compact){
          for(let side of pair)f.egg(straw,...at(.72*side,.194*dir,.009),.0045,.0045,.003,0,6)
          f.rod(edge,at(-.953,.246*dir,.014),at(.953,.246*dir,.014),.0018,.0018,0,5)
       }
    }
 })
}
function collar(b,f,dir,compact){
 // A dark bent-wood rebate hides the cut ends of the bamboo strips.
 // Make the octagons coincide with the panel corners.
 const section=[[.251,.219,ash],[.263,.225,walnut],[.271,.236,brass],[.283,.232,metal],
   [.286,.214,pine],[.319,.21,pine],[.324,.224,brass],[.334,.223,straw],[.343,.208,lacquer],
   [.366,.142,plum],[.379,.083,metal]]
 const course=section.map(([y,r,c])=>[dir*y,r,c])
 if(dir<0)course.reverse()
 b.frame(0,0,0,oct,g=>turn(g,0,0,0,course,8))
 b.cyl(iron,0,.371*dir,0,.088,.017,.088,0,16)
 b.cyl(brass,0,.384*dir,0,.071,.014,.061,0,16)
 for(let i=0;i<8;i++){
    const a=(i+.5)*PI/4
    f.frame(0,0,0,a,f=>{
       const ht=y=>dir*y
       const pts=[[0,ht(.242),.217],[0,ht(.267),.238],[0,ht(.292),.247],
         [0,ht(.312),.242],[0,ht(.336),.234],[0,ht(.365),.254]]
       f.tube(metal,pts,.009,compact?6:10,compact?5:7,.006)
       f.egg(pine,...pts[5],.0121,.0141,.0113,GLAZE,compact?8:12)
       f.ring(brass,0,ht(.36),.253,.0114,.0025,half,0,0,compact?9:14,5)
       if(!compact)f.egg(jade,...pts[2],.009,.012,.006,0,9)
    })
    f.frame(0,0,0,i*PI/4,g=>{
       // A folded ruyi end on the dark blue band between the mouldings.
       for(const hand of pair){
          const seq=[[.004,.301,.2],[.029,.294,.2],[.046,.305,.2],[.061,.309,.2],[.078,.301,.2]]
          g.tube(brass,seq.map(([x,y,z])=>[hand*x,y*dir,z]),.0038,compact?7:12,5,.0029)
       }
       g.egg(straw,0,.302*dir,.202,.01,.009,.006,0,compact?6:9)
       if(!compact)g.egg(pine,0,.302*dir,.207,.005,.005,.003,0,7)
    })
 }
}
// The turned collar is an octagon. Fit the underside ornament to the
// apothem of its actual two sloping sections, including all eight seams.
function pan(f,compact){
 const h=z=>{
    const r=z/cos(oct)
    return r<.142?-.379+(r-.083)*(.013/.059):-.366+(r-.142)*(.023/.066)
 }
 for(let i=0;i<8;i++)f.frame(0,0,0,i*PI/4,g=>{
   // Rolled copper lip, then a recessed leaf in green enamel. Their edges
   // share the same curved profile, with a narrow solder line between.
   const leaf=(w0,z0,z1,pad,dark,light)=>{
     g.add(surface(compact?6:10,compact?9:14,(u,v)=>{
        const t=2*u-1,z=lerp(z0,z1,v)
        const radial=Math.pow(sin(PI*v),.706)
        const dx=(.001+w0*radial*(.855+.32*v))*t
        const ridge=.008*radial*(1-t*t)
        const sheen=.77*(1-t*t)*radial+.133*u
        return [dx,h(z)-pad-ridge,z,u,v,col(dark).lerp(col(light),sheen)]
     }),WHITE,GLAZE)
   }
   leaf(.042,.104,.191,.0011,0x693816,0xd59145)
   leaf(.0357,.109,.186,.0035,0x072632,0x165f69)
   const keel=[.116,.125,.138,.149,.163,.172,.181].map(z=>[0,h(z)-.0045-.008*sin(PI*(z-.109)/.077)**.706,z])
   g.tube(straw,keel,.002,compact?7:12,5,.0012)
   for(let a of pair){
      const bind=[[.044,.124],[.051,.137],[.057,.153],[.059,.165],[.056,.174],[.049,.175],[.047,.169]]
      const turn=bind.map(([x,z])=>[a*x,h(z)-.0008,z])
      g.tube(metal,turn,.0029,compact?8:14,5,.0019)
      g.egg(straw,a*.047,h(.168)-.001,.168,.0047,.0037,.0047,GLAZE,compact?6:8)
   }
   g.egg(ash,0,h(.152)-.012,.152,.014,.0039,.014,GLAZE,compact?8:12)
   g.egg(brass,0,h(.152)-.014,.152,.01,.0048,.01,GLAZE,compact?8:12)
 })
 f.ring(metal,0,-.375,0,.099,.0046,half,0,0,compact?24:48,5)
 f.ring(straw,0,-.378,0,.098,.0021,half,0,0,compact?24:48,5)
}
function hanger(b,f,compact){
 // Alternating planes make a pair of real interlocked links. The last
 // crimp meets the boss of the existing twelve-spoke chandelier.
 b.cyl(metal,0,.401,0,.038,.029,.033,0,compact?8:12)
 b.ring(brass,0,.437,0,.033,.0069,0,0,0,compact?13:21,6)
 b.ring(metal,0,.472,0,.024,.006,0,half,0,compact?11:19,6)
 b.cyl(plum,0,.544,0,.009,.121,.009,0,8)
 for(let h of pair){
    const p=Array.from({length:14},(_,i)=>{
       const a=i*PI*.383
       return [h*.0082*cos(a),.491+i*.0087,h*.0082*sin(a)]
    })
    f.tube(h>0?rouge:metal,p,.0048,compact?13:24,5,.0048)
 }
 b.cyl(iron,0,top-.002,0,.021,.029,.022,0,10)
 b.cyl(straw,0,top-.014,0,.024,.009,.024,0,10)
 // A shallow finial below the socket. Its closed core is included in the
 // physical masonry, not just the relief which fades in the distance.
 turn(b,0,0,0,[[-.458,.015,pine],[-.447,.038,pine],[-.419,.046,jade],[-.407,.038,brass],
    [-.392,.054,iron],[-.381,.058,metal]],compact?12:20)
 b.cyl(iron,0,-.449,0,.017,.016,.017,0,9)
 f.ring(straw,0,-.45,0,.034,.0031,half,0,0,compact?12:21,5)
}
function braid(b,f,compact){
 const n=compact?23:37
 // A pair of crossing red cords, with the two lobes in alternating
 // planes. The drop stays inside the original clearance at the doorway.
 b.tube(rouge,[[0,-.45,0],[.001,-.482,.014],[0,-.518,0],[0,-.551,-.015],[0,-.582,0]],.0039,compact?12:20,6,.0041)
 for(let s of pair){
    const points=Array.from({length:n+1},(_,i)=>{
       const a=tau*i/n
       return [.0431*sin(a)+s*.0147,-.518+.0525*cos(a),s*.014*cos(2*a)+.007*sin(a)]
    })
    b.tube(s>0?rouge:carmine,points,.0053,n,compact?5:7,.0053)
 }
 // A small carved bi secured by a continuous silk thread through its
 // bore. The copper wire sits on the bevel, never through the porcelain.
 const ctr=-.518
 f.ring(0x106064,0,ctr,0,.0176,.0083,0,0,0,compact?14:23,compact?7:10)
 for(const side of pair){
    f.ring(straw,0,ctr,.0067*side,.0205,.0017,0,0,0,compact?16:28,5)
    f.ring(jade,0,ctr,.0071*side,.0158,.0024,0,0,0,compact?16:28,6)
    const path=Array.from({length:n+1},(_,i)=>{
       const a=tau*i/n,t=.059*cos(a)
       return [side*(.019*sin(2*a)+.013*sin(a)),ctr+t,side*(.0152*sin(a)+.0032*cos(a))]
    })
    f.tube(side<0?0x5f171b:carmine,path,.0038,n,compact?5:7,.0038)
 }
 for(let y of [-.465,-.568]){
    b.cyl(plum,0,y,0,.018,.018,.017,0,12)
    for(const s of pair)f.ring(brass,0,y+s*.004,0,.016,.0019,half,0,0,compact?10:14,5)
 }

 turn(b,0,0,0,[[-.612,.035,plum],[-.607,.039,metal],[-.6,.037,brass],[-.597,.031,lacquer],
    [-.577,.021,rouge],[-.573,.021,straw],[-.564,.011,metal]],compact?10:16)
 // A pleated silk bundle, separate fine ends and a wrapped crimp.
 const silk=compact?16:32
 const row=[[-.839,.009],[-.816,.024],[-.775,.024],[-.708,.019],[-.652,.018],[-.618,.026],[-.608,.029]]
 const shaft=y=>.0124*((y+.609)/.23)**2
 b.add(surface(silk,6,(u,v,i,k)=>{
    const [h,r]=row[k],a=tau*u+.31*v,rr=r*(i%2?.813:1)
    const y=h+(k?.0001:.004*sin(19*a))
    return [shaft(y)+rr*sin(a),y,rr*cos(a),u,v,
      tint(i%2?0x852120:0xc03a20,.754+.24*sin(v*PI))]
 }),WHITE)
 b.cyl(rouge,shaft(-.838),-.837,0,.01,.004,.01,0,10)
 const count=compact?15:27
 for(let i=0;i<count;i++){
    const a=i*tau/count
    const path=Array.from({length:7},(_,k)=>{
       const u=k/6,y=-.607-u*(.226+.014*cos(2.29*i))
       const angle=a-.169*u+.072*sin(a*2+3*u)
       const r=.023+.0035*sin(3*a)+.009*u*u*u-.005*sin(PI*u)
       return [shaft(y)+r*sin(angle),y,r*cos(angle)]
    })
    f.tube([carmine,rouge,0xd75828,0x8f2220,0xe16832][i%5],path,.0037,compact?6:10,compact?4:5,.00142)
 }
 if(!compact){
    for(let j=0;j<3;j++)f.ring(j===1?brass:rouge,0,-.608+j*.005,0,.037-j*.002,.0023,half,0,0,21,5)
 }
}
// The twelve beams on the tree's lighting wheel run into this mortised
// boss. Its underside is visible through the two suspension links. Aged
// bronze folded petals and timber occupy distinct layers on the same cone.
function socket(b,f,compact){
 const h=r=>.623+.209*(r-.051)
 b.cyl(iron,0,.704,0,.041,.186,.036,0,compact?16:24)
 turn(b,0,0,0,[
    [.612,.034,iron],[.614,.048,metal],[.619,.051,brass],
    [h(.051),.051,metal],[h(.157),.157,0x5d3020],
    [.646,.169,brass],[.648,.172,metal],[.659,.173,plum],
    [.67,.184,walnut],[.681,.202,walnut],[.689,.2,plum],
    [.695,.204,metal],[.7,.206,brass],[.705,.2,iron],
    [.723,.217,plum],[.734,.221,walnut],[.776,.221,0x582c20],
    [.787,.212,walnut],[.792,.218,metal],[.8,.218,iron],
    [.812,.201,walnut],[.814,.035,plum]
 ],compact?24:48)
 // The ribs curl from the inner ring to the dowels, cutting a scalloped
 // silhouette under the edge. They stay inside the surrounding wheel.
 for(let i=0;i<12;i++){
    const a=tau*(i+.247)/12
    f.frame(0,0,0,a,g=>{
       g.add(surface(compact?4:6,compact?6:10,(u,v)=>{
          const w=u*2-1,q=sin(PI*v),z=.053+.097*v
          const x=w*(.0014+.021*Math.pow(q,.69)*(.55+.72*v))
          const depth=(1-w*w)*q
          return [x,h(Math.hypot(x,z))-.002-.011*depth,z,u,v,
             col(0x183b3d).lerp(col(0x599787),.54*depth+.29*u)]
       }),WHITE,GLAZE)
       g.egg(0xc27f43,0,.642,.16,.0081,.0069,.0081,GLAZE,compact?6:8)
       if(!compact){
         const vein=[0,.105,.256,.463,.632,.842,1].map(v=>{
            const z=.053+.097*v
            return [0,h(z)-.002-.011*sin(PI*v),z]
         })
         g.tube(metal,vein,.0021,11,5,.0015)
         g.egg(straw,0,h(.099)-.013,.099,.0046,.0034,.0055,GLAZE,6)
       }
       // Projecting tongue of the dark socket and the exposed end pin.
       g.box(0x4b2022,0,.755,.222,.083,.078,.049,WOOD)
       g.box(0x945128,0,.723,.232,.081,.019,.044)
       g.egg(brass,0,.711,.234,.009,.007,.009,GLAZE,compact?6:8)
    })
 }
 f.ring(straw,0,.644,0,.152,.0026,half,0,0,compact?24:48,5)
 f.ring(0x58251c,0,.672,0,.186,.0044,half,0,0,compact?24:48,5)
}
export function pearWorks(compact,b,l,f,section=null){
 section?.('shade')
 for(let i=0;i<8;i++)panel(b,l,f,i,compact)
 const a=b.n,t=f.n
 section?.('rims')
 for(let dir of pair)collar(b,f,dir,compact)
 pan(f,compact)
 section?.('chain')
 hanger(b,f,compact)
 for(let [g,start] of [[b,a],[f,t]]){
    for(let i=start;i<g.n;i++)if(!g.code[i])g.code[i]=GLAZE
 }
 section?.('socket')
 socket(b,f,compact)
 section?.('knot')
 braid(b,f,compact)
}
export function pearLamp(s,[x,y,z]){
 const {w,b,l,p}=s,k=1.013
 if(__DEBUG__&&b.audit)(b.audit.lamps??=[]).push({x,z,low:y-.852*k,high:y+.815*k,r:.271*k,hanging:true})
 b.frame(x,y,z,0,()=>{
    l.frame(x,y,z,0,()=>fine(b,f=>pearWorks(w.compact,b,l,f)),k)
 },k)
 const halo=glow(p,w.maps.glow,0xffa347,x,y,z,1.617*k,.157)
 // A slight change in the halo, anchored to the source below the ceiling.
 w.actors.push(({t})=>{halo.material.opacity=.151+.009*sin(t*1.74+.117*sin(t*4.13))+.004*sin(6.293*t)})
}

// Fine woven silk and light falloff confined to the existing tree-house
// light batch. Derivatives attenuate warp and weft before they can alias.
// Fibres stay on the panel UVs. No screen-space pattern follows the gaze.
const weave=`
 if(pearUV.z>.5){
   vec2 p=pearUV.xy;
   float middle=sin(3.14159265*p.y);
   vec2 q=p*vec2(6.2831853*84.,6.2831853*241.);
   vec2 wave=sin(q+.21*sin(p.yx*127.23))*(1.-smoothstep(vec2(.64),vec2(3.14),fwidth(q)));
   vec2 uv=p*vec2(3.,9.);
   vec2 tile=abs(fract(uv)-.5);
   float w=max(.022,min(.16,1.48*fwidth(uv.x)));
   float d=abs(tile.x+tile.y-.5);
   float damask=(1.-smoothstep(.005,.005+w,d))*(1.-smoothstep(.023,.137,fwidth(uv.y)));
   float eyelet=1.-smoothstep(.038,.038+w,abs(length(tile)-.141));
   float pattern=max(damask,.62*eyelet)*(1.-smoothstep(.033,.148,fwidth(uv.y)));
   vec2 seed=vec2(.36*p.x+.029*p.y,.89*p.y);
   float vein=texture2D(vaporLace,seed).g;
   float scatter=texture2D(vaporLace,seed*vec2(1.7,2.1)+vec2(.067,.342)).r;
   float rough=.863+.172*vein+.105*scatter;
   float thread=1.+.083*wave.x+.061*wave.y+.084*wave.x*wave.y;
   float shade=1.-.32*exp(-19.*min(p.x,1.-p.x))-.371*pow(1.-max(0.,middle),3.);
   float pulse=1.+.023*sin(2.32*airT+.36*cos(airT*5.92))+.008*sin(8.137*airT);
   vec3 warmth=mix(vec3(1.,.967,.941),vec3(1.,.91,.739),dusk);
   outgoingLight*=warmth*rough*thread*shade*pulse*(1.-.104*pattern);
 }
 #include <opaque_fragment>
`
export function dressLantern(s){
 const source=s.w.pal.light,paper=source.clone()
 paper.customProgramCacheKey=()=>'stagwood-weft'
 paper.onBeforeCompile=q=>{
   source.onBeforeCompile(q)
   q.vertexShader='attribute float atlas; varying vec3 pearUV;\n'+q.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npearUV=vec3(uv,step(89.5,atlas)*(1.-step(90.5,atlas)));')
   q.fragmentShader='varying vec3 pearUV;\n'+q.fragmentShader.replace('#include <opaque_fragment>',weave)
 }
 s.p.traverse(o=>{if(o.material===source)o.material=paper})
}
