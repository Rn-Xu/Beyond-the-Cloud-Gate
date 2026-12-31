// Generate a local, keyboard-accessible field guide. All photographs are
// real frames copied byte for byte. The title is the game's own lettering.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const digest=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
process.chdir(path.resolve(__dirname,'..'))
const draft=process.argv.includes('--draft')
const dest=draft?'work/guide':'production',images=dest+'/Gallery/Journey'
const file=n=>fs.readFileSync(n,'utf8')
fs.mkdirSync(images,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
const sources=[]
function still(name,id){
   const run=draft?(id<1051?'skyLook30':'flightF19'):'FiveStarsH32'
   const image=typeof id==='number'?run+'/'+id:id
   const src='work/review/'+image+'.jpg',out=images+'/'+name+'.jpg'
   const archive='../Gallery/Journey/'+name+'.jpg'
   const source=fs.existsSync(src)?src:archive
   const data=fs.readFileSync(source)
   assert(data[0]===255&&data[1]===216&&data.byteLength>10000,src)
   fs.writeFileSync(out,data)
   sources.push({name,src,sha256:digest(data)})
   return 'Gallery/Journey/'+name+'.jpg'
}
still('kun',2106)
still('oldfriend','pathMountain32/turn')
const steps=[
 [0,'捣桂花团','Mooncakes',247,'进牌楼左转，找玉兔团雪。捣三下，等竹盖翻开，取走团子。','Turn left at the gate. Pound rice three times with the hare. Take the cakes when the lid opens.'],
 [17,'一笔连星','Trace a star',753,'端到长街尽头，供上团子。沿金线连过五颗星，回到起点松手。','Offer the cakes at the end of the street. Follow the gold thread through all five gems and close the star.'],
 [26,'引星入剑','Receive the mark',961,'放低手，抬头看玄鳌双角。五盏花灯重画你的星，星纹落进剑心。','Lower your hand. Between the horns, five lights retrace your star and carry it into your blade.'],
 [40,'循墨御剑','Ride your line',1890,'从盘侧绕过，走到双角间。朝天画一条路，循着自己的笔迹飞向七朵莲。','Walk around the dish to the horns. Draw a path in the sky, then ride your sword past seven lotus lamps.'],
 [65,'云书相赠','A gift for the Kun',2302,'在最后一朵莲上，等游衡低头。对准额心赠星，转身沿原路归航。','On the last lotus, wait for the Kun to bow. Offer your star at its brow. Turn to fly home.']
]
const places=[
 ['study','scholarM/cupEast','浮生院','The manor','走近木门，半夏会来作伴。到窗边的茶案前，试试把一座山泡进茶里。','Step through the wooden doors, meet Banxia the cat and brew a landscape in a cup.','catcup','去看茶案','See the tea table'],
 ['pond','fixedF26/east-shaded','照花汀','Peach Spring','浅水按住 C 俯身看锦鲤。绕到莲台背面，沿灯笼下的石阶走到池底，找一颗鲛珠。','Hold C in the shallows to see the koi. Behind the lotus, follow the lanterns down the steps to a pearl.','gravelglow','去看水下','See below the surface'],
 ['reef','swim/cave','摘星楼','Star Pavilion','在金拱门下沿石阶入水。看到「潜游」按 E，穿过梯下游向螺君。再按 E 落底。','Take the steps under the gold arch. Press E at Swim, slip beneath the stairs to the Lantern Bearer and press E to settle.','SeaLord','近看螺君','See the Lantern Bearer'],
 ['wood','woodsF/autumn','鹿鸣涧','Deer Valley','循着秋树找山径。沿木阶上行，过松风索桥，在树屋前回望云海。','Follow the autumn canopy uphill. Cross the hanging bridge and look back from the tree house.','tree','去看树屋','See the tree house']
]
const art=[
 ['SwordDragon','blueF/hero','青龙','Azure dragon'],
 ['Fuchun','aoL3/ao3','玄鳌 · 负春','Fuchun the turtle'],
 ['MoonFox','foxG8/fox7','灵狐 · 月白','Yuebai the fox'],
 ['Zhaohua','petalD31/orbit1','暮合 · 照花汀','Lotus at dusk']
]
const notes=[
 [0.5,4.65,'沿长街入市，先找左边红檐下的桂月坊。','Enter the market. Find the red stall on the left.'],
 [5.35,10.45,'对准石臼，按三次 F，和团雪一起捣米。','Face the mortar. Press F three times to pound rice.'],
 [11.17,15.38,'等蒸笼揭盖，对准桂花团按 F。','Wait for the lid. Face the cakes and press F.'],
 [16.1,20.84,'去长街尽头，把团子放到供盘上。','Bring the cakes to the altar at the end of the street.'],
 [21.21,25.25,'按 F 连星。沿金线一笔画回起点，松手。','Press F. Trace the star in one stroke and release.'],
 [25.76,29.23,'抬头看，五盏灯在重画刚才那一笔。','Look up. The five lamps retrace your stroke.'],
 [30.18,34.55,'玄鳌负春把星纹送回了剑上。','Fuchun returns your mark to the sword.'],
 [35.16,41.55,'绕过供盘，走到双角之间。','Walk around the dish and on to the horns.'],
 [43.1,48.17,'面向云海按 F，随手画一条航路。','Press F and draw your own path in the sky.'],
 [49.32,54.81,'再按 F，飞剑会沿你的笔势前行。','Press F again to ride along your line.'],
 [59.9,64.5,'第七朵莲花就是落脚之处。','Land on the seventh lotus.'],
 [67.08,72.69,'留在莲台，等星鲲游衡俯首。','Stay on the lotus. Let the Kun approach.'],
 [73.02,77.82,'看向额心，按 F 赠出你画的星。','Look at its brow and press F to offer your star.'],
 [79.26,83.86,'星纹留在额间，光从鳍尖游到尾端。','Your star remains. Light travels from fin to tail.'],
 [85.26,90.91,'转身望向鳌背，按 F 沿原路回去。','Turn to the market. Press F to ride back.'],
 [106.45,110.58,'落剑，归鞘。','Touch down and sheathe the blade.'],
 [111.14,114.53,'按 J 打开山行录，继续游历。','Open the journal with J to keep exploring.']
]
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;')
const tag=(cls,zh,en,t='span')=>'<'+t+' class="'+cls+'" data-en="'+safe(en)+'">'+zh+'</'+t+'>'
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>'
const thumb=(src,video=false)=>'<span class="thumb"><img loading="lazy" alt="" src="'+src+'">'+(video?icon('play'):'')+'</span>'
const stepsHTML=steps.map(([sec,zh,en,id,cn,us],i)=>'<button data-clip="stars" data-start="'+sec+'">'+thumb(still('take'+i,id),true)+'<em>'+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')+'</em>'+tag('place',zh,en,'b')+tag('note',cn,us)+'</button>').join('\n')
const spotsHTML=places.map(([key,id,cn,en,zh,us,hash,link,lt])=>'<article>'+thumb(still(key,id))+tag('place',cn,en,'b')+tag('note',zh,us)+'<a href="'+(key==='reef'?'万象阁':'实景对照')+'.html#'+hash+'">'+tag('',link,lt)+' ↗</a>'+(key==='pond'?'　<a href="实景对照.html#pollen">'+tag('','近看荷花','Lotus detail')+' ↗</a>':'')+'</article>').join('\n')
const artHTML=art.map(([key,id,cn,en])=>'<a href="万象阁.html#'+key+'">'+thumb(still(key,id))+tag('',cn,en,'b')+'</a>').join('\n')
const app=file('src/page.html')
const mark=app.match(/<symbol id="mark"[\s\S]*?<\/symbol>/)[0]
const title=app.match(/<h1[^>]*>\s*(<svg[\s\S]*?<\/svg>)/)[1]
const script=file('dev/landing30.js').replace('/*CUES*/',()=>JSON.stringify(notes)).replace('/*CHAPTERS*/',()=>JSON.stringify([...steps.map(q=>q.slice(0,3)),[85,'沿路返航','Ride home']]))
const slots={'/*STYLES*/':file('dev/landing30.css'),'<!--BRAND-->':mark,'<!--TITLE-->':title,'<!--STEPS-->':stepsHTML,'<!--PLACES-->':spotsHTML,'<!--PLATES-->':artHTML,'/*SCRIPT*/':script}
let html=file('dev/landing30.html')
for(const [key,value]of Object.entries(slots)){
   assert(html.includes(key))
   html=html.replace(key,()=>value)
}
fs.writeFileSync(dest+'/Start.html',html)
fs.writeFileSync('work/reports/entrance-frames'+(draft?'-draft':'')+'.json',JSON.stringify(sources,null,2))
for(let k=0;k<2;k++){
   const t=s=>new Date(Math.round(s*1000)).toISOString().slice(11,23)
   const data=notes.map(([lo,hi,...cue],i)=>(i+1)+'\n'+t(lo)+' --> '+t(hi)+'\n'+cue[k]+'\n').join('\n')
   fs.writeFileSync(dest+'/FiveStars.'+(k?'en':'zh')+'.vtt','WEBVTT\n\n'+data)
}
console.log('Entrance',dest,Buffer.byteLength(html),sources.length,'photographs',steps.length,'chapters')
