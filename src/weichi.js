// A physical nine-line teaching board. The solution is evaluated by liberties
// on the grid, not by a screen coordinate or a particular camera position.
import {T,tau,PI,half,abs,min,max,clamp,smooth,cos,sin,vec,group,mesh,flat,lit,glow,tint,rng,Batch,WOOD,PAVE,WHITE} from './base'
import {gilt,bronze,wire,teal,turn,pair,fine} from './craft'
import {carpet,cushion,table} from './studio'
import {point} from './interest'

const B=1,W=2
const neighbours=k=>[k%9>0?k-1:-1,k%9<8?k+1:-1,k>=9?k-9:-1,k<72?k+9:-1].filter(x=>x>=0)
export function targetGroup(board,k){
 const group=new Set([k]),free=new Set()
 for(const z of group){
   for(const n of neighbours(z)){
     if(!board[n])free.add(n)
     else if(board[n]===board[z])group.add(n)
   }
 }
 return {group:[...group],liberties:[...free]}
}
export function playStone(board,k){
 if(k<0||k>=81||board[k])return null
 const next=board.slice();next[k]=B
 const taken=[]
 for(const i of neighbours(k)){
   if(next[i]!==W)continue
   const chain=targetGroup(next,i)
   if(!chain.liberties.length){
     for(const s of chain.group){next[s]=0;taken.push(s)}
   }
 }
 if(!targetGroup(next,k).liberties.length)return null
 return {board:next,taken}
}
export function goProblem(){
 const board=Array(81).fill(0)
 for(let [x,z] of [[2,4],[3,3],[3,5],[4,3],[5,4],[5,5],[1,1],[2,2],[1,6],[6,6],[7,4],[4,1],[7,2]])board[x+9*z]=B
 for(let [x,z] of [[3,4],[4,4],[4,5],[1,2],[2,1],[7,6],[6,7],[6,2],[2,6],[7,1],[5,1],[1,7]])board[x+9*z]=W
 return board
}
const spacing=.124
export function peachProblem(s,x,y,z){
 const {w,p,b}=s,top=y+.848
 b.frame(x,y,z,0,()=>{
   carpet(b,2.963,2.374,0x264844)
   b.frame(0,.018,0,0,()=>table(b,2.131,1.41,.698))
   for(let d of pair)b.frame(0,.017,d*.964,0,()=>cushion(b,.302))
   b.box(0xcb9050,0,.774,0,1.174,.109,1.174)
   b.box(0xe1a953,0,.816,0,1.165,.034,1.165)
   b.box(0xf9c377,0,.836,0,1.163,.021,1.163)
   fine(b,f=>{
     const rand=rng(217)
     for(let k=0;k<9;k++){
       for(let h of [-1,1]){
         f.box(0x472719,h===1?(k-4)*spacing:0,.849,h===1?0:(k-4)*spacing,h===1?.006:spacing*8,.004,h===1?spacing*8:.006)
       }
     }
     for(let pt of [[2,2],[6,2],[4,4],[2,6],[6,6]])f.cyl(0x351d14,(pt[0]-4)*spacing,.852,(pt[1]-4)*spacing,.014,.005,.014,0,8)
     for(let d of pair){
        const X=d*.806,Z=d*.272
        turn(f,X,.718,Z,[[0,.11,bronze],[.039,.167,teal],[.143,.183,0x3b7475],[.186,.147,gilt],[.197,.142,wire],[.197,.12,0x713829],[.117,.127,0x483029],[.11,0,0x241e22]],21)
        for(let k=0;k<18;k++){
           const q=rand(0,.11),a=rand(0,tau)
           f.egg(d>0?0x182532:0xfff7dd,X+q*sin(a),.882+rand(0,.044)-.108*q,Z+q*cos(a),.038,.016,.038,0,7,rand(-.46,.5),0,rand(-.42,.42))
        }
        f.egg(0x2e6872,X,.74,-Z,.178,.027,.178,0,17)
        f.ring(gilt,X,.742,-Z,.171,.009,half,0,0,22,4)
        f.egg(wire,X,.789,-Z,.034,.031,.034,0,10)
     }
   })
 })
 const set=goProblem(),tableTop=group(p,x,top,z),at=tableTop.localToWorld(vec())
 const position=k=>vec((k%9-4)*spacing,.029,(Math.floor(k/9)-4)*spacing)
 const pieces=[],material=[null,lit(0x172636,{shininess:104,specular:0xa5bfc7}),lit(0xfff6de,{shininess:81,specular:0x784728})]
 const g=new T.SphereGeometry(.057,14,9);g.scale(1,.423,1)
 const fixed=new Batch()
 for(let [k,c] of set.entries()){
   if(!c)continue
   const pos=position(k)
   if([39,40,49].includes(k)){
     const piece=mesh(tableTop,g,material[c]);piece.position.copy(pos)
     pieces.push({k,piece,pos})
   }else fixed.egg(c===B?0x182535:0xfff4d9,pos.x,pos.y,pos.z,.057,.024,.057,0,12)
 }
 fixed.draw(tableTop,lit(WHITE,{vertexColors:true,shininess:84,specular:0x8b9696}))
 const player=mesh(tableTop,g,material[B]),ghost=mesh(tableTop,new T.TorusGeometry(.06,.009,6,26),flat(0x2ee8d6))
 ghost.rotation.x=-half
 const origin=vec(),dir=vec(),grab=vec(),mouse=new T.Vector2()
 let active=false,hover=-1,attempt=-30,choice=-1,selected=-1
 const reset=()=>{active=false;hover=-1;attempt=-30;choice=-1}
 function ray(o,d){
   if(d.y>=-.02)return -1
   const t=(at.y+.029-o.y)/d.y
   if(t<0||t>3.023)return -1
   grab.copy(o).addScaledVector(d,t).sub(at)
   const i=Math.round(grab.x/spacing)+4,j=Math.round(grab.z/spacing)+4
   if(min(i,j)<0||max(i,j)>8)return -1
   return i+9*j
 }
 const eyes=()=>{
   const j=w.journey
   return ray(j.pos,dir.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch)))
 }
 function cursor(x,y){
    if(!active)return -1
    const j=w.journey
    dir.set(x/innerWidth*2-1,1-y/innerHeight*2,.42).unproject(w.eye).sub(j.pos).normalize()
    return hover=ray(j.pos,dir)
 }
 function place(k){
   const r=w.realm
   if(k<0||!active)return false
   const move=playStone(set,k)
   if(!move){r.message('此处不可落子','Unplayable','换一个空的交叉点。','Try an empty intersection.',2.691);return true}
   choice=k;attempt=w.journey.t
   w.sound.event('piece')
   if([39,40,49].every(i=>move.taken.includes(i))){
      active=false;r.obtain('game')
      r.message('一子解局','Three captured','白子已收入棋罐。你赢下了照花汀的残局。','The three stones return to their bowl. A win at Peach Spring.')
   }else{
      r.message('还剩一气','One liberty remains','找出棋盘正中三颗白子旁唯一的空位。','Find the only empty point next to the central white group.',3.417)
   }
   return true
 }
 function challenge(r,j){
    if(active){
       if(!place(hover>=0?hover:eyes()))r.message('看向棋盘','Aim at the board','点空位，或用准星对准交叉点按 F。','Tap an empty point or aim at one and interact.')
       return
    }
    active=true;hover=-1
    if(!j.vr){
      const v=at.clone().sub(j.pos)
      const target=Math.atan2(v.x,-v.z)
      j.goalYaw+=Math.atan2(sin(target-j.goalYaw),cos(target-j.goalYaw))
      j.goalPitch= Math.atan2(v.y,Math.hypot(v.x,v.z))
    }
    r.message('黑先 · 一手提三子','Black to play',j.vr?'看向交叉点，左手轻扣落子。':'点棋盘空位，围住正中相连的三颗白子。',j.vr?'Look at a point and tap the left trigger.':'Tap one empty intersection to capture the three white stones.',5.476)
 }
 point(s,'weiqi',[x,top+.06,z],'对弈 · 一手提三子','Capture three',challenge,{range:2.621,when:r=>!r?.has('game')})
 const api={reset,cursor,get active(){return active},pick:(x,y)=>active&&place(cursor(x,y)),place,at,position,get hover(){return hover}}
 w.weiqi=api
 w.actors.push(({t,pos})=>{
   const r=w.realm,clear=r.has('game'),age=clear?r.elapsed('game'):t-attempt
   tableTop.visible=pos.distanceToSquared(at)<27**2
   if(pos.distanceToSquared(at)>2.776**2||w.journey.mode!=='play')reset()
   if(!tableTop.visible)return
   const k=hover<0?eyes():hover
   ghost.visible=active&&k>=0
   if(ghost.visible){ghost.position.copy(position(k));ghost.position.y+=.037;ghost.material.color.set(set[k]===0?0x56ffd0:0xf99d45)}
   player.visible=clear||age<1.23
   if(player.visible){
     player.position.copy(position(clear?58:choice));player.position.y+=.303*(1-smooth(age,0,.196))
     player.scale.setScalar(clear?1:1-smooth(age,.861,1.211))
   }
   for(const [i,q] of pieces.entries()){
      const u=clear?smooth(age,.229+i*.11,1.061+i*.12):0
      q.piece.visible=u<1
      q.piece.position.copy(q.pos).lerp(grab.set(-.806,.086,-.272),u)
      q.piece.position.y+=sin(PI*u)*.51
   }
 })
}
