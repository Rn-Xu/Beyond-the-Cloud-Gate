import {T,group,vec,min,max,hypot,sin,cos,PI} from './base'
import {passPine} from './oldpine'
import {leafFall} from './leaffall'
import {osmanthus} from './goldosmanthus'
import {fieldwork} from './fieldwork'
import {meadowGrass} from './rillgrass'
import {summerPath} from './summerpath'
import {stoneGarden} from './silvergarden'
import {reflection} from './mirror'
import {chiWater} from './chiwater'
import {chiShou} from './chishou'
import {streamBank} from './agate'
import {mapleLeaf} from './mapleleaf'
import {autumnBark} from './autumnbark'
import {roam} from './roam'
import {fallow,deerShade} from './stagpath'
import {pearStand} from './mountainpear'
import {herbStore} from './herbstore'
import {keeperTea} from './keepertea'
import {keeperRest} from './keepersilk'
import {writingCorner} from './keeperdesk'
import {treeLight} from './maplelight'
import {mapleCrown} from './maplecrown'
import {mapleRoom} from './mapleroom'
import {mapleStair} from './maplestair'
import {hollowMaple} from './heartwood'
import {floorSite} from './timber'
import {valleyStone,hollow,meadow,linden} from './valleystone'
import {immortalStag} from './jiuqiu'
import {creatureLOD} from './creaturelod'
import herd from '../assets/jiuqiuLOD.skin'

export function stagwood(w){
 const s=floorSite(w,hollow)
 s.bore=vec(linden.x,0,linden.z).add(s.p.position)
 valleyStone(s)
 passPine(s)
 summerPath(s)
 streamBank(s)
 chiShou(s)
 chiWater(s)
 stoneGarden(s)
 hollowMaple(s)
 mapleStair(s)
 mapleRoom(s)
 mapleCrown(s)
 autumnBark(s)
 mapleLeaf(s)
 writingCorner(s)
 keeperRest(s)
 keeperTea(s)
 herbStore(s)
 const counter=pearStand(s)
 const model=immortalStag(),{root}=model
 s.p.add(root)
 root.position.set(-.914,meadow(-.914,5.54),5.54)
 root.scale.setScalar(.001)
 const path=fallow(s,model),shade=deerShade(s,model)
 const stag=w.stag={s,model,path,shade,counter,life:{phase:'free',elapsed:0,bond:false,held:false,throwTime:1.044}}
 const driver=stag.driver=roam(stag)
 stag.test=driver.guard.test
 ;(w.movingParts??=[]).push({update(pos,dt){driver.move(pos,dt)}})
 // The detailed skin has no static camera-space bounding sphere.
 // Use a conservative enclosure of all checked antler and hoof poses.
 const envelope=new T.Box3()
 ;(w.performers??=[]).push({o:root,bounds:envelope})
 creatureLOD(w,root,envelope,[[model.skin,herd]])
 const full=vec(2.543,3.506,2.543),heel=vec(-2.543,-.887,-2.543)
 w.actors.push(({pos,t})=>{
    root.visible=pos.distanceToSquared(s.p.position)<62**2
    if(root.visible&&w.journey.mode!=='play')path.place(t,driver.profile.d,0,0,-.493)
    envelope.min.copy(root.position).add(s.p.position).add(heel)
    envelope.max.copy(root.position).add(s.p.position).add(full)
    shade()
 })
 fieldwork(s)
 osmanthus(s)
 leafFall(s)
 meadowGrass(s,model)
 s.herbs.commit()
 s.finish()
 treeLight(s)
 const water=s.spring.water,mat=water.material
 mat.defines={MAPLE_POOL:1}
 if(!w.compact){
    mat.defines.MAPLE_REFLECTION=1
    Object.assign(mat.uniforms,{reflectance:{value:0},skyWater:{value:w.maps.dawn},projectWater:{value:new T.Matrix4()}})
    for(let e of w.stageCells)if(e.o.parent===s.p&&!e.o.userData.omitMirror)e.reflect=true
    reflection(w,s.p,water,true)
 }
}
