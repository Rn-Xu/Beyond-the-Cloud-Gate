'use strict'
// Rebuild the off-line study from the release photographs and two GLBs.
// All live images remain external and byte-for-byte unchanged.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild'),assert=require('node:assert/strict')
const base=path.resolve(__dirname,'..'),out=process.argv.includes('--kit')?base:path.join(base,'production')
const court=path.join(out,'Court'),read=p=>fs.readFileSync(path.join(__dirname,p),'utf8')
const shots=[
 ['front','月梁','此处从一重檐上方看进书室。'],
 ['close','玉兔','靠近正中的满月，可以看见桂花、臼杵与红巾。'],
 ['center','五间','正中是满月，两侧的明暗交界朝向相反。'],
 ['left','垂脊','短托肩下方留出斜脊的收头。'],
 ['diagonal','侧望','掠过月轮侧面，观察月釉的厚度。'],
 ['flank','山墙','山墙只用三段月相，最外一段给屋脊让路。'],
 ['inside','书室','靠窗有书卷和茶席，楼板把这里与天钟分开。'],
 ['sill','门扇','从屋檐一侧看门口的两片固定侧扇。'],
 ['paper','窗纱','窗棂的影子落在发亮的窗纸上。'],
 ['upper','室内窗格','从二楼屋内看向亮窗。'],
 ['window','窗沿','从梁外斜看分扇与联缝。'],
 ['sign','匾面','天阙宫三个字落在框内的独立漆面上。'],
 ['end','匾侧','靠近右侧卷草，看木框和铜边的进深。'],
 ['court','天钟','从台阶上望，牌匾下就是天钟。'],
 ['bells','钟架','走到殿中，可以绕到钟架两侧。'],
 ['niche','殿内','下层侧间的陈设与窗格。'],
 ['roof','瓦面','从檐角上方看瓦垄与转折。'],
 ['behind','后檐','屋后也保留五个月相。'],
 ['beam','云纹','月纹之间的两层卷云。'],
 ['hall','正殿','从庭院南侧看天阙宫。'],
 ['gate','云中','从云海望向宫殿的轮廓。']
]
const route=[
 ['map','下拉山图','左手捏合下拉，打开山图。'],
 ['court','抵达庭院','望向天阙宫，等地名亮起后松手。'],
 ['air','升过屋檐','右手向上指，越过第一重屋檐。'],
 ['close','靠近月梁','右手指向前方，松开后飞剑缓缓停住。'],
 ['hold2','垂手悬停','放低右手。旧版仍能看到一楼天钟的提示。'],
 ['hold4','看玉兔','同一高度、同一朝向。现在能看清整枚月饰，天钟在楼板下。'],
 ['approach','返回殿前','从山图回到同一座庭院，沿石阶上行，再看向钟。'],
 ['chime','轻捏叩钟','左手轻捏。天钟开始摆动，钟下的圆纹随之亮起。']
]
const depth=[
 [110,'沿殿前中轴距中心 110 米。旧版八个亮窗区域同时变暗。'],
 [82,'82 米。旧版同一排八扇窗中，四个区域受遮挡。'],
 [96,'96 米。看看牌匾下沿，旧版题字面变暗。'],
 [124,'124 米。在此位置两版均未越过判定阈值。'],
 [138,'138 米。观察暖窗与匾面的亮度差。'],
 [152,'152 米。这时匾额已经很小，点开原图可以看完整画幅。'],
 [174,'174 米。观察两侧楼阁与主殿。'],
 [192,'192 米。从远处观察天际。'],
 [207,'207 米。这是本组沿中轴最远的拍摄点。']
]
const assets={}
for(const [key,k] of [['full','Moon.glb'],['compact','Moon-compact.glb'],['mount','Mount.glb']])assets[key]=fs.readFileSync(path.join(court,k)).toString('base64')
const js=es.buildSync({entryPoints:[path.join(__dirname,'atelier33.js')],format:'iife',platform:'browser',bundle:true,minify:true,write:false,
  define:{__DETAILS__:JSON.stringify({shots,route,depth}),__ASSETS__:JSON.stringify(assets)}}).outputFiles[0].text
const doc=read('atelier33.html').replace('/*STYLE*/',()=>read('atelier33.css')).replace('/*SCRIPT*/',()=>js)
assert.equal((doc.match(/<\/script>/g)||[]).length,1)
for(const [k]of shots)for(const m of ['desk','stereo','portrait'])for(const a of ['','Old'])for(const day of ['','Day'])assert(fs.existsSync(path.join(court,a,m,k+day+'.jpg')),'Missing '+[k,m,a,day])
for(const [k]of depth)for(const a of ['New','Old'])assert(fs.existsSync(path.join(court,'Fit',a+k+'.png')))
for(const [k]of route)for(const a of ['New','Old'])assert(fs.existsSync(path.join(court,'Ride',a+k+'.jpg')))
const book=Array.from(doc.matchAll(/src="(Court\/Ride\/Book-[a-zA-Z]+\.jpg)"/g),m=>m[1])
assert.equal(new Set(book).size,12)
for(const uri of book)assert(fs.existsSync(path.join(out,uri)))
fs.writeFileSync(path.join(out,'月下天阙.html'),doc)
console.log(doc.length,shots.length,route.length,depth.length)
