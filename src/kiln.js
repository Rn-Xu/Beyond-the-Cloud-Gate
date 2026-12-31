import {T,PI,half,tau,sin,cos,min,max,smooth,clamp,lerp,abs,vec,col,group,mesh,lit,flat,glow,surface,tint,Batch,WOOD,GOLD,STONE,PAVE,GLAZE,WHITE} from './base'
import {turn,malachite,teal,gilt,wire,bronze,leafRelief,flourish,pair,fine} from './craft'
import {table,cushion,vessel} from './studio'
import {handThrown,preset} from './porcelain'
import {point} from './interest'
import {potter} from './potter'
const ox=-11.583,oz=2.617,height=.918
const ivory=0xffefd6,iron=0x392327,lacquer=0x903b26,rouge=0xb73222,crimson=0x741c24
const glazes=[['雨过天青','Rain jade'],['夜海蓝','Midnight blue'],['日照金','Amber'],['胭脂红','Rouge']]
function parasol(s){
 const {b}=s,X=ox-.723,Y=3.854,Z=oz
 const n=20
 turn(b,X,.046,Z,[[0,.29,malachite],[.108,.272,teal],[.187,.182,gilt],[.36,.148,bronze],[.404,.171,wire],[.431,.115,malachite],[.49,.087,iron],[2.617,.079,iron],[2.663,.112,gilt],[2.791,.092,wire],[2.87,.121,rouge],[3.774,.075,lacquer],[3.832,.126,gilt],[3.924,.146,bronze],[4.023,.067,wire],[4.124,.026,gilt]],16)
 // The silk scallops dip between bamboo ribs. Three rows of embroidery
 // follow each stretched panel right across its sagging outer edge.
 b.frame(X,Y,Z,half,()=>{
   for(let i=0;i<n;i++){
     const a=tau*i/n
     const at=(u,v,d=0)=>{
       const q=a+tau*u/n,r=v*(2.279-.053*sin(u*PI)*v*v)
       return [sin(q)*r,-v*(.576+.34*v)-.114*v*sin(u*PI)+d,cos(q)*r]
     }
     b.add(surface(6,13,(u,v,k,h)=>{
       let color=h===12||h===7?0xec9c47:h>=11?crimson:h%3===2?0xc44329:i%2===0?0xa82524:0xc9382b
       return [...at(u,v),u,v,tint(color,.943+.11*cos(tau*u)+.084*v)]
     }),WHITE)
     b.tube(0x60281c,[0,.23,.48,.72,1].map(v=>at(0,v,-.021)),.024,10,6,.012)
     b.rod(0x995939,[0,-1.022,0],at(0,.571,-.032),.021,.015,0,6)
     b.egg(gilt,...at(0,1),.05,.077,.05,0,9)
     fine(b,f=>{
       for(let v of [.138,.687,.947,1])f.tube(v===1?bronze:wire,[0,.25,.5,.75,1].map(u=>at(u,v,-.006)),.009,7,5)
       for(let d of pair){
         const q=(u,v,h)=>at(.5+d*u,v,-.019-h)
         leafRelief(f,q,[.007,.761],[.325,.86],.043,[ivory,gilt,wire],.085,9,.015)
       }
       if(i%4===0){
          const [x,y,z]=at(0,1)
          f.rod(gilt,[x,y,z],[x,y-.172,z],.009,.009,0,5)
          f.egg(teal,x,y-.203,z,.052,.072,.052,0,9)
          turn(f,x,y-.517,z,[[.0,.048,crimson],[.081,.04,rouge],[.219,.024,crimson],[.237,.039,gilt],[.264,.023,wire]],9)
       }
     })
   }
 })
}
function tools(b){
 // Brushes, modelling spatulas, a mixing bowl and inlaid powder cups.
 turn(b,.976,0,-.221,[[0,.107,iron],[.022,.118,bronze],[.254,.11,teal],[.287,.115,gilt],[.299,.104,wire],[.294,.092,bronze],[.031,.087,iron],[.031,0,iron]],20)
 for(let k=0;k<6;k++){
   const a=k*tau/6,s=sin(a),c=cos(a),h=.434+.133*cos(4*k)
   const p=t=>[.976+.12*t*s,t*h,-.221+.103*t*c]
   b.rod(k===1?lacquer:0xe59b49,p(.096),p(1.167),.013,.019,0,7)
   b.rod(iron,p(1.167),p(1.233),.019,.019,0,7)
   b.rod(wire,p(1.225),p(1.253),.019,.024,0,7)
   b.rod(ivory,p(1.252),p(1.387),.024,.007,0,8)
 }
 const colors=[0x289e8b,0x224978,0xe6a049,0xbd3026]
 b.box(0x713522,1.046,.017,.14,.884,.034,.294,WOOD)
 for(let i=0;i<4;i++){
   const x=.721+i*.214
   turn(b,x,.035,.139,[[0,.053,bronze],[.051,.094,ivory],[.069,.097,gilt],[.076,.081,wire],[.052,.079,ivory],[.046,.074,colors[i]],[.052,.041,colors[i]],[.053,0,colors[i]]],16)
 }
 turn(b,1.321,0,-.183,[[0,.098,teal],[.039,.124,teal],[.096,.164,ivory],[.108,.164,blueRim],[.117,.154,ivory],[.072,.129,0x9ba9a1],[.07,0,0x8dc4c4]],23)
 for(let d of pair)b.rod(d<0?bronze:gilt,[.393,.029,d*.319],[.583,.033,d*.126],.017,.011,0,7)
}
const blueRim=0x26476d
function courtyard(s){
 const {b,p,pad}=s
 for(let u=0;u<4;u++)for(let v=0;v<6;v++){
   if(u===0&&v===5)continue
   const x=-12.343+u*.771,z=.527+v*.797
   b.box((u+v)%2?0xb5b6a4:0xd7c4ad,x,-.069,z,.762,.242,.781,PAVE,0,0,0,.588,.597)
   pad(x,.052,z,.391,.4)
 }
 b.frame(ox,.052,oz,half,()=>{
    table(b,3.198,.896,height-.052,1)
    fine(b,f=>f.frame(0,height-.052,0,0,()=>{
       tools(f)
    }))
 })
 parasol(s)
 // The stool is off the aisle. Its real upper face can be used as a step.
 b.frame(-10.414,.052,4.206,0,()=>{
    turn(b,0,0,0,[[0,.315,iron],[.042,.361,bronze],[.065,.344,gilt],[.232,.256,lacquer],[.251,.32,gilt],[.299,.342,iron],[.302,0,iron]],12)
    fine(b,f=>f.frame(0,.295,0,0,()=>cushion(f,.328,0x46586d)))
 })
 pad(-10.414,.434,4.206,.341,.341,true)
}

