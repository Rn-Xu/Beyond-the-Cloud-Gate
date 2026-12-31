'use strict'
// Only before the title, under the loading cover. Never submit these
// draws to a presenting headset. Borrow the full-resolution skin and mane
// with their bound skeletons, and the scene's own lights and fog. Only
// the temporary scene owns a children list here. No reparenting or ticks.
module.exports=function primeCoat(w=window.dev.w,T=window.dev.T){
 const {scene,renderer:r,stag}=w
 if(!w.display.immersive||r.xr.isPresenting||r.getRenderTarget()||!stag?.model)return false
 const {skin,plume}=stag.model,objects=[skin,plume.nape]
 const surface=new T.Scene()
 surface.matrixWorldAutoUpdate=false
 surface.fog=scene.fog;surface.environment=scene.environment
 surface.environmentIntensity=scene.environmentIntensity
 scene.traverseVisible(p=>{if(p.isLight)surface.children.push(p)})
 const eye=new T.PerspectiveCamera(60,1.5,.032,40)
 eye.position.setFromMatrixPosition(skin.matrixWorld)
 eye.position.y+=1.16
 eye.position.z+=4.5
 eye.updateMatrixWorld()
 const viewport=r.getViewport(new T.Vector4()),rect=r.getScissor(new T.Vector4())
 const cut=r.getScissorTest(),original=objects.map(m=>[m.visible,m.frustumCulled])
 const oldMode=w.pal.mode.value
 try{
    w.pal.mode.value=0
    for(const mesh of objects){
       surface.children.push(mesh)
       mesh.frustumCulled=false;mesh.visible=true
    }
    r.setViewport(0,0,6,4)
    r.setScissor(0,0,4,3);r.setScissorTest(true)
    r.render(surface,eye)
    return {calls:r.info.render.calls,faces:r.info.render.triangles}
 }finally{
    objects.forEach((v,i)=>{[v.visible,v.frustumCulled]=original[i]})
    surface.children.length=0
    r.setViewport(viewport);r.setScissor(rect);r.setScissorTest(cut)
    w.pal.mode.value=oldMode
 }
}
