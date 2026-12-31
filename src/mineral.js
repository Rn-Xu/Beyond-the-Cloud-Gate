import {T} from './base'
import texture from '../assets/mineral.skin'
let atlas
export function stoneMap(){
 if(!atlas){
    atlas=new T.DataTexture(texture,256,256,T.RGBAFormat,T.UnsignedByteType)
    atlas.wrapS=atlas.wrapT=T.RepeatWrapping
    atlas.minFilter=T.LinearMipmapLinearFilter
    atlas.magFilter=T.LinearFilter
    atlas.generateMipmaps=true
    atlas.needsUpdate=true
 }
 return atlas
}
// Colours never depend on the position on the canvas. Both eyes, the
// reflecting pool and the main view sample the same piece of mineral.
export const stoneSurface=`
 uniform sampler2D mineralMap;
 varying vec3 vStonePoint;
 varying vec3 vStoneNormal;
 vec4 veining(vec3 pos,vec3 weights){
    vec3 w=weights*weights;
    w*=w;
    w/=max(.00001,w.x+w.y+w.z);
    return texture2D(mineralMap,pos.zy+vec2(.173,.271))*w.x+
           texture2D(mineralMap,pos.xz+vec2(.54,.654))*w.y+
           texture2D(mineralMap,pos.xy)*w.z;
 }
 vec3 toolmarks(vec3 P,vec3 N,float h,float strength){
    vec3 u=dFdx(P),v=dFdy(P);
    vec3 r1=cross(v,N),r2=cross(N,u);
    float det=dot(u,r1);
    vec3 grad=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
    return normalize(N-strength*grad/max(1e-8,abs(det)));
 }
`
export function engrave(shader,detail){
 shader.uniforms.mineralMap={value:stoneMap()}
 shader.vertexShader='varying vec3 vStonePoint; varying vec3 vStoneNormal;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvStonePoint=position; vStoneNormal=normal;')
 shader.fragmentShader=stoneSurface+shader.fragmentShader.replace('#include <normal_fragment_maps>',
    '#include <normal_fragment_maps>\n'+detail)
}
