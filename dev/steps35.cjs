'use strict'
// Match each direction to a public-page checkpoint and a full-size source JPEG.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const captions=[["porch","M","走到浮生院灯下，面向一对木门。","Choose the manor on the map and face the lit double doors."],
["door","W","跨上正中的石阶，朝门缝走，等两扇门让开。","Climb the middle steps and approach the seam. Give the two doors room to open."],
["room","W","直走过门槛。左边是书案，右边是茶座。","Walk across the threshold. The writing desk is on the left and the tea table on the right."],
["table","D","往右移两步，转向窗边，低头看茶盘。","Sidestep right, turn toward the window and look down at the tea tray."],
["tea","F","看见煮茶提示时按 F。留意茶壶和第一缕水。","Press F when the tea prompt appears. Watch the pot tip and pour."],
["tea-set","·","等茶壶落回托盘，凑近看看杯里。","Wait for the pot to settle on the tray. Look inside the cup."],
["outside","A　S","退回屋子中央，沿原路出门。","Return to the center aisle and walk back out through the same door."],
["pond","M","山图选照花汀。脚下这座朱桥是起点。","Travel to Peach Spring. Start on the red bridge."],
["shore","W　D","朝莲台走几步，从桥右侧的开口踏进浅水，低头看。","Walk toward the lotus and step through the opening on the right. Look down into the shallows."],
["lean","C","按住 C，俯身看池底。水下的路在卵石之间。","Hold C to look beneath the water. Find your way between the pebbles."],
["carp","C　W","保持俯身，缓缓向前，给锦鲤留条路。","Stay low and edge forward. Leave space for the koi."],
["stand","S","退回浅处，松开 C，等视线回到水面上。","Back up a little. Release C to stand above the surface again."],
["bridge","A","向左走回桥面。想继续下水，可去莲台背面找灯笼旁的石阶。","Step left onto the bridge. To go deeper, find the steps by the lanterns behind the lotus."],
["bridge-on-foot","M","在山图重选照花汀，回到桥头，先站稳。","Choose Peach Spring again to start on foot at the head of the bridge."],
["unsheathe","E","召剑。看剑从鞘口抽出。","Call the sword and watch the blade slide free."],
["aloft","·","等剑尖转到身前，浮在桥面上方。","Wait until the point faces forward and you hover over the bridge."],
["touch","C","按住 C 降落。站稳就松手，先别迈步。","Hold C to land. Let go as soon as you touch down and stay still."],
["outward","·","飞剑离开脚下，向前掠过桥面。","The sword slips out from under your feet and sweeps forward."],
["turn","·","剑尾划出弧线，剑尖回转。","Watch the tip turn as the tassel draws an arc."],
["feet","↓","低头看。飞剑回到脚下，还没有入鞘。","Look down. The sword has returned beneath your feet, still drawn."],
["sheathe","E","按 E 收剑。剑身转向鞘口，剑尖先进去。","Press E to put it away. The tip enters the scabbard first."],
["reverse","E","入鞘途中再按 E，试着从这个位置重新拔剑。","Press E again midway to draw from that exact point."],
["circle","E","等剑再次飞稳，按 E 自动落地收剑。先看它回旋。","When steady in the air, press E to land and stow the blade. Watch it circle first."],
["sheathe-two","·","保持不动。这次等它完全入鞘。","Stand still and let it slide all the way in this time."],
["clear","·","鞘口合上，桥面空出来了。","The guard meets the scabbard and the deck is clear."],
["walk","W","向前走，低头确认脚下只有桥板。","Step forward and look down. Only the wooden deck remains."],
["tower","M","山图选摘星楼，面向正中的水庭。","Travel to Star Pavilion and face the pool."],
["arch","W　D","先向前走两步，再向右移，对准金拱门内的台阶。","Take two steps forward, then sidestep right and face the stairs under the gold arch."],
["deep","W","沿石阶下水，留意右下角的「潜游」。","Walk down the submerged stairs until Swim appears."],
["stairs","W","再往下走一小段，低头看第二道拱门。","Walk a little farther. Look down toward the second arch."],
["swim","E","按 E 离开石阶，进入潜游。","Press E to push off the steps and start swimming."],
["under","W","朝拱门游，穿过石阶下方，进入蜃汐海。","Swim through the arch beneath the stairs into the underwater realm."],
["friend","W","游出拱门后稍稍抬头，朝左前方找背着灯楼的螺君。","Clear the arch, then look up and left for the Lantern Bearer."],
["floor","E","在螺君前按 E 落底。等双脚站稳。","Press E to settle on the seabed. Wait until you are steady."],
["near","W","向前挪一步，面向螺君，等「接下海种」出现。","Move closer and face the Lantern Bearer until the prompt to take the seed appears."],
["seed","F","按 F 接下海种，山行录会记下这次相遇。","Press F to take the seed. The meeting is recorded in your journal."],
["steps","S","沿来路退回，踏上石阶，走出水面。","Retrace your path to the steps and climb back above water."],
["sky","↑","抬头认一认摘星楼。回到岸上，可沿桥继续寻灯。","Look up at the towers. Back on land, take the bridge to continue the lantern trail."]]
module.exports=function directions(root){
 const dir=path.resolve(root,'Records/Axis/Circuit')
 const read=k=>fs.readFileSync(path.resolve(dir,k))
 const digest=b=>crypto.createHash('sha256').update(b).digest('hex')
 const seen=JSON.parse(read('steps.json')),run=JSON.parse(read('rebuild.json')),source=JSON.parse(read('ramble.json'))
 assert(run.sourceRebuild&&run.outcome==='Pass')
 assert.equal(run.page,digest(fs.readFileSync(path.join(root,'叩天门.html'))))
 assert.deepEqual(seen.map(t=>t.key),captions.map(v=>v[0]))
 assert.equal(seen.length,38)
 const by=k=>seen.find(a=>a.key===k)
 assert(by('table').act.includes('煮')&&by('tea').marks.includes('tea-home'))
 assert(!by('bridge').flying&&!by('carp').flying)
 for(let k of ['unsheathe','aloft','reverse'])assert(by(k).flying&&by(k).ride.includes('收剑'))
 for(let k of ['touch','feet'])assert(!by(k).flying&&by(k).ride.includes('收剑'))
 for(let k of ['sheathe','walk'])assert(!by(k).flying&&by(k).ride.includes('召剑'))
 assert(by('under').marks.includes('bubbles')&&by('under').ride.includes('落底'))
 assert(by('near').act.includes('海种')&&by('seed').marks.includes('seed'))
 assert(by('sky').region==='摘星楼'&&!by('sky').flying)
 assert.equal(source.length,38)
 for(let [i,{key}]of seen.entries()){
   assert(/^[a-z-]+$/.test(key))
   const file=read('Steps/'+key+'.jpg')
   assert.deepEqual(source[i],{key,sha:digest(file),bytes:file.length})
   let j=file.indexOf(Buffer.from([255,192]))
   assert(j>1&&file[0]===255&&file[1]===216&&file.at(-2)===255&&file.at(-1)===217)
   assert(file.readUInt16BE(j+7)===1600&&file.readUInt16BE(j+5)===900)
 }
 return JSON.stringify(captions).replaceAll('<','\\u003c')
}
