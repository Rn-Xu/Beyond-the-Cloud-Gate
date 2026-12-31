// 桂月坊后柜. Each jar has an explicitly cylindrical label course.
// The maker's paper bends at each of its meridians and lies with its
// back on the actual glazed facets. Heights are in metres.
import {T,PI,tau,half,sin,cos,abs,lerp,clamp,smooth,pow,min,max,vec,col,tint,rng,canvasMap,surface,lit,mesh,group,Batch,WHITE,GLAZE} from './base'
import {weld,pair} from './craft'
import {FIBRE} from './springclay'
export const strains=['艾草','梅子','桂花','莲子','糯米','杏仁','茯苓','枣泥','芝麻','麦芽','蜜饯']
// The last value is the height factor. Each cloth is coloured by its
// kitchen use, distinct from the glaze of the vessel under it.
const dress=[
 [0x366963,0xa02d20,.187,.85],[0x82392c,0x9b3228,.178,.984],[0x598b83,0x9f2918,.191,1.046],
 [0x96a893,0xbd6433,.194,.908],[0x3f6d84,0xaf3126,.202,.973],[0xa06537,0x205575,.188,.945],
 [0x76a699,0x2c7375,.184,.847],[0x7b3430,0x214c70,.183,1.028],[0x2b6267,0x295371,.198,.966],
 [0xc49762,0x1e7374,.176,.891],[0x268476,0xb6381a,.189,.923]
]
export function pantryJars(){
   const rows=[]
   for(let d of pair)for(let i=-2;i<=2;i++){
      const k=i+2+(d>0?5:0),s=.947+.033*cos(k*3.45)
      rows.push({k,x:d*2.443+i*.461,y:1.529,z:-2.449+.024*cos(k*8.237),yaw:.133*i+.11*sin(k*2.118),s})
   }
   rows.push({k:10,x:-3.512,y:.793,z:-.187,yaw:.169,s:.893})
   return rows
}
function trimmed(n,list){
   const g=surface(n,list.length-1,(u,v,i,j)=>{
      const a=tau*((i%n)/n-.5),[y,r,c]=list[j]
      const clay=tint(c,.99+.017*sin(a*5+y*14.21)+.031*cos(7*a+y*91.2))
      return [sin(a)*r,y,cos(a)*r,u,y*1.785,clay]
   })
   // The feet and the inside floors use a single fan at each pole.
   const idx=g.index.array,Tmp=new idx.constructor(idx.length-n*6)
   let t=0
   for(let i=0;i<idx.length;i+=3){
      if(i<n*6&&i%6===0||i>=idx.length-n*6&&i%6===3)continue
      Tmp[t++]=idx[i];Tmp[t++]=idx[i+1];Tmp[t++]=idx[i+2]
   }
   g.setIndex(new T.BufferAttribute(Tmp,1))
   weld(g,n)
   const N=g.attributes.normal
   for(let i=0;i<=n;i++){N.setXYZ(i,0,-1,0);N.setXYZ(N.count-1-i,0,1,0)}
   delete g.gridSize
   return g
}
export function storage(k,small){
   const [hue,cloth,r,h]=dress[k]
   const low=tint(hue,.417),light=col(hue).lerp(col(0xffeacc),k%2?.204:.341)
   const neck=k%3===1?.11:.114,gold=0xe8b45a,lip=0xa96c34,fired=0xa46843
   const n=small?24:32
   const band=[.43,.73,.53,.91,.75][k%5]
   const rows=[
      [.007,0,low],[.007,.101,fired],[0,.11,fired],[0,.13,fired],[.005,.135,low],
      [.017,.135,low],[.019,.135,gold],[.024,.133,hue],[.037,.776*r,low],
      [.063,.927*r,hue],[.085,.988*r,light],[.094,r,light],[.102,r,lip],[.106,r,light],
      [.116,r,light],[.289,r,hue],[.296,r,gold],[.3,r,low],[.306,r,hue],
      [.326,r*.962,hue],[.349,.158,hue],[.37,.128,low],[.386,.109,hue],[.408,.109,hue],
      [.419,.123,lip],[.43,.129,hue],[.445,.126,hue],[.448,.12,light],[.446,neck,low],
      [.427,.107,low],[.402,.096,low],[.382,.099,low],[.337,r*.864,low],[.29,r-.015,low],
      [.115,r-.015,low],[.064,r*.801,low],[.035,r*.621,low],[.032,0,low]
   ].map(([y,r,c])=>[y*h,r,c])
   const pottery=trimmed(n,rows)
   const edge=tint(cloth,.56),tilt=.841*k+.537
   const hem=small?32:48,flows=9+k%3
   const folds=[
       [.312,.211,1,.014,edge],[.318,.211,.98,.011,0xf2be83],[.322,.209,.958,.011,cloth],
       [.343,.192,.611,.006,cloth],[.364,.159,.422,.004,cloth],
       [.377,.14,.166,.001,tint(cloth,.872)],[.388,.116,0,0,edge],[.41,.116,0,0,edge],
       [.417,.137,.17,0,cloth],[.44,.15,.431,.001,cloth],[.456,.149,.46,.001,cloth],
       [.465,.136,.21,.001,tint(cloth,1.223)],[.461,.098,.18,.001,cloth],[.459,.053,.083,.0007,cloth],[.458,0,0,0,cloth]
   ]
   const weave=surface(hem,folds.length-1,(u,v,i,j)=>{
      const a=tau*(i%hem)/hem,[y,R,f,z,c]=folds[j]
      const rib=(.711*cos(a*flows+tilt-.493*v)+.231*sin(4*a-tilt)+.11*cos(16*a-.826*v+tilt))
      const rim=(.739*sin(a*4+tilt+.551)+.25*cos(a*6-1.374*tilt)+.138*rib)
      const radial=R+.0117*f*rib
      const value=.974+(.256+band*.213)*rib*min(f*1.94,1)-.111*abs(sin(a*flows+.33*v))
      return [sin(a)*radial,h*(y+z*rim),cos(a)*radial,u,y*h+.002*rim,tint(c,value)]
   })
   const raw=weave.index.array,cap=new raw.constructor(raw.length-hem*3)
   let end=0
   for(let i=0;i<raw.length;i+=3){
      if(i>=raw.length-hem*6&&i%6===3)continue
      cap[end++]=raw[i];cap[end++]=raw[i+1];cap[end++]=raw[i+2]
   }
   weave.setIndex(new T.BufferAttribute(cap,1))
   const N=weave.attributes.normal
   for(let i=0;i<=hem;i++)N.setXYZ(N.count-1-i,0,1,0)
   weld(weave,hem)
   delete weave.gridSize
   const tag=surface(4,2,(s,t,i,j)=>{
      // A 45 degree total sweep, split at every edge, including the
      // half-cell at either end on the smaller twenty-four-sided pot.
      const f=small?[0,.1666666667,.5,.8333333333,1][i]:s
      const a=(f-.5)*n/8,v=Math.floor(a),u=a-v
      const x=r*lerp(sin(v*tau/n),sin((v+1)*tau/n),u)
      const z=r*lerp(cos(v*tau/n),cos((v+1)*tau/n),u)
      const y=h*(.117+.169*t+.0098*(i===0||i===4?1:0)*(1-2*t))
      return [x,y,z+.00079,(k%6+.044+.912*f)/6,1-(Math.floor(k/6)+.955-.91*t)/2,WHITE]
   })
   delete tag.gridSize
   // Join the visible cut edge to the glazed wall. The front remains a
   // fraction of a millimetre off the ceramic even in the mobile mesh.
   const border=[0,1,2,3,4,9,14,13,12,11,10,5,0],p=tag.attributes.position
   const paperEdge=surface(12,1,(u,v,i)=>{
      const j=border[i]
      return [p.getX(j),p.getY(j),p.getZ(j)-.00079*(1-v),u,v,v?0xd0aa74:0x805239]
   })
   return {pottery,weave,tag,paperEdge,n,r,h,cloth,rows,folds}
}
function labelInk(){
   return canvasMap(1152,512,(ctx,W,H)=>{
      const rnd=rng(361978)
      ctx.fillStyle='#e4c884';ctx.fillRect(0,0,W,H)
      for(let [i,s]of strains.entries()){
         const rust=[0,2,3,7,10].includes(i),x=i%6*192,y=Math.floor(i/6)*256
         ctx.save();ctx.translate(x,y)
         const red=rust?'#8f3025':'#234052',paper=rust?'#f6db9e':'#e6deb1'
         let wash=ctx.createLinearGradient(13,5,149,252)
         wash.addColorStop(0,paper);wash.addColorStop(.64,rust?'#ecc78e':'#e7cc9d');wash.addColorStop(1,'#cb965b')
         ctx.fillStyle=wash;ctx.fillRect(0,0,192,256)
         for(let j=0;j<617;j++){
            ctx.globalAlpha=rnd(.016,.126)
            ctx.fillStyle=j%2?'#62301b':'#fffbd4'
            ctx.fillRect(rnd(0,182),rnd(0,255),rnd(2,17),rnd(.7,1.44))
         }
         ctx.globalAlpha=1
         ctx.strokeStyle=red
         for(let j of [0,7]){
            ctx.lineWidth=j?1.96:4
            ctx.beginPath();ctx.moveTo(17+j,36+j)
            ctx.quadraticCurveTo(33+j,36+j,33+j,20+j)
            ctx.lineTo(159-j,20+j);ctx.quadraticCurveTo(159-j,36+j,175-j,36+j)
            ctx.lineTo(175-j,220-j);ctx.quadraticCurveTo(159-j,220-j,159-j,236-j)
            ctx.lineTo(33+j,236-j);ctx.quadraticCurveTo(33+j,220-j,17+j,220-j)
            ctx.closePath();ctx.stroke()
         }
         ctx.fillStyle=red;ctx.textAlign='center';ctx.textBaseline='middle'
         ctx.font='bold 88px STXingkai, 华文行楷, KaiTi, STKaiti, "Kaiti SC","Noto Serif CJK SC",serif'
         ctx.fillText(s[0],92,85);ctx.fillText(s[1],89,171)
         ctx.fillStyle='#a73422';ctx.fillRect(131,184,24,29)
         ctx.strokeStyle=paper;ctx.lineWidth=1.66;ctx.strokeRect(134,187,18,23)
         ctx.beginPath();ctx.moveTo(138,194);ctx.lineTo(148,194);ctx.moveTo(143,190);ctx.lineTo(143,206)
         ctx.moveTo(138,203);ctx.lineTo(148,203);ctx.stroke()
         ctx.restore()
      }
   })
}
export function fastening(b,h,k){
   const gold=0xdb9744,warm=0xf0c881,twist=0xa6582c,tone=0xd1974e,H=.399*h
   const n=b.compact?32:48
   for(let d of pair){
      const r=.11977
      b.ring(d>0?warm:gold,0,H+d*.0034,0,r,.0037,half,0,0,n,b.compact?4:6)
      if(b.lod){const band=b.lod[b.lod.length-1];band[3]='ware';band[4]='cinch'}
      b.tube(d>0?warm:tone,[[0,H,.132],[d*.037,H+.025,.155],[d*.072,H+.021,.162],[d*.061,H-.002,.157],[d*.023,H-.004,.148],[0,H,.134]],.0049,b.compact?11:18,b.compact?5:7,.0048,FIBRE)
      const x=d*.041+.013*sin(k)
      b.tube(gold,[[0,H,.135],[d*.021,.379*h,.158],[x,.348*h,.207],[x*1.27,.326*h,.229],[x*1.44,(.286+.027*d)*h,.227]],.0042,b.compact?10:15,b.compact?5:6,.0039,FIBRE)
      b.egg(d>0?0xeac37a:0xc39751,x*1.44,(.286+.027*d)*h,.227,.00721,.011,.00721,0,7)
   }
   b.egg(twist,0,H,.134,.018,.0086,.013,0,11)
   b.egg(warm,0,H,.145,.009,.009,.006,0,9)
}
export function crockery(q){
   const {p,w}=q,paper=new Batch()
   q.detail(f=>{
      for(let {k,x,y,z,yaw,s} of pantryJars()){
         const {pottery,weave,tag,paperEdge,h}=storage(k,!!f.compact)
         f.frame(x,y,z,yaw,()=>{
            f.lod?.push([f.n,f.compact?24:32,37,'ware','bottle'])
            f.add(pottery,WHITE,GLAZE)
            f.lod?.push([f.n,f.compact?32:48,14,'ware','kerchief'])
            f.add(weave,WHITE,FIBRE);f.add(paperEdge,WHITE)
            fastening(f,h,k)
            f.contact?.(0,.0023,0,.501,.502,.586)
         },s)
         paper.frame(x,y,z,yaw,()=>paper.add(tag,WHITE),s)
      }
   })
   const map=labelInk()
   map.anisotropy=Math.min(4,w.renderer?.capabilities?.getMaxAnisotropy?.()??1)
   const seals=paper.draw(p,lit(WHITE,{map,vertexColors:true,specular:0x160c06,shininess:9}))
   seals.name='桂月坊 · 笺签'
}

