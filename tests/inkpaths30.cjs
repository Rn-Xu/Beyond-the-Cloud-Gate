const assert=require('node:assert/strict'),fs=require('fs')
require('./browser.cjs')(async p=>{
 const rows=await p.evaluate(()=>{
    const {w,j,blocked,platform,T}=dev
    const {PI,cos,sin,abs,round,max,min}=Math
    const square=[[0,.97],[1,.41],[-.62,-.8],[0,1],[1,-.46],[-.87,-.59],[1,.64]]
    const line=(P,t)=>{
      const s=t*(P.length-1),i=min(P.length-2,Math.floor(s))
      return P[i].map((a,k)=>a+(P[i+1][k]-a)*(s-i))
    }
    const cases=[
      ['h',t=>[t*2-1,.266]],['v',t=>[0,1-t*2]],
      ['V',t=>[t*2-1,1-4*abs(t-.5)]],
      ['slash',t=>[1-t*2,1-t*2]],
      ['edges',t=>line(square,t)],
      ['loop',t=>[cos(2*PI*t),sin(2*PI*t)]],
      ['infinity',t=>[sin(2*PI*t),sin(4*PI*t)]],
      ['star',t=>line(Array.from({length:6},(_,k)=>[sin(k*PI*.8),-cos(k*PI*.8)]),t)],
      ...Array.from({length:6},(_,k)=>['bend'+k,t=>[sin((k+1)*PI*t),cos((k+2)*PI*t)]]),
      ['wavy',t=>[.082*sin(t*PI*28),.964*sin(t*PI*6)]],
      ['curlicue',t=>[t*cos(21*t),t*sin(21*t)]],
      ['edgeL',t=>[-1,t*2-1]],['edgeR',t=>[1,t*2-1]],
    ]
    const results=[]
    j.start('explore')
    const r=w.realm,a=w.inkroad
    r.obtain('awaken')
    for(let [i,[key,fx]] of cases.entries()){
       w.memory.market()
       j.pos.set(-84+.413*cos(4*i),28.064,69.37)
       j.floor=platform(w,j.pos.x,j.pos.z,27.3);j.yaw=j.goalYaw=0
       const mark=Array.from({length:49},(_,i)=>fx(i/48).map(a=>round(127.5+126*a)))
       const made=a.draw(mark);r.touch()
       const row={key,made,length:+a.length.toFixed(1),impacts:0,bad:0,top:0,frames:0,runs:[]}
       for(let pass=0;pass<2;pass++){
          if(pass)r.touch()
          const fps=[45,24,60,36,30,18][(i+pass)%6],dt=1/fps
          const start=j.t
          let last=-1
          for(let k=0;k<fps*85;k++){
             j.advance(dt,{})
             if(!Number.isFinite(j.pos.length()))row.bad++
             if(blocked(w,...j.pos.toArray(),!j.fly))row.impacts++
             row.frames++
             row.top=max(row.top,+j.vel.length().toFixed(2))
             if(!a.piloting)break
             last=a.cursor
          }
          for(let k=0;k<5*fps;k++)j.advance(dt,{})
          row.runs.push({last,fps,site:j.floor?.site,at:a.focus()?.key,open:r.openSky,air:j.fly,seconds:+(j.t-start-5).toFixed(1)})
       }
       results.push(row)
    }
    return results
 })
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/inkpaths.json',JSON.stringify(rows,null,2))
 const bad=rows.filter(r=>!r.made||r.bad||r.impacts||r.runs[0].site!==-5||r.runs[1].site!==-4||r.runs.some(q=>q.air||q.open!==7))
 console.log(JSON.stringify({samples:rows.length,frames:rows.reduce((n,r)=>n+r.frames,0),maxspeed:Math.max(...rows.map(r=>r.top)),bad}))
 assert.equal(bad.length,0)
})
