// Runs only behind the loading screen, inside film.prime's scissor.
// No scene update, player input, camera movement or change to the hint's parent.
import {T} from '../src/base'
import {pearLetter} from '../src/pearletter'
import primeCoat from './coat352.cjs'

const prepared=new WeakMap()
export function takeSlip(w,title,words){
 const saved=prepared.get(w)
 if(saved){
    prepared.delete(w)
    if(saved.title===title&&saved.words===words)return saved.map
    saved.map.dispose()
 }
 return pearLetter(title,words)
}

export function warmTree(w,hint){
 const r=w.renderer
 if(!w.display.immersive||r.xr.isPresenting||r.getRenderTarget()||!r.getScissorTest()||prepared.has(w))return
 const coat=primeCoat(w,T)
 if(!coat)return
 const title=w.ui.txt('取一枚山梨','Take a pear')
 const words=w.ui.txt('面向果篮，轻捏左手。','Look at the basket and pinch left.')
 const map=pearLetter(title,words)
 const sheet=new T.Scene(),eye=new T.PerspectiveCamera(60,1.5,.032,10)
 eye.position.z=1
 eye.updateMatrixWorld()
 sheet.matrixWorldAutoUpdate=false
 sheet.children.push(hint)
 const placeholder=hint.material.map,visible=hint.visible,cull=hint.frustumCulled
 try{
    hint.visible=true
    hint.frustumCulled=false
    hint.material.map=map
    r.render(sheet,eye)
    prepared.set(w,{title,words,map})
 }finally{
    hint.material.map=placeholder
    hint.visible=visible
    hint.frustumCulled=cull
    sheet.children.length=0
    if(!prepared.has(w))map.dispose()
 }
}
