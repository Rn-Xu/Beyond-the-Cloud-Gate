import {mapleEntries,treeGoal} from './stagfolio'
import {forgeEntries,bladeRack,swordGoal} from './swordfolio'
import {vec} from './base'
import {sets,slots,limits,matches} from './siteplan'
function inkTray(w,txt){
 const e=w.edition,r=w.realm
 const back=r.has('homebird')&&w.cot?.house&&jCanTravel()?'<button data-homing>'+txt('归巢','Homecoming')+' ↗</button>':''
 function jCanTravel(){return !w.dream.travelling&&w.journey.mode==='play'}
 if(!e?.here()||!r.painting)return back?'<div class="inktray"><div class="inkhead"><b>'+txt('枝雪 · 归巢羽','Homing feather')+'</b>'+back+'</div></div>':''
 const buttons=sets.map(({zh,en,id},k)=>{
    const n=matches(e.plan,k)
    const full=n===limits[id]
    return '<button data-seal="'+k+'" class="'+(full?'move':'')+'">'+txt(zh,en)+' <small>'+n+'/'+limits[id]+'</small></button>'
 }).join('')
 const last=e.plan.at(-1)?.def
 const tool=last?'<button data-last-print>'+txt('收回末印 · '+last.zh,'Recall last · '+last.en)+'</button>':
    '<button data-sample>'+txt('一键造园 · 山居图','Place a garden')+'</button>'
 return '<div class="inktray"><div class="inkhead"><b>'+txt('点景 · 取印','Landscape seals')+'</b> '+e.plan.length+' / '+slots+back+tool+'</div><div class="studiojump">'+buttons+'</div><div class="inkhint">'+txt('选一枚印，拖动视角选位置。青色可落印。对着景物的朱印可挪动，挪动时低头可收回。','Pick a seal and look around. Place on cyan. A red seal lets you move an object. Look down while moving to recall.')+'</div></div>'
}
import {trails,trailGoal} from './trails'
import {onScrollTrail,toTheBook} from './guideway'

