// Navigation is voluntary. Hiding the compass keeps local prompts, the
// camera and every physical interaction, including companion flight.
import {woodTrails,treeGoal} from './stagfolio'
import {steelQuests} from './starforging'
import {swordGoal} from './swordfolio'
import {shoal,cloudKey,fauna} from './bestiary'
import {vec,hypot,abs,min} from './base'

export const trails=['gate','seal','pearl','fire','bell','crane','elixir','pottery','return-view','moon','dipper','year','voyage','wish','seamoon','game','bamboo','forge','buns','fishlamp','awaken','inkroad','banxia','puppet','captain','navigator','angling','kindred','shoals','loom','windcall','graft','nectar','petals','kite','kiteflight','seed','reef','lamplight','silkwake','landscape','intopaper','climate','layout','homebird','twinmoons',...steelQuests,...woodTrails]
import {towerLanding} from './guideway'
export const validTrail=k=>k==='free'||trails.includes(k)?k:''
const seals=[0,4,2,3,1]
export function fulfilled(w,k){
 const i=trails.indexOf(k)
 return i>=0&&i<5?w.journey.saved.has(seals[i]):w.realm.has(k)
}
export function trailGoal(w,k){
 const r=w.realm,j=w.journey,p=j.pos
 if(!k||k==='free'||fulfilled(w,k))return null
 if(woodTrails.includes(k))return treeGoal(w,k)
 if(steelQuests.includes(k))return swordGoal(w,k)
 const has=r.has
 const mark=(id,zh,en,pos)=>({id,zh,en,pos,chosen:true})
 const at=(id,zh,en,x,y,z)=>mark(id,zh,en,vec(x,y,z))
 const focus=(key,zh,en)=>{
    const o=w.sightsByName?.get(key)
    return o?{...mark(o.site,zh||o.zh,en||o.en,o.parent.localToWorld(o.at.clone())),target:key}:null
 }
 if(['silkwake','landscape','intopaper','climate','layout','homebird','twinmoons'].includes(k)){
    if(w.dream?.field&&hypot(p.x-32.813,p.z-92.485)<29&&['layout','homebird','twinmoons'].includes(k)){
       if(k==='layout')return focus('pick-0','取印造屋 · 山行录可选印','Take a seal in the Journal')
       if(k==='homebird'){
          if(!w.cot?.house)return focus('pick-0','取竹庐印','Take the cottage seal')
          return has('teawisp')?focus('homebird','窗下等灵雀','Wait for Zhixue'):focus('teawisp','竹庐里斟茶','Pour tea in the cottage')
       }
       if(w.cot?.doors.length<2)return focus('pick-3','放两座月门','Place two moon gates')
       const a=focus('crossmoon-0'),b=focus('crossmoon-1')
       return a.pos.distanceToSquared(p)<b.pos.distanceToSquared(p)?a:b
    }
    if(w.dream?.field&&k==='climate'&&hypot(p.x-32.813,p.z-92.485)<29){
       const track=w.dream.field.track
       if(p.y>10.774+track.H+.314||j.fly)return focus('climate','云师亭 · 转天候仪','Turn the sky dial')
       const local=w.dream.scroll.worldToLocal(p.clone()),side=local.x>=0?1:-1
       let step=0,gap=Infinity
       for(let i=0;i<=track.n;i++){
          const [x,y,z]=track.at(side,i/track.n)
          const d=hypot(local.x-x,local.y-1.65-y,local.z-z)
          if(d<gap){step=i;gap=d}
       }
       const climbing=gap<1.865
       const at=track.at(side,climbing?min(1,(step+7)/track.n):0,.867)
       return mark(-7,climbing?'沿栈道登亭':'从卷轴边上山',climbing?'Climb to the pavilion':'Climb the margin stairs',w.dream.scroll.localToWorld(vec(...at)))
    }
    if(hypot(p.x,p.z-40)>18)return at(0,'浮生院二楼 · 蝶梦','Upstairs in the manor',0,2.191,35.986)
    if(p.y<5.251&&p.x<4.911)return at(0,'进门左侧上楼','Stairs to the left',5.304,2.15,35.947)
    if(p.y<5.806||p.x>4.15)return at(0,'沿木梯上楼','Up the stairs',5.304,5.09,43.843)
    if(!has('silkwake'))return focus('silkwake','西窗唤绣蝶','Wake the moth')
    return focus('landscape',has('landscape')?'长卷 · 入画':'书案 · 画山',has('landscape')?'Enter the scroll':'Paint the mountains')
 }
 if(k==='seed'||k==='reef'||k==='lamplight'){
    const x=p.x-89,z=p.z+30,d=x<-.42?-1:1
    if(hypot(x,z)>16||p.y>26)return at(3,'摘星楼南阶','South steps of Star Pavilion',89,23.7,-21.82)
    if(p.y>22.966&&abs(x)<2.359&&abs(z-8.224)>.896)return at(3,'回南桥上找贝门','South bridge gates',89,23.61,-21.82)
    if(p.y>21.777)return at(3,'走入水中的贝门','Enter the shell gate',89+d*3.46,22.334,-23.946)
    if(p.y>18.67&&z>1.091)return at(3,'沿水阶往下走','Down the submerged stairs',89+d*3.46,16.143,-30.441)
    if(!has('seed'))return focus('keeper','向螺君领海种','Ask for the sea seeds')
    if(!has('coral-west'))return focus('coral-west','碧枝 · 画一笔','Paint jade coral')
    if(!has('coral-east'))return focus('coral-east','金枝 · 画一笔','Paint gold coral')
    return focus('keeper','螺君赠珠','The keeper’s gift')
 }
 const pearl=()=>{
   if(!has('shoal'))return mark(2,'莲台前画 ○','Draw ○ by the lotus',w.nodes[2].pos)
   const x=p.x+86,z=p.z+54
   if(!j.fly&&z> -3.023&&p.y>6.128&&abs(x)<5.421&&z<13){
      const d=x<-.36?-1:1
      if(z>1.676)return at(2,'穿过朱桥','Cross the bridge',-86,7.32,-53.12)
      return at(2,'绕过莲台','Around the lotus',-86+2.317*d,7.32,z>-.103&&abs(x)<1.917?.629-54:-57.374)
   }
   if(z> -5.217&&p.y>5.979)return at(2,'沿灯下石阶入水','Down the stone steps',-86,5.98,-59.433)
   return focus('clam','下潜取珠','Take the pearl')
 }
 const stars=()=>{
   if(!has('steps'))return mark(3,'画 ∧ 借风','Raise a bridge ∧',w.nodes[3].pos)
   if(!j.fly&&p.x>77&&p.x<99.16&&abs(p.z+30)<12.8&&p.y<27.4){
      if(p.z> -25.439)return at(3,'过长桥去东侧','East across the pool',89,23,-25.982)
      if(p.x<92.553)return at(3,'绕向右边','Take the right path',92.892,23.051,-27.431)
      return at(3,'从东楼穿过','Through the east tower',100.676,23.081,-30.446)
   }
   if(k==='dipper'){
      const {shards,stars}=w.causeway
      const i=stars.findIndex((_,i)=>!has('sky'+i))
      if(i>=0){
         const a=shards[stars[i]].plane
         return at(3,'踏亮第 '+(i+1)+' 星','Step on star '+(i+1),a.x,a.y+.247,a.z)
      }
   }
   return focus('pole-star','引星入剑','Receive the star')
 }
 const lights=()=>towerLanding(w,focus)
 const tower=(name,key)=>{
    const slot=w.desks[name],a=slot.p.worldToLocal(p.clone())
    if(abs(a.x)<slot.W*.56&&a.y>-.166&&a.y<1.944&&a.z<slot.D+.77&&a.z>-.73)return focus(key)
    const lift=w.lifts.find(m=>m.key===name)
    return focus((lift.station?'call-':'lift-')+name+'-0',slot.doc.label+' · 乘莲台',slot.doc.en+' · Lift')
 }
 switch(k){
 case 'loom':return tower('sideW','loom')
 case 'windcall':return tower('sideE','talisman')
 case 'graft':return tower('highW','graft')
 case 'kite':return tower('highE',!has('tying-0')?'tying-0':!has('tying-1')?'tying-1':'kite')
 case 'kiteflight':
 case 'nectar':
 case 'petals':
 case 'captain':
 case 'navigator':
 case 'angling':
 case 'kindred':
 case 'shoals':{
    const b=w.ship
    const local=(x,y,z,zh,en)=>mark(-6,zh,en,b.space.world(vec(x,y,z),vec()))
    const u=b.space.attach(p)
    if(k==='kiteflight'&&!has('kite'))return trailGoal(w,'kite')
    if((k==='nectar'||k==='petals')&&!has('graft'))return trailGoal(w,'graft')
    if(k==='petals'&&has('nectar')){
       if(!j.fly)return mark(-6,'召剑飞往云海','Fly into open sky',p)
       if(!j.floor)return mark(-6,'此处可以踏莲','Sheathe to walk here',p)
       return at(-6,'找脚下没有岛的地方','Open sky, beyond the island',59,36,36)
    }
    if(!b.aboard()){
       if(j.fly&&u.length()<18||j.floor?.ship)return local(0,.21,0,'在船腰落脚','Land at midships')
       if(!j.fly&&p.y<5.132&&p.z>20.67&&p.z<51.4&&p.x> -9.55&&p.x<14.33){
          if(p.z<36.41&&p.x<3.411)return at(0,'进浮生院','Enter the house',.04,1.742,37.6)
          if(p.x<3.382)return at(0,'绕到楼梯后面','Behind the stairs',3.626,1.652,42.37)
          if(p.x<9.267)return at(0,'从梯下出东门','East door under stairs',9.517,1.607,43.612)
          return at(0,'栖鸾埠 · 登舟','Windship pier',12.228,1.304,39.574)
       }
       if(!b.atPort()&&(!j.fly||u.length()>45))return focus('return-boat','吹螺召舟','Call the ship')
       if(!j.fly&&p.x<12)return at(0,'浮生院东门外','Manor pier',14.467,1.25,39.562)
       return local(0,.21,0,'登上扶摇舟','Board the ship')
    }
    if(b.piloting)return {pos:p,zh:'掌舵中',en:'At the helm'}
    if(b.returning)return {pos:p,zh:'行舟中',en:'Under way'}
    const seat=u.y>2.596
    if(seat)return local(.045,.214,0,'到甲板上','Back to the deck')
    if(k==='nectar'||k==='petals'||k==='kiteflight'){
       const side=k==='kiteflight'?-1:1
       if(u.z<.947||abs(u.x)>2.54&&u.z<5.632)return local(0,1.11,1.684,'进船舱','Walk into the cabin')
       if(u.z<6.249)return local(0,1.218,6.584,'穿舱去船尾','Through to the stern')
       if(u.x*side<.632)return local(1.298*side,1.279,6.823,'从桅杆边绕过','Around the mast')
       if(side===1)return focus('nectar')
       const kite=w.kite
       if(kite.away&&kite.following)return mark(-6,'望向星光 '+min(3,kite.index+1)+'/3','Follow star '+min(3,kite.index+1)+'/3',kite.root.localToWorld(kite.spot.clone()))
       return focus(kite.away?'kite-in':'kite-out',kite.away?'回到绞盘前':'放鸢逐星',kite.away?'Stand by the reel':'Fly the kite')
    }
    if(k==='captain'){
       if(u.z>1.9)return local(0,1.134,.856,'走出船舱','Towards the bow')
       if(u.z> -2.966&&abs(u.x)<1.183)return local(u.x>0?1.54:-1.54,1,-2.873,'从桅杆旁走过','Past the mast')
       return focus('ship-wheel')
    }
    const here=shoal(b.root.position,w.dark.value)
    if(k==='angling'||k!=='navigator'&&(!has('angling')||k==='shoals'&&!has(cloudKey(here)))){
       if(u.z>2.41)return local(0,1.317,.671,'出舱，去右舷','Out to starboard')
       return focus('ship-fish','引来'+fauna[here].zh,'Lure a '+fauna[here].en)
    }
    if(u.z<1.83||abs(u.x)>2.104)return local(0,1.276,2.621,'进船舱','Enter the cabin')
    if(k==='kindred')return focus('ship-mirror','在水镜前结伴','Invite at the globe')
    const next=!has(cloudKey(2))?'peach':!has(cloudKey(3))?'stars':'manor'
    if(k==='navigator')return focus(next==='manor'?'chart-peach':'chart-'+next)
    if(!has(cloudKey(1))||w.dark.value>.557)return focus('chart-dusk',w.dark.value>.557?'日月盘 · 待日出':'日月盘 · 待入夜',w.dark.value>.557?'Turn to day':'Turn to night')
    return focus('chart-'+next)
 }
 case 'gate':return mark(0,'御剑穿圆门','Cross the ring',j.targets[0].pos)
 case 'seal':return mark(4,'对朱符划一剑','Slash the seal',w.nodes[4].pos)
 case 'pearl':return pearl()
 case 'fire':case 'dipper':return stars()
 case 'bell':return j.saved.size<4?j.target:mark(1,'叩响天钟','Ring the bell',w.nodes[1].pos)
 case 'seamoon':
    if(!j.saved.has(2))return pearl()
    if(p.y>=6.012)return at(2,'灯下入水','Dive under the lanterns',-86,5.388,-60.259)
    if(p.z> -63.271)return at(2,'穿过水下石门','Through the arch',-86,4.399,-64.328)
    return focus(has('tide-west')?'tide-east':'tide-west')
 case 'inkroad':
    if(has('awaken')){
       const next=w.inkroad?.goal()
       if(next)return next
       return at(-4,'在鳌首画一笔','Draw on the brow',-84,28.074,68.944)
    }
    // The five-star ritual awakens the gate on the forehead.
 case 'awaken':
    if(has('buns'))return has('offering')?focus('pentagram','一笔连五曜','Trace a star'):focus('altar','给负春送团子','Offer the cakes')
 case 'buns':
    if(has('press-c'))return focus('basket','取桂花团','Take the cakes')
    return focus('mortar','桂月坊 · 捣米','Pound the rice')
 case 'fishlamp':
    return r.draftDye>=0?focus('fish-tie','给鱼灯结穗','Tie the tassel'):focus('fish-try','千灯铺 · 染鱼灯','Dye a lantern')
 case 'game':return focus('weiqi','西亭对弈','West pavilion game')
 case 'bamboo':return focus('bamboo')
 case 'forge':return focus('forge')
 case 'year':return lights()
 case 'voyage':
    if(!has('year'))return lights()
    if(!has('voyage'))return lights()||w.ferry.goal()||focus('call-kun-0','南渡口唤鲲','Call at the south pier')
    return null
 case 'wish':return focus('wish-paper','银杏下留灯','Lantern under the tree')
 case 'moon':return focus('fox','后院访月白','Visit the moon fox')
 }
 const gate=abs(p.x)<3.19&&p.z>17.82&&p.z<32.91&&p.y<5.868
 if((gate||hypot(p.x,p.z-40)>18)&&!(k==='return-view'&&has('pottery')))return at(0,'走进浮生院','Enter the manor',0,2.191,35.986)
 switch(k){
 case 'banxia':return focus('banxia','摸摸半夏','Pet Banxia')
 case 'puppet':
    if(p.y>4.126)return at(0,'回到楼下','Go downstairs',5.287,4.161,43.152)
    if(p.x<2.491||p.z<38.157||p.z>41.736)return at(0,'楼梯下的小门','Arch beneath the stairs',3.786,1.425,39.847)
    return at(0,'照屋脊画猫耳','Trace the roof ears',4.365,1.565,39.449)
 case 'crane':
    if(p.y<5.251&&p.x<4.911)return at(0,'从左边上楼','Stairs on your left',5.304,2.15,35.947)
    if(p.y<5.251)return at(0,'沿木梯上楼','Up the stairs',5.304,5.09,43.843)
    return has('shelf')?focus('crane'):focus('shelf')
 case 'elixir':return !has('tea')?focus('tea-home'):!has('herb')?focus('cabinet'):focus('furnace')
 case 'return-view':
    if(has('pottery'))return r.view?mark(0,'画 ∨ 回到归印','Draw ∨ to return',vec(...r.view.slice(0,3))):mark(0,'站稳画 ∨ 留印','Draw ∨ to mark',p)
    // A vessel must be fired before a place can be stored.
 case 'pottery':
    if(p.x> -7.729&&p.x<7.12&&p.z<46&&p.z>33.39)return at(0,'从西边侧门出去','Out the west door',-7.934,1.783,40.213)
    return focus('clay-throw')
 default:return null
 }
}
