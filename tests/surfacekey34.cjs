// Test harness only. Keep the app cameras, geometry, skinning, displacement,
// alpha rejection and real stereo framebuffer. Replace colour **after** the
// original fragment program with a hash of the draw and eye-space depth.
// Skip draws which do not write depth. No depth readback from the headset.
module.exports='('+function instrument(){
 const P=WebGL2RenderingContext.prototype,programs=new WeakMap(),active=new WeakMap(),use=P.useProgram,source=P.shaderSource
 const probe=window.surfaceProbe={value:0,calls:0,unmarked:0}
 P.shaderSource=function(s,text){
    if(this.getShaderParameter(s,this.SHADER_TYPE)===this.FRAGMENT_SHADER&&text.includes('gl_FragColor')&&/void\s+main\s*\(/.test(text)){
       text=text.replace(/void\s+main\s*\(/,'void silkMain(')+`
uniform highp float surfaceNumber;
void main(){
 silkMain();
 if(surfaceNumber<0.)discard;
 if(surfaceNumber>0.){
    highp float d=1./max(gl_FragCoord.w,1.e-5);
    highp float bin=floor(d*(d<18.?2000.:64.));
    highp float index=surfaceNumber;
    gl_FragColor=vec4(mod(index*153.+floor(index/256.),256.),mod(floor(index/256.)*183.+index*17.,256.),mod(bin*23.+index*41.,256.),255.)/255.;
 }
}
`
    }
    return source.call(this,s,text)
 }
 P.useProgram=function(p){
    const value=use.call(this,p)
    active.set(this,p)
    return value
 }
 for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
    const draw=P[k]
    P[k]=function(...args){
       const p=active.get(this)
       if(p){
          let data=programs.get(p)
          if(!data){
             data={at:this.getUniformLocation(p,'surfaceNumber'),last:0}
             programs.set(p,data)
          }
          if(probe.value>0){
             if(!data.at)probe.unmarked++
             probe.calls++
          }
          if(data.at&&probe.value!==data.last){
             this.uniform1f(data.at,probe.value);data.last=probe.value
          }
       }
       return draw.apply(this,args)
    }
 }
}.toString()+')();'