function wheel(w,tableRoot){
 const a=new Batch(),shell=group(tableRoot)
 shell.name='山河瓶 · 拉坯轮'
 turn(a,0,0,0,[[0,.336,iron],[.028,.364,gilt],[.067,.351,lacquer],[.083,.296,bronze],[.11,.271,teal],[.134,.312,malachite],[.151,.314,wire],[.169,.298,bronze],[.176,0,teal]],40)
 a.draw(shell,w.pal.arch)
 const b=new Batch(),root=group(shell,0,.178,0)
 turn(b,0,0,0,[[0,.343,lacquer],[.011,.389,teal],[.034,.401,gilt],[.046,.4,wire],[.057,.391,lacquer],[.078,.38,teal],[.084,0,0x67504b]],56)
 for(let i=0;i<18;i++)b.frame(0,.083,0,i*tau/18,()=>{
    leafRelief(b,(x,z,q)=>[x,.002+q,z],[0,.231],[0,.365],.035,[gilt,bronze,wire],.037,8,.008)
 })
 for(let r of [.219,.372])b.ring(wire,0,.084,0,r,.008,half,0,0,46,6)
 b.draw(root,lit(WHITE,{vertexColors:true,side:T.DoubleSide,specular:0x5a4323,shininess:24}))
 return {root,shell}
}
// Vertex correspondence between successive clay profiles makes the old
// vessel physically draw down to a lump and rise into its new silhouette.
function lathe(w,root){
 const mat=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:73,specular:0x886165})
 const bowl=mesh(root,handThrown(preset),mat,0,.088,0)
 bowl.scale.setScalar(.687);bowl.name='山河瓶'
 const shine=glow(root,w.maps.glow,0xffbb55,0,.456,0,1.432,.014)
 let previous=null,last=null,shade=0,start=-80,end=-80,newly=false
 const set=(line,c,t,animate)=>{
   const g=handThrown(line||preset,c)
   previous=animate?bowl.geometry:null
   if(!previous)bowl.geometry.dispose()
   bowl.geometry=g
   if(previous&&previous.attributes.position.count!==g.attributes.position.count){previous.dispose();previous=null}
   if(previous){
     start=t;end=t+2.744;newly=last!==line
     const attrs={}
     for(let key of ['position','normal','color']){
        const attr=g.attributes[key]
        attrs[key]=attr.array.slice()
        attr.setUsage(T.DynamicDrawUsage)
     }
     bowl.userData.temp=attrs
     bowl.frustumCulled=false
   }
   last=line;shade=c
 }
 const draw=(t,v)=>{
    const elapsed=t-start,k=smooth(elapsed,.269,1.969)
    if(previous&&t<end){
       const attrs=bowl.userData.temp
       for(let key of ['position','normal','color']){
          const target=bowl.geometry.attributes[key],dst=target.array,from=previous.attributes[key].array,to=attrs[key]
          for(let i=0;i<dst.length;i++)dst[i]=lerp(from[i],to[i],k)
          target.needsUpdate=true
       }
       const form=newly?sin(k*PI):0,fire=sin(smooth(elapsed,0,2.744)*PI)
       bowl.scale.set(.687+.017*form,.687-.445*form,.687+.017*form)
       mat.emissive.set(0xe58631).multiplyScalar(.399*fire)
       root.rotation.y=.131*t+tau*3*smooth(elapsed,0,2.744)
       shine.material.opacity=.379*fire
    }else{
       if(previous){
         for(let key of ['position','normal','color']){
           const target=bowl.geometry.attributes[key]
           target.array.set(bowl.userData.temp[key]);target.needsUpdate=true
         }
         previous.dispose();previous=null;delete bowl.userData.temp;bowl.frustumCulled=true
       }
       bowl.scale.setScalar(.687)
       root.rotation.y=.131*t;mat.emissive.set(0x000000)
       shine.material.opacity=v?.021:.171+.067*sin(t*2.886)
    }
 }
 function sync(){
   const r=w.realm,j=w.journey,line=r?.vessel||null,palette=r?.glaze||0
   if(line!==last||shade!==palette){
      if(previous){previous.dispose();previous=null;delete bowl.userData.temp}
      set(line,palette,j.t,!!line&&r.elapsed('wheel')<.244&&j.mode==='play')
   }
   draw(j.t,line)
 }
 return {bowl,sync}
}
export function pottery(s){
 const {w,p}=s
 courtyard(s)
 const tableRoot=group(p,ox,height,oz)
 tableRoot.rotation.y=half
 const {root,shell}=wheel(w,tableRoot)
 const {bowl,sync}=lathe(w,root)
 const guard=potter(w,tableRoot)
 s.solid(ox,height,oz,.275,.967,.275,true)
 s.solid(ox,height,oz+1.058,.223,.738,.315,true)
 s.solid(ox-.196,height,oz-.974,.13,.593,.127,true)
 tableRoot.name='西院 · 入云窑'
 const centre=p.localToWorld(vec(ox,height+.512,oz)),delta=vec(),fwd=vec()
 function ready(){
   const j=w.journey,r=w.realm
   if(!r||j.mode!=='play'||j.fly||j.riding||j.arm||r.elapsed('wheel')<2.822)return false
   delta.subVectors(centre,j.pos)
   if(delta.lengthSq()>2.79**2)return false
   if(w.sight(j.pos.x,j.pos.y,j.pos.z,delta,1,0)<.938)return false
   fwd.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
   if(j.vr&&w.vr?.heading)fwd.copy(w.vr.heading)
   return fwd.dot(delta.normalize())>.391
 }
 function shape(line){
   if(!ready())return false
   const r=w.realm
   requested=-100;r.vessel=line;r.obtain('wheel');r.obtain('pottery')
   w.sound.event('summon')
   r.message('山河瓶 · '+glazes[r.glaze][0],'Memory vase • '+glazes[r.glaze][1],r.view?'新器已成。旧印仍在，画 ∨ 即可回去。':'在喜欢的地方站稳，画 ∨ 留印。离开后画 ∨ 就能回来。',r.view?'Draw ∨ to revisit your saved place.':'Draw ∨ on foot to save a place. Draw it elsewhere to return.',7)
   return true
 }
 const paint=r=>{
    if(r.elapsed('wheel')<2.81)return
    r.glaze=(r.glaze+1)%4;r.obtain('wheel')
    w.sound.event('stone',r.glaze)
    r.message('换釉 · '+glazes[r.glaze][0],'Glaze • '+glazes[r.glaze][1],'这层釉在火里会变色。再试一盏？','The colour changes in the fire. Try another bowl.',3.5)
 }
 const enabled=(r,j)=>j.mode==='play'&&!j.riding&&!j.fly&&!j.arm&&r.elapsed('wheel')>2.822
 let requested=-100,trail=-1
 const ask=(r,j)=>{requested=j.t;trail=j.startTrail;r.trace('clay')}
 const a=point(s,'clay-throw',[ox+.041,height+.49,oz],'画一只山河瓶','Draw your vessel',ask,{range:2.731,facing:.388,when:()=>ready()})
 point(s,'glaze',[ox+.168,height+.108,oz-1.03],'蘸釉换色','Change glaze',paint,{range:2.31,weight:.017,facing:.735,when:(r,j)=>!!r.vessel&&enabled(r,j)})
 point(s,'potter',[ox+.127,height+.526,oz+.994],'和小满说话','Ask the potter',r=>{
    r.obtain('talk-potter');w.sound.event('stone',1)
    if(!r.vessel)r.message('小满 · 守窑灵','Xiaoman • Kiln keeper','「用指尖画出一个瓶子的一边，我来替你转轮。」','“Draw one side of a vase for me. I’ll spin it into shape.”',5.6)
    else if(!r.view)r.message('小满 · 守窑灵','Xiaoman • Kiln keeper','「找块喜欢的地方站住，画个山谷 ∨。那地方就归你啦。」','“Draw ∨ somewhere you love. Carry that place with you.”',5.6)
    else r.message('小满 · 守窑灵','Xiaoman • Kiln keeper','「去哪儿都能画 ∨ 回来。在归印上再画，就把它收回来。」','“Draw ∨ to go back. Draw it at the marker itself to lift the spell.”',5.6)
 },{range:2.612,weight:.031,facing:.681,when:enabled})
 const ritual={ready,wants:()=>ready()&&(!w.realm.vessel||w.journey.vr&&w.journey.startTrail===trail&&w.journey.t-requested<9.5),shape,bowl,shell,guard,tableRoot,paint}
 w.kiln=ritual
 w.actors.push(({t,pos})=>{
    tableRoot.visible=pos.distanceToSquared(centre)<38**2
    if(!tableRoot.visible)return
    sync()
    guard.animate(t,pos,w.realm)
    const poured=!!w.realm?.vessel
    a.zh=poured?'重画瓶身':'画一只山河瓶';a.en=poured?'Reshape the vessel':'Draw your vessel'
 })
 return ritual
}
