// A three-strike rice cake. Each press moves the same physical mallet.
// The three pieces fly separately into a woven bamboo steamer.
import {T,PI,tau,half,sin,cos,sqrt,abs,lerp,smooth,damp,max,min,clamp,hypot,pow,vec,group,col,tint,rng,Batch,lit,flat,surface,WHITE,WOOD,STONE,GLAZE} from './base'
import {pair,gilt,wire,bronze,teal,malachite,weld,turn,flourish,lotusBoss,leafRelief,fine} from './craft'
import {pa,plume,sweep,X,Y,glaze} from './carving'
import {pastryHare} from './pastryhare'
import {booth} from './booth'
import {pantry} from './pantry'
import {table,vessel,teaSet,carpet} from './studio'
import {vapour,plum} from './atelier'
import {lantern} from './lantern'
import {plaque} from './insignia'

const clay=0xa2502a,cedar=0xb16434,wheat=0xffc97c,plank=0xd68a45,barley=0xd59c52,umber=0x652e19,cream=0xffeeca
const dark=0x1d2825,charcoal=0x363437,leaf=0x3d9666,jade=0x78c8ae,ivory=0xfff6db,honey=0xf7902c
import {H,M,Z,S,B,steamer,poundBowl} from './kilnware'
import {ingredients} from './herbsweet'
import {riceBatch} from './mooncakes'
import {sweetJar,sugarX,sugarZ} from './sweetjar'
export {bun} from './mooncakes'
function riceProps(q){
 const {p,detail,solid,b,fixed,furniture}=q
 const y=H
 furniture(.061,B,3.987,1.344,y,2)
 // Storage alcove, ingredients, cups and a step for the small cook.
 fixed(()=>{
    b.contact(S,H+.002,B,1.541,1.39,.619)
    turn(b,-1.052,0,-.066,[[.001,.459,umber],[.069,.493,gilt],[.114,.423,clay],[.192,.434,clay],[.216,.478,plank],[.219,0,cedar]],20)
    b.contact(-1.052,.004,-.066,1.581,1.346,.51)
 })
 solid(-1.052,0,-.066,.388,1.528,.31,true)
 detail(f=>{
    f.frame(M,y,Z,0,()=>f.contact?.(0,.004,0,1.247,1.057,.581))
    f.contact?.(sugarX,y+.0021,sugarZ,.524,.523,.684)
    f.frame(.059,0,-1.148,0,()=>carpet(f,2.643,1.251,0x923619))
 })
}
function work(q){
 const {w,p,action}=q,guard=pastryHare(w,p)
 const cage=steamer(p,w),mill=poundBowl(p,w),food=riceBatch(w,p),syrup=sweetJar(p,w)
 const {lid}=cage,{items,glutinous}=food
 const steam=[-1,0,1].map(i=>vapour(q,S+i*.167,H+.475,B+.071*cos(i*4),.832+.094*i,0xffebe1))
 const sand=new T.InstancedMesh(new T.SphereGeometry(1,6,4),flat(0xffe5ac),29)
 sand.frustumCulled=false;p.add(sand)
 const dummy=new T.Object3D()
 const steps=['press-a','press-b','press-c']
 const count=r=>steps.reduce((n,k)=>n+(r.has(k)?1:0),0)
 const strike=(r,j)=>{
    if(r.has('buns')){
       r.obtain('hare-talk')
       r.message('团雪','Tuanxue',r.has('awaken')?'今天的云带着桂花香。':'街尾有座星台。把团子放上去，试着一笔连起五颗星。',r.has('awaken')?'The clouds smell like sweet olive tonight.':'Set the cakes on the altar. Join the five stars in one stroke.')
       return true
    }
    const i=count(r)
    if(i===3)return false
    if(i>0&&r.elapsed(steps[i-1])<.824)return true
    r.obtain(steps[i])
    // During the guided visit the tally and the moving pestle are visible
    // together. Don't cover Tuanxue's expression with a modal-sized notice.
    if(w.festival?.attending&&!j.vr){
       if(i===2)r.message('三杵已成','All three strikes','看右手边的竹蒸笼。','Look for the bamboo steamer on your right.',2.2,['basket'])
       return true
    }
    r.message('玉兔捣月  '+(i+1)+' / 3','Mooncakes  '+(i+1)+' / 3',i<2?'再落一杵。面对石臼按互动，也能向下划一笔。':'等笼盖打开，去旁边的蒸笼取团子。',i<2?'Interact again or draw a downward slash.':'The lid will rise. Take the cakes beside the mortar.',2.73)
    return true
 }
 action('mortar',[M,1.232,Z],'和团雪捣桂花团','Pound rice with the hare',strike,{range:3.315,weight:.157,tolerance:.42,when:r=>count(r)<3})
 action('hare',[-.89,1.658,.601],'和团雪说话','Speak to the hare',(r,j)=>{
    if(count(r)<3)return strike(r,j)
    if(!r.has('buns'))return r.message('团雪','Tuanxue','看我左手边，蒸笼里有三只小兔。','Look in the steamer on my left.')
    strike(r,j)
 },{range:3.738,tolerance:.442,when:r=>!w.festival?.attending||!r.has('press-c')||r.has('buns')})
 action('basket',[S,1.365,B],'取桂花团','Take the mooncakes',r=>{
    r.obtain('buns');w.sound.event('arrive')
    if(w.festival?.attending)return r.message('桂花团在手','Mooncakes in hand','转身往街尾走，把三只团子放到双角前的供盘里。','Turn toward the far end of the street. Offer the cakes to Fuchun.',5.954,['altar'])
    r.message('桂花团入笼','Mooncakes ready','去对面挑盏鱼灯，或往街尾星台给负春送点心。','Visit the lantern shop or bring the cakes to the star altar.',5.34)
 },{range:2.882,weight:.57,tolerance:.373,when:r=>r.has('press-c')&&r.elapsed('press-c')>2.461&&!r.has('buns')})
 const centre=vec(-91.406,27.43,97.318)
 const mortarAt=p.localToWorld(vec(M,1.232,Z))
 let last=-10
 w.actors.push(({pos,t})=>{
    const r=w.realm
    p.visible=pos.distanceToSquared(centre)<(w.compact?29:41)**2
    if(!p.visible)return
    const n=count(r),phase=n?r.elapsed(steps[n-1]):1e4

    const done=n===3?phase:0,take=r.has('buns')?r.elapsed('buns'):0
    const talk=1-smooth(r.elapsed('hare-talk'),0,1.423)
    const bearing=guard.animate(t,pos,phase,done,talk)
    if(n&&last<.409&&phase>=.409&&phase<.8)w.sound.event('pestle',{at:mortarAt,n})
    last=phase
    cage.open(done)
    food.bake(phase,done,take,bearing)
    syrup.press(phase)
    for(let i=0;i<3;i++){
       steam[i].position.x=S+.149*(i-1)+.036*sin(t+i)
       steam[i].visible=done>.646&&take<1.87
    }
    const h=clamp((phase-.394)/.52)
    sand.visible=h>0&&h<1
    if(sand.visible){
       for(let i=0;i<sand.count;i++){
          const a=i*2.398,r=.114+h*(.225+.14*sin(i))
          dummy.position.set(M+r*sin(a),H+.322+sin(PI*h)*(.259+.376*(i%5)/4),Z+r*cos(a))
          dummy.scale.set(.009,.014,.01).multiplyScalar(1.4*sin(h*PI))
          dummy.updateMatrix();sand.setMatrixAt(i,dummy.matrix)
       }
       sand.instanceMatrix.needsUpdate=true
    }
 })
 return {p,guard,lid,items,glutinous,strike,count,cage,mill,food,syrup,recovery:r=>clamp(r.elapsed(steps[count(r)-1])/.824)}
}
export function kitchen(s,shop){
 const q=booth(s,shop)
 pantry(q)
 riceProps(q)
 ingredients(q)
 s.w.kitchen=work(q)
}
