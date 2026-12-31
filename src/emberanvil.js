// Cast bronze anvil, forging bed and the short rough blade. The flat die
// and the tongs both reference steelLevel, in millimetres throughout.
import {T,lit,PI,tau,cos,sin,abs,max,min,clamp,sqrt,lerp,smooth,vec,col,tint,surface,WHITE,group,mesh,Batch} from './base'
import {sweep,ramp,pa,side,X,Y} from './carving'
import {turn,pair,weld} from './craft'
import {rib,stamp,shaped,metal,steel,coal,shadow,raven,ash,jade,night,sea,red,wine,gilt,copper,amber,fleck,tan,grain,chestnut,cabochon,clothKit} from './anvilcraft'
import {steelLevel,blankThickness} from './irontools'
const basalt=0x303342,tin=0x796864,shade=0x251f2a,patina=0x1a5b59,green=0x254645,brass=0xb77c42
const crown=steelLevel-blankThickness*.5
function cast(b,rows,x=0,z=0){
 const shape=[[-1,0],[-1,.68],[-.797,1],[.797,1],[1,.68],[1,0],[1,-.68],[.797,-1],[-.797,-1],[-1,-.68]]
 b.add(surface(10,rows.length-1,(u,v,i,k)=>{
   const [y,r,d,c,dx=0]=rows[k],[a,q]=shape[i%10]
   return [x+dx+a*r,y,z+d*q,u,v,c]
 }),WHITE)
}
function stage(b){
 cast(b,[[0,586,257,shade],[14,618,268,basalt],[36,624,268,0x68484a],[52,591,251,0x866a5e],
   [59,584,243,shade],[63,577,238,brass],[89,574,238,tin],[106,549,226,basalt],[109,0,0,basalt]],0,7)
 cast(b,[[95,497,191,shade],[112,481,188,brass],[128,432,188,green],[142,398,182,night],[152,391,177,brass],
    [164,381,172,amber],[183,365,165,copper],[264,352,157,shade],[382,305,140,night],[407,293,141,shade],
    [443,267,139,green],[539,263,149,green],[684,324,179,basalt],[759,374,217,raven],[763,0,0,shade]])
 for(let y of [211,377,441,599,654]){
    let W=y<300?368:y===377?319:y===441?287:y===599?296:321
    let D=y<300?174:y<450?158:y<630?173:193
    cast(b,[[y-14,W-20,D-14,copper],[y-7,W,D,brass],[y,W+2,D+3,gilt],
       [y+5,W,D,amber],[y+12,W-14,D-11,copper]])
 }
 for(let d of pair){
   for(let f of pair){
      const pts=side([[191,515,97],[244,454,100],[276,347,103],[319,211,126],[389,164,123],[459,176,114],[465,267,111],[439,285,111],[411,251,105],[441,244,98]],d)
      const q=pts.map(([x,y,z])=>[x,y,z*f])
      sweep(b,q,[10,41,55,57,71,54,44,35,22,1.12],[green,0x48817a,0x6c875c,brass,copper],.81,11,33,X)
      rib(b,q.map(([x,y,z])=>[x,y,z+23*f]),[4,11,17,15,12,8,6,1.43],metal,X,.818,7,27)
      for(let j=0;j<3;j++){
         b.egg(brass,d*(525-j*79),78,f*243,15.4,15.4,7.86,0,9)
      }
   }
   b.frame(333*d,481,0,d*PI*.5,l=>{
      l.egg(patina,0,0,-43,83,105,47,0,14)
      l.ring(brass,0,-36,52,93,16.41,.24,0,0,25,7)
      l.ring(copper,0,53,15,34,9.71,0,1.571,0,19,6)
      cabochon(l,0,41,0,1.63,tan)
   })
 }
}
function mask(b,fire){
 for(let d of pair){
    b.frame(0,416,168*d,d<0?PI:0,l=>{
       l.egg(green,0,0,0,229,179,44,0,25)
       l.egg(patina,0,-39,24,132,109,55,0,20)
       l.egg(shade,0,-74,51,103,61,45,0,19)
       for(let i=-2;i<=2;i++){
          const x=32*i,H=92-10*abs(i)
          l.rod(brass,[x,-70-H*.5,101-6*abs(i)],[x,-70+H*.5,103-6*abs(i)],5.931,5.85,0,9)
       }
       for(let e of pair){
          let path=[[10,6,64],[53,2,77],[96,-4,63],[121,-42,62],[124,-91,58],[105,-118,56],[71,-134,49],[1,-144,61]]
          rib(l,side(path,e),[39,26,24,22,20,19,16,23],[brass,gilt,copper,brass],X,.973,9,25)
          const horn=side([[77,106,24],[141,158,19],[211,159,16],[254,119,7],[255,81,6],[224,61,12],[212,93,31],[239,109,36]],e)
          rib(l,horn,[23,26,32,27,21,18,12,1.931],[patina,brass,gilt,copper,gilt],Y,.738,10,26)
          l.egg(coal,e*113,54,42,61,49,23,0,14,0,0,.244*e)
          l.ring(copper,e*111,51,61,43,8,0,0,0,25,7)
          l.ring(amber,e*111,51,68,37,4.8,0,0,0,23,6)
          l.egg(0xd55b27,e*108,51,66,32,32,21,0,13)
          l.egg(shade,e*105,51,81,11,22,7,0,11)
          l.egg(fleck,e*95,65,86,5.61,5.61,3.81,0,7)
          rib(l,side([[15,35,58],[68,84,69],[121,109,66],[162,112,62],[201,96,51],[209,66,54]],e),
             [14,25,26,19,14,2.61],[patina,0x68ac91,brass],Y,.844,9,22)
          l.egg(tin,e*31,-7,94,36,27,21,0,14)
          l.egg(shade,e*37,-14,108,16,11,11,0,9)
          for(let i=0;i<3;i++){
             const y=-20-i*35
             const line=side([[126,y+17,35],[162,y+6,31],[205,y+9,32],[239,y+26,16],[256,y+42,6]],e)
             rib(l,line,[16,15,8,7,.418],i%2?brass:0x477b65,Y,.816,7,13)
          }
       }
       cabochon(l,0,99,61,1.823,0xe65026)
       rib(l,[[0,25,93],[0,74,86],[0,121,79],[0,152,57]],13.73,metal,X,.741)
    })
    fire.frame(0,416,168*d,d<0?PI:0,l=>{
       l.egg(0xff490b,0,-73,64,88,49,33,0,15)
       l.egg(0xff972f,0,-78,83,66,35,15,0,13)
    })
 }
}
function pointIron(b){
 // The right shoulder is deliberately lower. The two real jaws slide
 // under and over the glowing stock without intersecting the flat die.
 cast(b,[[655,306,168,basalt,-11],[678,343,183,0x363849,-16],[721,395,199,0x4b5162,-28],
    [749,423,219,basalt,-28],[761,417,211,tin,-39],[771,376,204,0x52505a,-53],[783,0,0,raven,-59]])
 cast(b,[[765,343,176,copper,-72],[787,329,179,0x393849,-97],[818,321,181,0x333444,-124],
    [842,320,185,0x414455,-155],[856,313,187,0x4b5163,-193],[866,295,182,0x565567,-214],
    [crown-9,289,179,0x979097,-214],[crown,282,171,0x988d8c,-214],[crown,.16,.16,0x6d6e79,-214]])
 for(let d of pair){
   b.box(raven,-169,788,d*186,587,44,13)
   for(let i=-3;i<=3;i++)b.egg(steel[2],-173+i*83.47,788,d*195,9.64,10.11,5.278,0,9)
   for(let i=0;i<4;i++){
       const x=88+i*19,y=772+i*4.63
       b.box(i%2?tin:raven,x,y,d*88.26,14.61,65.44-i*11,45.21,0,.028,0,-.13)
   }
 }
 sweep(b,[[-334,795,0],[-476,804,0],[-562,808,0],[-621,812,0],[-713,812,0]],
   [62.17,81.476,70.13,48.83,6.77],[raven,0x4a5167,0x656983,0xd7c9a8],1.414,18,22,Y)
}
export function roughSword(){
 const stock=group(),b=new Batch()
 stock.name='赤铁剑胚'
 const rows=[[-669,.42,.05],[-645,19.5,4.14],[-571,42.14,6.863],[-504,44.21,7.251],
 [-113,48.76,7.6],[79,49,7.6],[99,38,7.6],[112,32.71,7.6],[188,32.71,7.6],[202,28,7.6],[202,.2,.166]]
 const edge=[[0,1],[.766,.67],[1,0],[.766,-.67],[0,-1],[-.766,-.67],[-1,0],[-.766,.67]]
 const heat=ramp([0xaf2614,0xfe5123,0xff9b3b,0xffdb85,0xffb963,0xf86624,0xa32411])
 const g=surface(8,rows.length-1,(u,v,i,j)=>{
    const [x,r,h]=rows[j],[Z,Y]=edge[i%8],level=heat(v,.946+.171*abs(Z))
    return [x,steelLevel+Y*h,711+r*Z,u,v,level]
 })
 const m=lit(WHITE,{emissive:0xff3f05,emissiveIntensity:.853,side:T.DoubleSide,shininess:38,specular:0x76503f,vertexColors:true})
 const billet=mesh(stock,g,m)
 billet.name='热刃'
 return {stock,m,billet}
}
export function anvil(parent,kit=clothKit()){
 const root=group(parent,0,0,711),b=new Batch(),f=new Batch()
 root.name='饕餮砧'
 stage(b);mask(b,f);pointIron(b)
 const iron=stamp(root,b,kit.metal,'衔火饕餮 · 铁砧')
 const light=stamp(root,f,new T.MeshBasicMaterial({vertexColors:true}),'炉眼')
 const blank=roughSword()
 parent.add(blank.stock)
 return {root,iron,light,...blank}
}
