import {T,group,mesh} from './base'
import {flow} from './doemane'
import {elkRig} from './doerig'
import {stagMask,skullAt} from './doeface'
import {moonAntlers} from './antlers'
import {clothKit} from './anvilcraft'
export function immortalStag(){
 const root=group()
 root.name='九秋 · 鹿鸣涧'
 const pal=clothKit(),rig=elkRig(root,pal),{skin,skull}=rig,mask=stagMask(skull)
 const antlers=moonAntlers(skull,pal),plume=flow(rig,pal)
 return {root,skin,mask,rig,antlers,plume,pose(t,state={}){rig.pose(t,state);plume.pose(t,state);mask.pose(t,state);antlers.pose(t,skull.rotation)}}
}
