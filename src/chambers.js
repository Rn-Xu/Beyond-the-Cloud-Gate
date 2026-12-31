// Rooms of the floating house. Every prop sits on its own shelf or a level
// tabletop. Items with an action get a point at the handhold or moving part.
import {T,PI,half,sin,cos,clamp,smooth,vec,group,mesh,glow,Batch,WOOD,GOLD,GLAZE,STONE,WHITE} from './base'
import {gilt,wire,bronze,teal,malachite,flourish,turn,pair,fine} from './craft'
import {table,carpet,cushion,scroll,book,bookcase,vessel} from './studio'
import {alchemy} from './crucible'
import {teahouse,scribes,plum,censer,vapour} from './atelier'
import {chest} from './cranechest'
export {chest} from './cranechest'
import {bookPull,pull,caseOpening} from './redvolume'
import {movingPart} from './joinery'
import {hanging} from './scrollwork'
import {point} from './interest'
import {lantern} from './lantern'
import {dispensary} from './dispensary'
import {alcove} from './alcove'
import {silkAtlas} from './silkatlas'

export function desk(s,x,y,z,angle,key,title='观云'){
 const {b,w}=s
 b.frame(x,y,z,angle,()=>{
   carpet(b,3.019,1.831,0x49566b)
   b.frame(0,.021,0,0,()=>table(b,2.121,.813,.805,1))
   fine(b,f=>f.frame(0,.829,0,0,()=>scribes(f)))
   b.frame(.022,.016,.699,0,()=>cushion(b,.352,teal))
 })
 point(s,key,[x,y+.983,z],title,'Read the scroll',r=>r.read(key),{range:2.693})
}
export function stand(b,x,y,z,scale,mode=0){
 b.frame(x,y,z,0,()=>{
   table(b,.632,.599,.931)
   fine(b,f=>f.frame(0,.937,0,0,()=>{
     if(mode===1)vessel(f,0,0x66c2b6)
     else if(mode===2)censer(f,.476)
     else plum(f,.591,0x5cb9ac,392+x*7)
   }))
 },scale)
}

function vault(s,y){
 const {w,p,b}=s
 // A shelf slides into a wall pocket. The moving volume clears the threshold
 // at the same time as the books. There is never an invisible second door.
 const X=-3.127,Z=2.163,W=2.037
 for(let [x,z,d,h] of [[-5.807,Z,3.308,.158],[-1.198,Z,1.862,.158],[-.331,3.693,.178,3.253]]){
   b.box(0xbd734c,x,y+1.731,z,d,3.477,h,WOOD,0,0,0,d*.39,1.231)
   for(let f of [.169,2.838,3.373])b.box(teal,x,y+f,z,d+.023,.139,h+.03)
   for(let f of [.251,2.763,3.458])b.box(gilt,x,y+f,z,d+.029,.019,h+.033)
 }
 b.box(0x6e2d1e,X,y+3.106,Z,2.167,.764,.166,WOOD)
 b.plane(0xffdf8a,X,y+3.128,Z-.093,1.994,.43,GOLD,0,PI)
 b.box(gilt,X,y+2.731,Z,2.128,.082,.212)
 for(let d of pair){
   b.box(0x803d22,X+d*1.066,y+1.41,Z,.088,2.79,.264,WOOD)
   b.box(gilt,X+d*1.064,y+1.41,Z-.133,.046,2.772,.049)
 }
 // Flush brass tracks indicate where to stand clear. The base of the case
 // rides 8.5 mm above the floor. The track and screws remain below the shoe.
 fine(b,f=>{
    for(let d of pair){
       const center=X-1.141,z=Z-.429+d*.171
       f.box(0x50372a,center,y+.0029,z,4.413,.0056,.047,WOOD)
       f.box(0xb48853,center,y+.0067,z,4.402,.0027,.022,73)
       for(let i=0;i<12;i++){
          f.cyl(0x754730,center+(i-5.5)*.389,y+.0078,z,.0054,.0012,.0054,73,9)
       }
    }
 })
 const caseB=new Batch()
 caseB.compact=w.compact
 caseB.frame(0,0,0,PI,()=>{
    bookcase(caseB,W+.074,2.679,.509,137,{kind:1,slot:caseOpening(caseB)})
 })
 const slide=movingPart(s,caseB,X,y,Z-.429,(W+.119)*.5,2.693,.259,[-2.281,0],
    (_p,r)=>r?.has('shelf')?smooth(r.elapsed('shelf'),.226,.62):0,'藏书暗门')
 bookPull(w,slide)
 slide.guard=()=>w.realm.message('书架停住了','Mind the shelves','让开脚下的滑轨，书架就会继续移动。','Step clear of the track. The bookcase will keep moving.',2.847)
 const glint=glow(p,w.maps.glow,0xffb454,X-pull.x,y+pull.y+.073,Z-.807,.241,.293)
 w.actors.push(({t})=>{glint.visible=!w.realm?.has('shelf');glint.material.opacity=.17+.119*sin(3.544*t)})
 point(s,'shelf',[X-pull.x,y+pull.y+.027,Z-.824],'拉动朱卷','Pull the red binding',(r)=>{
    r.obtain('shelf')
    r.message('卷后有风','A breath through the books','书架正在移开，进去看看。','Step into the hidden room.')
 },{range:3.481,when:r=>!r?.has('shelf')})
 hanging(s,-1.221,y+1.654,Z-.174,.992,PI,'卷里乾坤')
 // A screen-divider, ceiling and public-facing side of the secret study.
 for(let k=0;k<5;k++){
   b.box(0x773a22,-7.389+k*.827,y+1.542,Z-.127,.043,2.57,.042,WOOD)
 }
 b.frame(-3.437,y,3.686,0,()=>carpet(b,4.919,2.45,0xa54932))
 hanging(s,-4.598,y+1.902,5.086,1.031,PI,'云外有鹤')
 b.frame(-5.873,y,4.131,PI,()=>bookcase(b,1.986,2.297,.513,713,0))
 b.frame(-1.843,y+.026,4.239,PI,()=>table(b,1.251,.68,.92))
 fine(b,f=>f.frame(-1.852,y+.954,4.228,PI,()=>censer(f,.761)))
 vapour(s,-1.844,y+1.636,4.241,1.083)
 chest(s,X,y+.027,4.142,'crane')
}


