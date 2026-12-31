'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const kit=path.resolve(process.argv[2]||'dist/叩天门-XR-3.0-五曜入剑-H35')
const read=f=>JSON.parse(fs.readFileSync(path.join(kit,f+'.json'),'utf8'))
const a=read('Records/Axis/film-screening'),b=read('Records/Axis/Stereo/decode')
function chapters(records,points){
 const byId=new Map(records.map(([f,name])=>[name,f]))
 const marks=[]
 for(const [name,caption,lead=0] of points){
    assert(byId.has(name),name)
    const time=Math.max(0,byId.get(name)/30-lead)
    if(marks.length)assert(time>marks.at(-1)[0],name)
    marks.push([+time.toFixed(3),caption])
 }
 return marks
}
const desktop=chapters(a.controls,[
 ['mortar','桂月坊',14],['basket','玉兔揭盖',2.35],['altar','奉桂花团',2.25],['pentagram','一笔连星',.51],['road-draw','向云画路',1.24],
 ['road-go','循墨御剑',.34],['flower6','落莲回剑',.66],['kun-gift','赠星游衡',3.24],['road-back','原路返航',2.3]
])
desktop.splice(4,0,[26.23,'引星入剑'])
const stereo=chapters(b.events,[
 ['market/fair','入市',2],['market/kitchen','捣桂花团',.96],['market/guide','五曜阵',1.6],['market/catch','引星入剑',2.45],
 ['market/route','御剑七莲',1.5],['market/welcome','莲上相见',3.58],['market/give','额前赠星',1.996],['market/high','回望鳌背',.8],
 ['map','再入山门',.36],['loft','穿过月梁',1.3],['returnArc','收剑入鞘',1.16],['book','读天门志',.45],['facingOut','召剑出阁',1.6],
 ['pond','摘星楼',.38],['walkBridge','周天仪让路',1.45],['compass','窗下换日',.55],['westFloor0','西楼春夏',1.6],
 ['eastFloor0','东楼秋冬',1.6],['dock','南渡口',.8],['call0','一笔唤游衡',1.3],['board0','乘鲲入云',1.6],['approach0','长明洲',1.33],
 ['call1','对岸认星',1.38],['board1','乘鲲还山',1.9],['lastTurn1','回到渡口',1.68]
])
assert(stereo.at(-1)[0]<b.seconds)
const list=[
 {title:'五曜入剑',src:a.file,note:'从桂月坊到七莲尽头。按脚本操作游戏，逐帧录制，保留游戏原声。',marks:desktop},
 {title:'双眼回星',src:b.file,note:'双手画阵、御剑读卷、四时点灯、召鲲渡海。无声，按游戏时钟连续采集。可选左右眼，转向和山图移位由脚本触发。',stereo:true,marks:stereo}
]
fs.writeFileSync(path.join(kit,'Axis/行迹.json'),JSON.stringify(list,null,1))
console.log('Film index',desktop.length,stereo.length,stereo.at(-1))
