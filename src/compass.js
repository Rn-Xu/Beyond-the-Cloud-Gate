// Screen-space direction only. A button and its clearance sit wholly on
// the far side of a supporting line through the nearest point of its box.
// Shorten the ray from the centre against all these lines. The angle never
// changes and the arrow cannot jump to the other side of a button.
export function addControl(limits,b,halfW,halfH){
 if(!b.width||!b.height)return
 const x=Math.min(b.right+35,Math.max(b.left-35,halfW))/halfW-1
 const y=1-Math.min(b.bottom+34,Math.max(b.top-30,halfH))/halfH
 if(Math.abs(x)>.898||Math.abs(y)>.628)return
 const d=x*x+y*y
 if(d>.000001)limits.push(x/d,y/d)
}
export function compassFrame(){
 const buttons=document.querySelectorAll('#atlas,#goal,#tools button,#actions button,#keys,#stoop,#pad,#height button')
 const limits=[]
 let dirty=true,edge=.897
 const invalidate=()=>{dirty=true}
 addEventListener('resize',invalidate)
 const watch=typeof ResizeObserver==='function'?new ResizeObserver(invalidate):null
 if(watch)for(const el of buttons)watch.observe(el)
 function scale(x,y,h){
   // Reading layout on every draw is particularly costly in stereo.
   // Refresh only on menu, control, language or viewport changes.
   if(dirty){
      const a=Math.max(1,innerWidth*.5),b=Math.max(1,innerHeight*.5)
      edge=Math.max(.58,Math.min(.897,1-38/a))
      limits.length=0
      for(const el of buttons)addControl(limits,el.getBoundingClientRect(),a,b)
      dirty=false
   }
   h=Math.max(h,Math.abs(x)/edge)
   for(let i=0;i<limits.length;i+=2)h=Math.max(h,x*limits[i]+y*limits[i+1])
   return h
 }
 return {scale,invalidate}
}
