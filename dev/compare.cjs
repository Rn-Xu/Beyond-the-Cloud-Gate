// Pair images from the same scripted cameras. This page is standalone and
// can be rebuilt from the baseline stills without shipping the previous app.
const fs=require('node:fs'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const views=[
 ['flight','御剑离山','看剑身的叠锻纹、刃口与青色剑脊，再往远处看悬山上的天门。'],
 ['court','听风台','门楣换上题匾。金线从梁下延到门扇，石柱脚也分出多层。'],
 ['chime','檐下风铃','屋角有了独立的承托梁，铃舌和流苏悬在檐下。'],
 ['skydoor','云门飞瀑','石壁两侧的廊阁依着岩台展开，水流从崖口抛落。'],
 ['ring','洞天石券','逐层看拱券、金边和内壁的青玉花钉。'],
 ['swordClose','霁光回旋','停在同一回旋时刻，看分层金羽、玉扣和剑锋。'],
 ['array','藏剑峰','主剑立在青莲座上，十柄分剑在两侧留出空隙。'],
 ['temple','山亭望阙','隔着檐灯看山门。梁下加了斗拱，幡座沿外侧台面落脚。'],
 ['eaves','桃林飞檐','沿屋脊掠过照花汀。桃树退到水亭外，屋脊、筒瓦与树干各自留出轮廓。'],
 ['bridge','照花汀','看桥拱上升的弧度、莲花栏头与朱漆下的金纹。'],
 ['water','桥下春水','锦鲤和荷叶各有体积，水面能映出桥栏与桃花。'],
 ['flower','金露玉莲','玉莲分三层打开。每一瓣都有独立的弧面、脉络和金边。'],
 ['sky','摘星楼','从台前看星仪、日晷和后方的连拱。'],
 ['star','浑仪近观','六重星环上增加刻度与玉钉，日心的光随激活进度改变。'],
 ['palace','天阙宫','石阶通向重檐正殿，两侧的灯座、柱础与窗棂依次展开。'],
 ['hall','天钟悬架','抬头看钟架和藻井。钟纽绕横轴摆动，钟身与钟舌各有行程。'],
 ['bronze','青铜钟身','靠近看钟肩的莲瓣、凸起的乳钉、卷云与钟口包边。'],
 ['doors','殿内朱扉','格窗下的花饰做出了起伏，铜环嵌在两扇门的中缝两侧。'],
 ['glance','青龙抬首','近看眼睑、额鳞、龙角与牙齿，鬃毛顺着头部的走势向后掠起。'],
 ['high','龙游云海','拉远看青龙飞越天阙宫。鳞列沿脊骨转动，四肢和长尾随身形展开。']
]
const ref=process.env.BASELINE||'notes/baseline',src=process.env.REVIEW||'work/remaster/v2'
const args=views.map(([key])=>key)
if(require.main===module){
   if(process.argv.includes('--capture')){
     const cp=require('child_process')
     cp.execFileSync(process.execPath,['tests/detail.cjs',...args],{stdio:'inherit',env:{...process.env,REVIEW:src,W:'1600',H:'900'}})
   }
   const jpg=(folder,key)=>fs.readFileSync(path.join(folder,key+'.jpg')).toString('base64')
   const pairs=views.map(([key,name,note])=>[name,note,jpg(ref,key),jpg(src,key)])
   const html=fs.readFileSync('src/compare.html','utf8').replace('/*PAIRS*/[]',()=>JSON.stringify(pairs))
   fs.mkdirSync('production',{recursive:true})
   fs.writeFileSync('production/Compare.html',html)
   console.log('Compare.html',pairs.length,'pairs,',(Buffer.byteLength(html)/1048576).toFixed(2),'MiB')
}
module.exports=args
