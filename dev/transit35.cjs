'use strict'
// A contiguous 1.5 s excerpt of the same gesture in both engines.
// The name in the contact sheet is the zero-based 30 Hz frame number.
const leads=[
 [1948,'迎灯','灯还在身前，远处楼阁是辨认飞行方向的参照。新版在靠近时先把花盏降下来。'],
 [1954,'收瓣','沿花口看两重花瓣。灯托下沉，内外两层花瓣一起向灯芯收拢。'],
 [1959,'点灯','第七盏在这一帧点亮。两次御剑经过同一位置，莲台也从同一时刻开始打开。'],
 [1962,'承露','金丝先露出小小一圈。留意灯盏与台座之间的空隙。'],
 [1965,'落蕊','老灯很快就缩小了。新版的灯芯随着花托向下落，直到剑尖掠过莲台。'],
 [1968,'展台','光点沿着花心沉入视野下方，青玉和金色的外瓣向两边展平。'],
 [1973,'过镜','从剑尖看向天门。镜面在脚下铺开，飞行的视线仍能越过山脊。'],
 [1976,'传光','光从中心向外走近一圈金线。两版同一刻的花瓣朝向、落脚位置相同。'],
 [1980,'过金','金色莲瓣上掠过一束暖光。灯光沿凸起的纹理移动。'],
 [1985,'歇剑','灯光已经越过台沿。跟着剑尖看完回旋，再抬头就能遇见星鲲。']
]
const scenes=Array.from({length:45},(_,i)=>{
 const n=1948+i
 const [,label,caption]=leads.findLast(v=>n>=v[0])
 const group=i<11?'近灯':i<20?'入蕊':i<28?'展台':i<37?'流光':'落定'
 return {key:String(n),title:label+'　'+String(i+1).padStart(2,'0'),caption,group}
})
const wick={id:'Wick',deck:'七莲落剑',lead:'1965',scenes,light:0}
module.exports={wick}
