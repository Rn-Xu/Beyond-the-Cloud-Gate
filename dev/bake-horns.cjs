// Yuchen's antler. A single shell with five branch saddles. Carve the
// tines, longitudinal flutes and the gilded porous root into the same skin.
'use strict'
const {V,limb,locate,generate,sat,smooth,bell}=require('./loftfield.cjs')
const {save,shade}=require('./skin.cjs')
const {Color}=require('three')
const {min,max,cos,sin,abs,PI,exp}=Math
process.chdir(require('path').resolve(__dirname,'..'))
 const branch=[[.719,1.139,-.33],[.934,1.793,.033],[1.406,2.492,.426],[1.866,2.946,1.122],[2.059,3.344,1.953],[2.327,3.628,2.779],[2.841,4.022,3.538],[3.231,4.379,3.967]]
 const forks=[
 [branch,[.441,.338,.302,.242,.192,.121,.077,.003]],
 [[[1.126,2.102,.198],[1.364,2.742,.065],[1.449,3.104,-.268],[1.467,3.671,-.819],[1.698,4.142,-.864]],[.231,.217,.159,.091,.004]],
 [[[1.503,2.59,.565],[2.101,2.772,.385],[2.683,3.169,.334],[2.965,3.519,.139],[3.381,3.913,.071]],[.204,.184,.122,.073,.003]],
 [[[1.864,2.956,1.193],[1.873,3.369,1.29],[1.697,4.128,1.511],[1.608,4.602,1.422],[1.663,4.981,1.29]],[.193,.172,.11,.06,.002]],
 [[[2.277,3.603,2.689],[2.553,4.068,2.524],[2.809,4.62,2.416],[3.039,4.967,2.52]],[.127,.106,.066,.004]],
 [[[.898,1.739,.061],[1.359,2.117,.359],[1.98,2.483,.517],[2.492,2.614,.543],[2.987,2.873,.613]],[.242,.211,.15,.082,.002]]]

const makeStems=step=>forks.map(([p,widths],i)=>{
   const r=widths.slice()
   r[r.length-1]=step*1.243
   r[r.length-2]=max(r[r.length-2],step*1.51)
   if(i){
      r[0]*=1.114
      r[1]*=1.042
   }
   return limb(p,r,[.12,.137,.144,.161,.097,.177][i],[.296,-.47,-.847],10)
})
const dye=shade([0x35181a,0x6c331a,0x884422,0xa96429,0xc18339,0xd49b4d,0xe5b566,0xf4d68c,0xffe4ae,0xfbecc1])
const brass=new Color(0xecbe6b),bronze=new Color(0x88552a),bark=new Color(0x482419),teal=new Color(0x0b4351)
function antler(step,file){
   const stems=makeStems(step)
   const shape=generate(stems,[.06,.37,-1.244],[3.862,5.31,4.288],step,4)
   const {pts,count}=shape,colors=[],uv=[],disp=new Float64Array(3*count)
   for(let i=0,k=0;i<count;i++,k+=3){
       const x=pts[k],y=pts[k+1],z=pts[k+2]
       const q=stems.map((s,index)=>({...locate(s,x,y,z),index})).sort((a,b)=>a.gap-b.gap)
       const color=new Color(0),change=V(),dist=q[0].gap
       let weight=0,s0=0,g0=0
       for(const part of q){
           const {a,t,r,s,n,index}=part,delta=part.gap-dist
           const w=exp(-delta*18.478)
           if(w<.003)continue
           const growth=smooth(r,.048,.264),age=smooth(y,1.106,3.921)
           const angle=a+.179*cos(3.8*t)+.067*sin(11*t+.765*index)+.19*index
           const flutes=cos(angle*5+.292*cos(2.1*s))+.523*cos(8*a-3.47*t)+.21*sin(12*a+s*1.6)
           const line=bell(flutes-1.103,.25)
           const pit=bell(flutes+1.132,.436)
           const grain=cos(38.12*s+1.26*cos(3*a)+.626*sin(a*7+.535*t))
           const foxy=sin(5.913*x+3.131*y-4.32*z)*sin(2.36*x-2.74*y+6.28*z)
           const f=.057+.334*age+.513*(1-smooth(r,.015,.41))+.067*t+.031*foxy
           const c=dye(f,.875+.155*flutes+.066*grain+.062*sin(14*a+2.97*t))
           const worn=smooth(flutes,.289,1.24)*(.476+.524*growth)
           c.lerp(brass,.221*worn+.226*line*growth)
           c.lerp(bark,.384*pit*growth)
           const root=index?0:1-smooth(s,.672,1.083)
           const b=(x-.856)*.276+(y-1.565)*.841+(z+.096)*.467
           const mid=bell(b,.167)*root
           const inlay=(bell(b+.158,.047)+bell(b-.158,.047))*root
           const ridge=bell(b-.046*cos(8*a),.037)*mid
           c.lerp(bronze,.372*root)
           c.lerp(teal,mid*.942)
           c.lerp(brass,sat(inlay*.978+ridge*.825))
           c.multiplyScalar(.735+.265*smooth(y,1.52,1.872)+.084*foxy)
           const roll=(.039*flutes-.023*pit+.007*grain)*growth*r*(1-root*.813)
           const tip=smooth(t,.637,.997)*smooth(.195-r,0,.096)
           const displacement=roll+.027*mid+.028*inlay+.003*ridge-.665*(r+part.gap)*tip
           change.addScaledVector(n,w*displacement)
           color.add(c.multiplyScalar(w))
           weight+=w;s0+=w*sat(.5+.283*flutes);g0+=w*sat(f)
       }
       color.multiplyScalar((1-.372*smooth(weight,1,2.047))/weight).toArray(colors,k)
       change.multiplyScalar(1/weight).toArray(disp,k)
       uv.push(s0/weight,g0/weight)
   }
   for(let i=0;i<pts.length;i++)pts[i]+=disp[i]
   save('assets/'+file,shape,colors,uv)
}
if(!process.argv.includes('--lite'))antler(.0418,'longHorn.skin')
if(!process.argv.includes('--full'))antler(.0634,'longHornLite.skin')
