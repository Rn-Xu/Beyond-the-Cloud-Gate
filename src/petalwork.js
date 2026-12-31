// Raise a narrow ribbon on the triangles actually rendered, not on the
// analytic curve between samples. Each morph target has its own fitted ribs.
import {PI,sin,cos,max,min,floor,clamp,surface,WHITE} from './base'
import {ramp} from './carving'
const bronze=ramp([0x603713,0xbf8540,0xffdf99,0xc38238,0x71462d])
const silver=ramp([0x367771,0x9ac2a9,0xffefba,0x97c2ad,0x337970])
const coral=ramp([0x894930,0xeb9773,0xfcd196,0xb96542,0x713329])
const pearl=ramp([0x285259,0x79bca0,0xc5e1b8,0x62b9a6,0x276366])

export function chase(g,b,large,warm,level){
 const [nx,ny]=g.gridSize
 const a=g.attributes.position.array,n=g.attributes.normal.array
 const B=nx+1
 function hit(u,v,h){
    const x=clamp(u)*nx,y=clamp(v)*ny
    const i=min(nx-1,floor(x)),j=min(ny-1,floor(y))
    const p=x-i,q=y-j,l=3*(i+j*B),back=p+q>1
    const w1=back?1-q:p,w2=back?1-p:q,w0=1-w1-w2
    const is=back?l+(B+1)*3:l
    const S=k=>(a[is+k]+n[is+k]*h)*w0+(a[l+k+3]+n[l+k+3]*h)*w1+(a[l+k+B*3]+n[l+k+B*3]*h)*w2
    return [S(0),S(1),S(2)]
 }
 const scale=large?.008:.0043
 function flute(paint,x,width,from,to,steps,high=1){
    const g=surface(4,steps,(u,t)=>{
       const z=from+(to-from)*t
       const m=sin(t*PI)**.59
       const v=(u*2-1)
       const h=scale*(.87-v*v)*(.35+.86*m)*high
       const U=x(t)+v*width*(.041+m)
       return [...hit(U,z,h),u,t,paint(u,.68+.22*m)]
    },large)
    b.add(g,WHITE,3)
 }
 if(level<2)flute(warm?bronze:silver,()=>.5,.025,large?.26:.033,.966,level?14:26,1.251)
 if(!level){
    for(let s of [-1,1]){
       const step=t=>.5+s*(.055+.231*sin(PI*t*.898)**1.11)
       flute(warm?coral:pearl,step,.012,large?.293:.082,.91,20,.69)
       if(!warm){
          const f=t=>.5+s*(.039+.086*t+.124*sin(t*PI))
          flute(bronze,f,.023,large?.484:.146,large?.793:.556,18,1.01)
          const d=t=>.5+s*(.119+.052*t+.07*sin(t*PI))
          flute(silver,d,.036,large?.566:.25,large?.741:.48,12,.78)
       }
    }
 }
}