// A hard foot sits on the flat ring in the dish below. A chamfer
// below the lip and a shallower inner wall leave room for nesting.
export const stackRise=.067
export function smallBowl(small,hue=0x387969,rank=0,top=true){
   const r=col(hue).lerp(col(0xecd9a0),.091*(rank%4))
   const under=r.clone().multiplyScalar(.493),inside=r.clone().lerp(col(0xfff6db),.814)
   const deep=col(0x143f4c).lerp(r,.19),pale=col(0xefddbe),glint=0xd09c5a
   const soft=top?1:.72,lip=rank%3?deep:glint
   return trimmed(small?16:24,[
     [.005,0,under],[.005,.071,0x926140],[0,.08,0x996d4e],[0,.098,0xb78956],
     [.006,.103,under],[.022,.103,r],[.031,.11,under],[.054,.131,r],[.109,.162,r],
     [.125,.17,pale],[.128,.171,lip],[.134,.174,lip],[.14,.177,pale],[.16,.187,r],
     [.164,.187,glint],[.166,.184,0xf1d695],[.166,.178,pale],[.161,.175,inside],
     [.14,.171,inside],[.101,.148,inside],[.077,.126,tint(inside,soft)],
     [.067,.111,tint(inside,soft)],[.067,.072,tint(inside,soft)],[.06,.057,tint(inside,soft)],[.059,0,tint(inside,soft)]
   ])
}
export function stack(b,k=1,hue=0x398576){
   for(let i=0;i<k;i++){
      const g=smallBowl(!!b.compact,hue,i,i+1===k)
      b.lod?.push([b.n,b.compact?16:24,24,'ware','bowl'])
      b.add(g,WHITE,GLAZE,new T.Matrix4().makeTranslation(0,stackRise*i,0))
   }
   b.contact?.(0,.002,0,.39,.39,.619)
}