export function goalFor(j,w){
 if(w.moon?.race)return w.moon.goal()
 const r=w.realm,p=j.pos
 if(w.festival?.attending){const here=w.festival.goal();if(here)return here}
 if(w.ferry?.aboard||r.guide==='free')return null
 if(w.borrow?.on)return w.borrow.goal()
 if(j.riding?.key==='hallW')return {id:1,zh:'天阙宫 · 海天台',en:'Celestial lift',pos:j.pos.clone(),quiet:true}
 if(!r.guide&&(w.reef?.gateway()||j.bathing?.id===3&&j.depth>1.61)){
    if(!r.has('lamplight'))return trailGoal(w,'lamplight')
    if(j.depth>1.61)return null
 }
 if(w.ship.offered){
    const pos=w.ship.space.world(vec(1.213,.398,-.294),vec())
    return {id:-6,zh:w.ship.returning?'扶摇来迎':'登上扶摇',en:w.ship.returning?'Under way':'Board the ship',pos,chosen:true}
 }
 if(r.guide){
   const goal=trailGoal(w,r.guide)
   if(goal)return goal
 }
 if(w.dream?.travelling)return null
 if(!r.guide&&w.stag&&(j.floor?.site===-8||j.pos.distanceToSquared(w.stag.s.p.position)<15.6**2))return treeGoal(w)
 if(!r.guide&&w.smithy.close()){
    if(!r.sigil||r.ore>=0||r.damask)return swordGoal(w,!r.has('ironhall')?'ironhall':'bladeborn')
    if(!r.has('rim'))return swordGoal(w,'rim')
    return null
 }
 if(!r.guide&&w.dream?.field&&j.floor?.site===-7&&!j.fly){
    if(!r.has('layout'))return trailGoal(w,'layout')
    if(w.cot?.house&&!r.has('homebird'))return trailGoal(w,'homebird')
    if(!r.has('climate'))return trailGoal(w,'climate')
    return null
 }
 if(w.inkroad?.active)return w.inkroad.goal()
 if(!r.guide&&j.floor?.site===-5&&j.floor.petal===6&&r.openSky===7){
    const visit=w.ferry?.visit?.goal()
    if(visit)return visit
    const pos=w.inkroad?.points?.at(-1)
    if(pos)return {pos:pos.clone(),id:-5,chosen:true,zh:'沿原路返航',en:'Follow your line home'}
 }
 if(!j.fly&&j.floor?.site===1){
    for(const [key,entry] of Object.entries({sideW:'loom',sideE:'windcall',highW:'graft',highE:'kite'})){
       const {p:bench,W,D}=w.desks[key]
       const d=bench.worldToLocal(p.clone())
       if(!r.has(entry)&&Math.abs(d.x)<W*.52&&d.y> -4.44&&d.y<1.811&&d.z>-.49&&d.z<D+.623)return trailGoal(w,entry)
    }
 }
 if(w.ship.aboard()){
    const b=w.ship,u0=b.space.attach(p)
    if(!b.piloting&&!b.returning&&u0.z>5.52){
       if(r.has('kite')&&!r.has('kiteflight')&&u0.x<.193)return trailGoal(w,'kiteflight')
       if(r.has('graft')&&!r.has('nectar'))return trailGoal(w,'nectar')
    }
    if(w.ship.piloting||w.ship.returning||w.angling?.active)return null
    const u=w.ship.space.attach(p)
    if(u.z>1.42&&u.y<2.4&&Math.abs(u.x)<2.2){
       if(!r.has('kindred')&&r.has('angling'))return trailGoal(w,'kindred')
       if(!r.has('navigator'))return trailGoal(w,'navigator')
       return trailGoal(w,'shoals')
    }
    if(u.z< -1.12&&!r.has('captain'))return trailGoal(w,'captain')
    if(!r.has('angling'))return trailGoal(w,'angling')
    return null
 }
 if(!j.fly&&p.x>10.011&&p.x<20.241&&p.y<3.6&&Math.hypot(p.x-15.121,p.z-39.562)<5.19&&!r.has('captain'))return trailGoal(w,'captain')
 if(j.floor?.site===-4||p.distanceToSquared(vec(-84,27,97))<18**2){
   if(!r.has('fishlamp')&&(p.x>-80.716||r.draftDye>=0||r.has('buns')&&p.z>92))return trailGoal(w,'fishlamp')
   if(!r.has('buns'))return trailGoal(w,'buns')
   if(!r.has('awaken'))return trailGoal(w,'awaken')
   if(!r.has('inkroad'))return trailGoal(w,'inkroad')
   if(!r.has('fishlamp'))return trailGoal(w,'fishlamp')
 }
 const guide=toTheBook(w)
 if(guide)return guide
 // The wish is still available on the island. Once a call has been
 // placed on its quay, respect that action until the traveller leaves.
 if(w.ferry?.atPier()===1){
    const answer=w.ferry.goal()
    if(answer)return answer
 }
 if(w.wish&&p.distanceToSquared(w.wish.mark)<24**2&&!r.has('wish'))return {pos:w.wish.mark,zh:'留一盏天灯',en:'Inscribe a lantern',id:3}
 if(!r.guide&&onScrollTrail(w)&&!j.riding){
    const lamp=trailGoal(w,'voyage')
    if(lamp)return lamp
 }
 const dock=w.ferry?.goal()
 if(dock)return dock
 const manor=p.distanceToSquared(vec(0,3,40))<18**2
 const next=(id,zh,en,pos)=>({id,zh,en,pos})
 if(!r.has('moon')&&p.z>43.915&&p.y<4.53&&Math.abs(p.x)<4.316&&p.z<54.34)return next(0,'后院访月白','Find the moon fox',vec(1.267,.813,50.113))
 if(manor){
   if(w.cat&&p.z>34.117&&p.z<45.516&&p.y<3.764&&Math.abs(p.x)<7.51){
      const guide=w.cat.goal()
      if(guide)return guide
      if(!r.has('puppet')&&(p.x>2.348&&p.z>38.146&&p.z<41.527||r.has('elixir')))return trailGoal(w,'puppet')
      if(!r.has('banxia')&&p.z<39.942)return next(0,'摸摸半夏','Pet Banxia',w.cat.root.localToWorld(vec(0,.79,.108)))
   }
   if(p.x<-7.74&&p.z<44.891&&p.z>37.137&&!r.has('pottery'))return next(0,'画一只山河瓶','Draw your own vessel',vec(-11.578,1.359,42.493))
   if(!r.guide&&p.x<-.981&&p.y>5.817&&p.z<40.598&&p.z>35.171&&!r.has('intopaper')){
      return trailGoal(w,'intopaper')
   }
   if(!r.has('crane')){
     if(p.y<5.277)return next(0,'上楼寻朱卷','Find the red volume',vec(5.304,2.26,36.692))
     if(!r.has('shelf'))return next(0,'牵动朱卷','Pull the red binding',vec(-3.567,5.829,41.117))
     return next(0,'打开鹤纹匣','Open the crane chest',vec(-3.126,5.177,44.138))
   }
   if(!r.has('elixir')){
      if(!r.has('tea'))return next(0,'案前煮茶','Pour spring tea',vec(-3.58,1.52,37.606))
      if(!r.has('herb'))return next(0,'开柜采药','Find moonwort',vec(-3.1,1.43,44.391))
      return next(0,'开炉炼丹','Light the furnace',vec(-4.631,2,42.274))
   }
 }
 if(r.has('dew')&&!r.has('seamoon')&&p.distanceToSquared(vec(-86,4.4,-62))<8**2&&p.y<5.992){
    if(p.z> -63.26)return next(2,'穿过水下石门','Through the sunken arch',vec(-86,4.477,-64.429))
    const left=!r.has('tide-west')
    return next(2,left?'转动左潮盘':'转动右潮盘',left?'Turn the left dial':'Turn the right dial',vec(-86+(left?-2.74:2.74),4.289,-66.31))
 }
 if(!j.saved.has(2)&&p.distanceToSquared(w.nodes[2].pos)<18**2){
   if(r.has('shoal'))return next(2,'下水寻珠','Dive for the pearl',vec(-86,4.52,-61.331))
   return next(2,'聚灵引鲤','Draw a circle',w.nodes[2].pos)
 }
 if(!j.saved.has(4)&&p.distanceToSquared(w.nodes[4].pos)<17**2)return next(4,'御剑破封','Cut the seal',w.nodes[4].pos)
 if(!j.saved.has(3)&&(p.distanceToSquared(w.nodes[3].pos)<17**2||w.bridgeEnd&&p.distanceToSquared(w.bridgeEnd)<31**2)){
   if(!r.has('steps'))return next(3,'借风架桥','Draw a peak',w.nodes[3].pos)
   const k=w.causeway.stars.filter((_,i)=>r.has('sky'+i)).length
   return next(3,k===7?'摘取星火':'踏七星  '+k+' / 7',k===7?'Catch the star':'Stars  '+k+' / 7',w.bridgeEnd)
 }
 return j.target
}
export function journal(w,txt){
 const j=w.journey,r=w.realm,has=r.has
 const caught=[0,1,2,3].filter(i=>has('skyfish-'+i)).length
 const lines=[
   [j.saved.has(0),'天门试剑','Cross the gate','山图中选「飞到门前」，御剑直穿圆门。','Select Face the gate in the atlas and fly straight through.'],
   [j.saved.has(4),'一线破封','Cut the seal','对准藏剑峰的朱符，点「划剑破封」或按 F，按住划出直线。','At Sword Sanctuary face the paper seals. Interact and draw a straight slash.'],
   [j.saved.has(2),'鲤梦还珠','Return the pearl','在照花汀画 ○，绕过莲台，沿灯笼下的石阶入水取珠。','Draw ○ at Peach Spring. Descend the rear stairs by the lanterns. Take the pearl.'],
   [j.saved.has(3),'踏罡摘星','Walk the stars','在摘星楼画 ∧，绕到右侧亭子，从浮桥上走到星火台。','Draw ∧ at Star Pavilion and cross the rising bridge beyond the right alcove.'],
   [j.saved.has(1),'叩钟见龙','The dragon answers','集齐四印，在天阙宫鸣钟。转身看青龙从云里升起。','Ring the Cloud Palace bell after the four seals. Turn to watch the dragon rise.'],
   [has('crane'),'朱卷藏鹤','A paper companion','浮生院二楼，轻拉书架上的朱卷，寻找书房暗室。','Pull the red book upstairs in the Scholar’s House to find a secret room.'],
   [has('elixir'),'轻身丹方','Featherstep','煮茶后，在庭前对月见草画圆取露，或开药屉。回炉合炼，加速时快两成。','Circle the herbs outside or open the drawer. Brew with tea at the furnace. Boost speed rises 20%.'],
   [has('pottery'),'指下成器','Throw a vessel','从浮生院西门出院，到伞下转盘前，画一条瓶身曲线。每次重画都能换样。','Walk out the west door, face the pottery wheel and draw one side of the vessel. You can reshape it.'],
   [has('return-view'),'袖里山河','A private destination','制瓶后，收剑站稳画 ∨ 留印。离开后画 ∨ 回来，原地再画可取消。','After crafting, draw ∨ on foot to save a place. Draw ∨ elsewhere to return or at your marker to clear it.'],
   [has('moon'),'灵狐追月','Moon chase',r.pb?'最快 '+r.pb.toFixed(2)+' 秒。回后院可再次挑战。':'到浮生院后院找月白。御剑穿过十道风铃门，在月轮台归还月光。',r.pb?'Best '+r.pb.toFixed(2)+' s. Return to the garden to race again.':'Find the fox behind the house. Fly through ten bell gates and return the light to the altar.'],
   [has('dipper'),'七星相连','Complete the Dipper','亲自踩亮云桥上的七颗星。','Light all seven stars on the bridge on foot.'],
   [has('year'),'四时照水','A year on water','摘星楼东西两阁各有一座莲台。站上去，乘台登楼，点亮四季明灯。','Ride the lotus in each tower of Star Pavilion. Light both lamps in both towers.'],
   [has('voyage'),'星鲲载梦','Ride the star whale',has('starfriend')?'在天阙宫楼上读《天门志》。到摘星楼点齐四灯，再去南渡口画五角星。游衡认得你的笔迹。':'集齐四时灯，在摘星楼南渡口画 ○ 唤鲲，登背去长明洲。',has('starfriend')?'Read the chronicles upstairs at Cloud Palace. Light the four lamps at Star Pavilion, then draw a star at the south pier.':'After lighting the four lamps, draw ○ on the south pier at Star Pavilion. Board the Kun.'],
   [has('wish'),'一笔长明','A light of your own','长明洲银杏下，在灯面留下一笔。回浮生院看看门廊。也能直接从摘星楼向南御剑上岛。','Inscribe the lantern beneath the golden tree. Fly south from Star Pavilion or ride the Kun. Look under your eaves back home.'],
   [has('seamoon'),'海月归潮','Free the moon jellies','照花汀取珠后，从蚌台后面的石门进潮生殿。把两枚月牙转到金尖下方。','Take the pearl. Follow the sliding shell through the submerged arch. Align the two crescents with their golden pointers.'],
   [has('game'),'一手提三子','The tea pavilion game','去照花汀西亭，在棋盘上执黑收尽三颗白子的气。','Take the three white stones at the west pavilion of Peach Spring.'],
   [has('bamboo'),'青竹试剑','Bamboo training','听风台移门内有一束青竹，朝它划出直线。','Slash the bamboo inside Wind Terrace.'],
   [has('forge'),'淬剑换色','Change the blade glow','藏剑峰东亭的剑架能给你的剑淬色。','Temper the sword at the rack east of Sword Sanctuary.'],
   [has('buns'),'玉兔捣月','Mooncakes','去鳌背集红檐下的桂月坊，帮团雪捣米三次。蒸笼打开后，拿上三只小兔团子。','In the red stall, pound the rice three times. Wait for the lid to rise and take the cakes.'],
   [has('fishlamp'),'游鳞点彩','A carp of your own','走进对面的千灯铺。看向小碗蘸取不同颜色，抬头对着鱼灯结穗。想换色，随时回来。','Choose a pigment in the lantern shop, then face the fish to tie its tassel. Repaint whenever you like.'],
   [has('awaken'),'五曜唤鳌','Wake Fuchun','把桂花团供在街尾星台，面向供盘一笔画五角星。看你选的颜色带领群灯越过屋脊。','Offer the cakes at the altar. Trace a five-point star and follow the lanterns over the rooftops.'],
   [has('inkroad'),'落笔成路','A path in the sky','沿鳌背走到双角之间。面向云海画一笔，循光飞近七盏莲灯，或按互动让剑带你走。随时移动即可接手。','Walk between the horns. Face the clouds and draw a path. Follow the seven lotus lights or interact to follow it. Move to take control.'],
   [has('starfriend'),'云书相赠','A star to remember','在鳌背集亲手画过五曜阵后，循墨飞到最后一朵莲花。站稳后面对游衡，赠它你的星纹。','Trace the five stars at the market and fly to the last flower. Stand and face the Kun to offer your mark.'],
   [has('banxia'),'灵狸引路','Meet Banxia','进浮生院，低头看看门边的狸花猫。摸摸半夏，跟着金色脚印走。','Look down by the manor entrance. Pet the tabby and follow her gold paw prints.'],
   [has('puppet'),'一寸戏台','Shadow theatre','在一楼梯下对准小门，画猫耳 M 缩小。进门左转，在绢幕前画一条游龙的路。学会后可在各地落地借形。','At the arch under the stairs, trace M to shrink. Go in and turn left. Draw the dragon’s path on the silk. Afterwards you can shrink anywhere on foot.'],
   [has('captain'),'舟行九霄','Take the helm','东门外登舟，左转从桅杆旁走到船头。掌舵时可返航，停舟后可御剑离船。','Board outside the east door. Pass the mast on your left to reach the bow. Steer, then anchor or return.'],
   [has('navigator'),'一舆山河','Chart a course','船舱的海图会带你去各座浮岛。触碰桃树或小塔即刻开船，触碰图面展开五卷路签。','Enter the cabin. Touch a peach tree or tower to set sail, or unfurl five extra routes on the chart.'],
   [has('angling'),'垂星云钓','Go cloudfishing','停船后去右舷找竹竿。等灵物追星珠，青线按住收，红线松手放。','Cast from the right rail at midships. Hold to reel on blue. Release when the line turns red.'],
   [has('kindred'),'水镜结伴','A flying friend','结契后，去舱内寻水镜。碰名牌选灵物，碰水镜邀它御剑时飞在你身旁。','Choose a nameplate after fishing. Touch the glass globe to invite a friend to fly with you.'],
   [has('shoals'),'四海有灵  '+caught+'/4','Four spirits  '+caught+'/4','白日分别在栖鸾埠、照花汀、摘星楼云钓。拨动船舱日月盘，夜里试试。','Fish at the pier, Peach Lake and Star Tower by day. Turn the sun disc in the cabin, then fish after dark.'],
   [has('loom'),'织霞为帆','Weave the sky','到织霞坊选丝筒。面向织机，画出帆印。出门看看楼船的两面帆。','Pick a thread, face the loom and trace an emblem. Both sails take your design.'],
   [has('windcall'),'双燕归舟','Call the ship','在司风阁的山河仪前画 W。此后御剑画 W 就能唤船。摸两旁风轮可调航速。','Trace W at the model in Wind Hall. Use it in flight to call the ship. Set speed with the fans.'],
   [has('graft'),'一树回春','Bloom again','在岁华圃案右选花枝，再碰古树或铜壶。','Choose a cutting on the right. Touch the tree or ewer to water it.'],
   [has('nectar'),'带花远行','Gather seeds','灵树开花后登舟，穿过船舱，向船尾的花树讨一粒种子。','When the tree blooms, walk through the cabin. Touch the twin tree on the stern.'],
   [has('petals'),'步步生莲','Lotus steps','取种后御剑飞到脚下只有云海的地方。收剑，低头看花，往前走。','Take the seeds. Sheathe above open sky, look down and walk on the flowers.'],
   [has('kite'),'画鸢点睛','Awaken the kite','到拂云斋系好纸鸢左右两翼，最后碰一下双眼之间的红玉。','Tie the two wings in the kite studio, then touch the red jewel between the eyes.'],
   [has('kiteflight'),'牵鸢逐星','Chase the stars','在船尾放飞纸鸢，留在绞盘旁，转动视野，依次看向三颗星。','Launch your kite at the stern. Stay by the reel and look at each of the three stars.'],
   [has('seed'),'螺君借光','The reef keeper','摘星楼南桥，左右各有一座金边贝门。沿水阶走到底，向背着灯楼的螺君领海种。','At the south bridge of Star Pavilion, take either flight into the pool and greet the crab with the lantern house.'],
   [has('reef'),'一笔生珊瑚','Paint the reef','看海种落入两边的贝盏。对着每只贝盏，随心画一笔。两株珊瑚都会留下。','Watch both seeds land. Face each bowl and draw a line of any shape. Both corals will stay.'],
   [has('lamplight'),'明珠照夜','Pearl of night','两株都开了，回到螺君面前，接过从灯楼飞来的夜明珠。入夜后它会照亮身边的路。','Once both corals are in bloom, return to the keeper for a pearl that lights the path after dark.'],
    [has('silkwake'),'庄周梦蝶','Wake the moth','从浮生院门口左边上楼，绕到西窗。走近罗帐，唤醒被面上的绣蝶。','Up the left stairs in the manor, walk to the west window. Wake the moth on the quilt.'],
    [has('landscape'),'一笔起青山','Paint the peaks','跟着绣蝶到书案。面向长卷，从左到右画出山势。高低随你定。','Follow the moth to the desk. Face the scroll and draw a skyline, from left to right.'],
    [has('intopaper'),'一纸江山','Into the scroll','再触长卷，走进自己的山水。可走进溪水，御剑回家。回到书案，对笔架可以重画。','Touch the model to enter the painting. Wade or fly home. Face the brushes to change the mountains.'],
    [has('climate'),'掌中四时','Turn the seasons','卷轴两边各有一条栈道。走到云师亭，转动天候仪。再转可换雨、秋、雪、晴。','Take either stair by the rollers. Turn the sky dial in the pavilion for rain, autumn, snow or sun.'],
    [has('layout'),'落印成景','Set a seal','入画后，走到两边印案上取一枚印。对着草地落印，或在山行录里挑选图样。','Use the seal cases beside the entrance, or take a seal in the Journal. Aim at grass to build.'],
    [has('homebird'),'枝雪归巢','A feather home','用竹庐印造一间屋。进屋为窗边的灵雀斟茶，等它饮完，再接过归巢羽。','Place the cottage and step inside. Pour tea by the window. When the bird has drunk, accept its homing feather.'],
    [has('twinmoons'),'咫尺天涯','Through the moons','在不同地方放两座月门。对着门心折月，一步到达另一扇门。','Set two moon gates. Look at the centre of one opening to step out of the other.'],
    ...forgeEntries(r),...mapleEntries(r)
 ]
 const sections=[
    [txt('天门','The gate'),[0,1,2,3,4]],
    [txt('浮生院','Manor'),[22,23,5,6,7,8,9]],
    [txt('星渡','Stars'),[10,11,12,13,36,37,38]],
    [txt('访幽','Secrets'),[14,15,16,17]],
    [txt('鳌背集','Market'),[18,19,20,21]],
    [txt('扶摇舟','Ship'),[24,25,26,27,28]],
    [txt('天工坊','Craft'),[29,30,31,32,33,34,35]],
    [txt('蝶梦','Dream'),[39,40,41,42,43,44,45]],
    [txt('剑庐','Forge'),[46,47,48,49,50,51,52]],
    [txt('鹿鸣涧','Stagwood'),[53,54,55]]
 ]
 const active=r.guide,group=sections.findIndex(([,a])=>a.includes(trails.indexOf(active)))
 const here=j.floor?.site===-8?9:w.smithy.close()||j.lastSite===4&&j.pos.z<-186?8:j.floor?.site===-7||j.pos.x<-.84&&j.pos.y>5.577&&j.pos.z>35&&j.pos.z<40.81&&j.pos.x> -7.541?7:j.floor?.ship||j.pos.distanceToSquared(vec(15.2,1.85,39.55))<5.82**2?5:j.floor?.site===-4||j.floor?.site===-5||w.inkroad?.active?4:j.pos.distanceToSquared(vec(0,3,40))<18**2?1:j.lastSite===1?6:j.lastSite===3||j.floor?.site===-3?2:j.lastSite===2&&j.saved.has(2)?3:0
 const page=group<0?here:group
 const name=txt('循迹','Track')
 const tabs='<div class="chapters">'+sections.map(([title,ids],i)=>'<button data-chapter="'+i+'" aria-pressed="'+(i===page)+'">'+title+'<small>'+ids.filter(id=>lines[id][0]).length+' / '+ids.length+'</small></button>').join('')+'</div>'
 const studios='<div class="studiojump" data-section="6"'+(page===6?'':' hidden')+'>'+['sideW','sideE','highW','highE'].map(key=>{const {label,en}=w.desks[key].doc;return '<button data-studio="'+key+'">'+txt(label,en)+' ↗</button>'}).join('')+'</div>'
 const data=sections.flatMap(([,ids])=>ids).map(i=>{
   const [done,zh,en,tip,help]=lines[i]
   const c=sections.findIndex(([,ids])=>ids.includes(i))
   const current=trails[i]===active
   const label=txt(zh,en)
   const tag=done?'<i class="done">'+txt('已成','Done')+'</i>':'<button class="track" data-trail="'+trails[i]+'" aria-pressed="'+current+'" aria-label="'+name+' · '+label+'">'+(current?txt('取消','Stop'):name)+'</button>'
   return '<li class="'+(done?'fulfilled':'')+'" data-section="'+c+'"'+(c===page?'':' hidden')+'><b>'+label+'</b><span>'+txt(tip,help)+'</span>'+tag+'</li>'
 })
 const controls='<div class="travel-mode"><button data-trail="free" aria-pressed="'+(active==='free')+'">'+txt('自由探索','Roam freely')+'</button><button data-trail="" aria-pressed="'+(!active)+'">'+txt('随地引路','Local hints')+'</button><button data-atlas>'+txt('打开云山图','Open atlas')+' ↗</button></div>'
 const fox='<button class="plain" data-race>'+txt(w.moon?.race?'结束逐月':'去后院找月白',w.moon?.race?'End chase':'Visit the fox')+'</button>'+(has('moon')?'<button class="plain" data-fox>'+txt(r.foxRest?'月白伴飞':'让月白休息',r.foxRest?'Fly with fox':'Rest fox')+'</button>':'')
 const boatActions='<button class="plain" data-pier>'+txt('去栖鸾埠','Visit pier')+'</button>'+(r.keeper>=0?'<button class="plain" data-familiar>'+txt(r.familiar?'让灵物歇息':'邀灵物同行',r.familiar?'Rest spirit':'Invite spirit')+'</button>':'')
 const dream='<button class="plain" data-dream>'+txt('去蝶梦','Silk dream')+'</button>'
 const sea='<button class="plain" data-reef>'+txt('去蜃汐海','Mirage Reef')+'</button>'+(has('lamplight')?'<button class="plain" data-nightlight>'+txt(r.dimmed?'点亮夜明珠':'收起夜明珠',r.dimmed?'Light pearl':'Dim pearl')+'</button>':'')
 const actions='<div class="journal-tools"><button class="plain" data-festival>'+txt('五曜入剑','Five stars')+'</button><button class="plain" data-stagwood>'+txt('去鹿鸣涧','Visit Stagwood')+'</button><button class="plain" data-ironhall>'+txt('去剑庐','Visit forge')+'</button>'+dream+sea+boatActions+'<button class="plain" data-workshop>'+txt('去制瓶','Pottery wheel')+'</button>'+(r.view?'<button class="plain" data-return-view>'+txt('入瓶中境','Revisit')+'</button><button class="plain" data-clear-view>'+txt('收回归印','Clear marker')+'</button>':'')+fox+(has('crane')?'<button class="plain" data-call>'+txt('唤鹤引路','Ask crane to guide')+'</button><button class="plain" data-friend>'+txt(r.sleeping?'召回纸鹤':'让纸鹤歇息',r.sleeping?'Call crane':'Rest crane')+'</button>':'')+'<button class="plain" data-restart>'+txt('重新游历','Reset story')+'</button></div>'
 return inkTray(w,txt)+'<div class="atlas-head"><strong>'+txt('四方灵印','Four seals')+'　'+[0,4,2,3].filter(i=>j.saved.has(i)).length+' / 4　 ·　'+txt('山中奇遇','Discoveries')+'　'+lines.slice(5).filter(v=>v[0]).length+' / '+(lines.length-5)+'</strong>'+controls+'</div>'+tabs+studios+bladeRack(r,txt,page)+'<ul class="journal-list">'+data.join('')+'</ul>'+actions+'<p class="bookhelp">'+(w.ui.mobile?txt('点「循迹」追踪一件事。点右下角的「画符」后，在画面中划一笔。靠近可互动的物件，会出现它的名字。','Tap Track to follow a path. Tap Cast, then draw on screen. Go near an object to see its action button.'):txt('点「循迹」可单独追踪一件事。用 Q 画符，按 F 与近处的事物互动。','Track one path or roam freely. Use Q to draw, F to interact.'))+'</p><p class="save-note">'+(r.temporary?txt('此浏览器无法保存进度。关闭页面会丢失本次进度。','Storage blocked. Progress lasts until the page closes.'):txt('进度保存在这台设备的浏览器内。','Your progress is stored in this browser.'))+'</p>'
}
