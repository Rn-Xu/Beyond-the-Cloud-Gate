import {shellFace} from './aoskull'
import {starCrest} from './aoseal'
import {scarab} from './aoridge'
import {aoLocks,finishHair} from './aobeard'
import {aoCrown} from './aocrest'
import {aoEyes} from './aogaze'
export function turtleHead(s,parts){
 const {body}=parts
 const begin=body.faces
 shellFace(s.w,body)
 if(__DEBUG__)parts.mark('skull',body,begin)
 aoEyes(s,parts)
 scarab(s,parts)
 const hair=aoLocks(s,parts)
 aoCrown(s,parts,hair)
 finishHair(s.w,parts,hair)
 starCrest(s,parts)
}