export function chambers(s,y,top){
 const {b,w,p}=s
 teahouse(s,-3.583,y,-2.394,PI,'tea-home')
 b.frame(-6.997,y,-2.416,half,()=>bookcase(b,2.846,2.417,.566,220,1))
 stand(b,-5.646,y,-4.038,.938)
 stand(b,3.014,y,-2.617,.898,2)
 b.frame(2.921,y,-1.042,half,()=>carpet(b,2.612,1.727,0x8e352b))
 b.frame(2.982,y+.015,-1.1,-half,()=>table(b,2.006,.711,.91))
 fine(b,f=>{
   f.frame(2.938,y+.937,-1.715,0,()=>plum(f,.532,0xa7d4bc,744))
   f.frame(2.921,y+.926,-.822,-half,()=>censer(f,.581))
   f.frame(2.938,y+.927,-.331,-half,()=>scroll(f,.393,.072))
 })
 vapour(s,2.92,y+1.47,-.82,.789)
 point(s,'incense',[2.776,y+1.382,-.824],'焚香观时','Burn time incense',r=>r.incense(),{range:2.509})
 // The dispensary stores medicine and scrolls against its own partitions.
 dispensary(s,-4.764,y,4.748)
 b.frame(-7.004,y,3.316,half,()=>bookcase(b,2.841,2.485,.513,847,1))
 b.frame(-4.681,y,2.365,0,()=>carpet(b,3.612,2.594,0x37475a))
 alchemy(s,-4.631,y+.017,2.274,1.194,PI)
 stand(b,-6.767,y,1.411,1.012,1)
 b.frame(2.751,y,4.748,PI,()=>bookcase(b,2.05,2.371,.481,411,1))
 b.frame(2.694,y,3.279,PI,()=>table(b,1.937,.867,.884))
 fine(b,f=>f.frame(2.618,y+.884,3.277,PI,()=>scribes(f)))
 point(s,'letters',[2.601,y+.965,3.226],'展信钤印','Read and seal the letter',r=>r.read('letters',true))
 // The public library and the secret room share a genuine cut-through.
 vault(s,top)
 silkAtlas(s,top)
 b.frame(-7.024,top,.315,half,()=>bookcase(b,1.963,2.783,.544,533,0))
 alcove(s,top)
 b.frame(2.341,top,-4.274,0,()=>bookcase(b,1.281,2.527,.536,267,1))
 stand(b,1.872,top,1.483,1.083,2)
 b.frame(1.732,top,-.912,0,()=>carpet(b,2.266,2.636,0x3d6c66))
 b.frame(1.771,top+.018,-.862,0,()=>cushion(b,.471))
 point(s,'quiet',[1.771,top+.476,-.86],'入定听风','Enter stillness',r=>r.meditate(),{range:1.983})
 hanging(s,2.89,top+1.615,4.946,1.233,PI,'山海有信')
 for(let h of [y,top]){
   for(let x of [-3.43,2.015]){
     const Z=h===y?2.064:-1.764
     lantern(s,x,h+2.747,Z,.792,true,h+3.515)
     if(x<0)lantern(s,x,h+2.781,-Z,.658,true,h+3.597)
   }
 }
}
