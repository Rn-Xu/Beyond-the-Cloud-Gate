'use strict'
// Only the raw stereo images can move to a second volume. Reports and
// encoded video remain in the project. Never store machine paths in a log.
const path=require('node:path'),assert=require('node:assert/strict')
module.exports=dir=>{
 const base=process.env.CLOUDGATE_XR_FRAMES
 if(!base)return path.join(dir,'stereo')
 const tag=path.basename(dir)
 assert(path.isAbsolute(base)&&/^[A-Za-z0-9_-]+$/.test(tag))
 return path.join(base,tag,'stereo')
}