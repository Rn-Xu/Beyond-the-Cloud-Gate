const {cross}=require('./meshclearance30.cjs')
const {cut}=require('./aosections.cjs')
const check=process.argv.includes('--check')
for(let compact of [false,true]){
 const {w,T,part,ranges}=require('./aorig.cjs')(compact)
 const m=w.ao.rims.geometry,plate=part('覆甲').geometry,outer=cut(plate),rows=cut(m)
 let count=0,pairs=0,miss=[],touch=[]
 for(let k=0;k<44;k++){
    const key=k<18?'spray0-'+k:'spray1-'+(k-18)
    const [a,b]=ranges[key]
    const subset=rows.filter(([l,r])=>l>=a&&r<=b)
    for(let i=0;i<subset.length;i++){
       const r=subset[i]
       if(!cross(m,plate,0,r,outer[k]).hits)miss.push([k,i])
       count++
       for(let j=0;j<i;j++){
          const q=cross(m,m,1,r,subset[j])
          pairs++
          if(q.hits)touch.push([k,i,j,q.hits])
       }
    }
 }
 console.log(JSON.stringify({compact,count,pairs,miss:miss.length,firstMiss:miss.slice(0,10),touch:touch.length,firstTouch:touch.slice(0,15)}))
 if(check&&(miss.length||touch.length))process.exitCode=1
}
