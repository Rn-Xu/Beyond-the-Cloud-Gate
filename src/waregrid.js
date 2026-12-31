// The paper seals are separate geometry aligned to five meridians. Never
// collapse one of those while stepping down the far side of the pot.
// Preserve both fans, the seat of the next bowl and both ends of the
// drawstring. The two cords and the cinched cloth share their azimuths.
const rings={
   wovenRim:[
      [0,1,3,5,6,8,11,14,16,17,19],
      [0,1,4,6,8,12,16,17,19]
   ],
   bottle:[
      [0,1,2,3,5,7,9,11,13,14,15,16,18,20,21,22,23,24,26,28,31,33,34,36,37],
      [0,1,2,3,5,9,11,14,15,18,20,21,22,23,24,26,28,31,33,34,36,37]
   ],
   bowl:[
      [0,1,2,3,5,7,8,9,10,11,13,14,16,18,19,21,22,23,24],
      [0,1,2,3,6,8,10,13,14,16,18,21,22,23,24]
   ],
   kerchief:[
      [0,1,3,4,5,6,7,8,9,10,11,13,14],
      [0,3,4,5,6,7,8,10,11,13,14]
   ]
}
export function wareGrid(map,a,n,m,shape,close){
 if(shape==='reed'){
    // Keep each pick of the weave. Only narrow its six-sided section.
    // No matter which side the viewer stands on, the strips stay closed.
    const order=close?[0,0,2,3,5,5,6]:[0,0,2,2,4,4,6]
    for(let j=0;j<=m;j++){
       const k=a+j*7
       for(let i=0;i<=6;i++)map[k+i]=k+order[i]
    }
    return
 }
 const wrap=shape==='cinch',bowl=shape==='bowl',jar=shape==='bottle'
 const ny=wrap?null:rings[shape][close?0:1]
 const nx=jar?(close?n/2:8):bowl?(close?n/2:8):n/2
 const col=[]
 for(let i=0;i<=n;i++){
    col[i]=jar&&Math.abs(i-n/2)<=2?i:Math.round(Math.round(i*nx/n)*n/nx)
 }
 for(let j=0,k=0;j<=m;j++){
    if(ny&&k+1<ny.length&&2*j>=ny[k]+ny[k+1])k++
    const left=a+j*(n+1),to=a+(ny?ny[k]:j)*(n+1)
    for(let i=0;i<=n;i++)map[left+i]=to+col[i]
 }
}
