// Allocation hints in 2048-element pages. Measured before cell splitting
// in tests/census35, columns are stone vertices / indices, detail vertices
// / indices, followed by the same four for the compact mesh. A hint never
// limits the geometry. Batch.add grows normally if a new part needs room.
const pages={
 '听风台':[70,228,69,191,66,207,49,127],
 '天阙宫':[477,1583,600,1742,451,1447,475,1323],
 '照花汀':[168,708,194,644,142,563,131,411],
 '摘星楼':[194,791,204,786,175,689,142,500],
 '藏剑峰':[62,244,51,140,57,219,41,109],
 '剑峰 · 丹崖':[15,67,21,65,12,51,8,24],
 '熔星剑庐':[36,142,41,117,34,136,41,117],
 '浮生院':[270,1051,417,1238,247,926,358,1029],
 '长明洲':[41,137,61,184,39,125,48,151],
 '鳌背集':[159,517,210,750,147,465,189,645],
 '鹿鸣涧':[133,497,161,540,128,468,154,502]
}
const used=new WeakMap()
export function reserveCourt(w,name,stone,detail){
 const plan=pages[name]
 if(!plan||!w.renderer)return
 // The hanging bell subsequently builds a much smaller, second assembly.
 const done=used.get(w)||new Set()
 if(done.has(name))return
 done.add(name);used.set(w,done)
 const k=w.compact?4:0
 stone.reserve(2048*plan[k],2048*plan[k+1])
 detail.reserve(2048*plan[k+2],2048*plan[k+3])
}
