// Distinct surfaces on a single articulated piece. Codes are constant on
// each triangle, so a change of finish never cuts across a relief patch.
import {T,lit,WHITE} from './base'
export const CAST=1,EDGE=2,GLASS=3,NEPHRITE=4,BRAID=5,RECESS=6
export function work(b,id,fn){
 const at=b.n
 fn()
 b.code.fill(id,at,b.n)
}
export function giltBronze(w){
 if(w.chimeFinish)return w.chimeFinish
 const m=lit(WHITE,{vertexColors:true,shininess:42,specular:0x1c160d,side:T.DoubleSide,fog:true})
 m.customProgramCacheKey=()=> 'gilt-chime'
 m.onBeforeCompile=g=>{
    g.uniforms.duskBell=w.dark
    g.uniforms.bronzeTexture={value:w.maps.lace}
    const shared='varying vec3 bellP; varying vec2 bellUv; varying float craftCode;\n'
    g.vertexShader=shared+'attribute float atlas;\n'+g.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       bellP=position;bellUv=uv;craftCode=atlas;
    `)
    g.fragmentShader=shared+'uniform float duskBell;uniform sampler2D bronzeTexture;\n'+g.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 L=normalize(vViewPosition);
        vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
        vec3 R=normalize((vec4(reflect(-L,normal),0.)*viewMatrix).xyz);
        float NoV=abs(dot(normal,L));
        float rim=pow(clamp(1.-NoV,0.,1.),3.);
        float sky=smoothstep(-.337,.628,R.y);
        float belt=exp(-12.8*abs(R.y-.143));
        float sun=max(0.,dot(R,normalize(vec3(-.472,.182,-.831))));
        vec3 tint=mix(vec3(1.,.777,.487),vec3(.442,.619,.911),duskBell);
        vec3 ambient=mix(vec3(.627,.708,.627),vec3(.139,.274,.502),duskBell);
        float up=max(0.,.236+N.y*.727);
        vec3 dc=diffuseColor.rgb;
        // Object-space scratches stay fixed when the pendulum is moving.
        vec2 uv=bellP.xy+.342*bellP.zy+.763*bellP.zx;
        vec3 tooth=texture2D(bronzeTexture,uv*2.16).rgb;
        vec3 fleck=texture2D(bronzeTexture,uv*7.461+vec2(.213,.341)).rgb;
        float mottled=clamp(.469*tooth.g+.521*fleck.r+.148*tooth.b,0.,1.);
        float l=bellP.y*1131.+tooth.r*4.232+fleck.r*1.251;
        float striae=sin(l)*(1.-smoothstep(.726,4.181,fwidth(l)));
        if(craftCode<2.5){
           float cut=step(1.51,craftCode);
           float patina=(1.-cut)*smoothstep(.544,.818,mottled)*.279;
           float polish=mix(.483,.911,cut)*(.79+.367*fleck.r);
           float sheen=pow(sun,17.+81.*polish);
           vec3 metal=outgoingLight*.588+dc*(.127+.099*up+.106*duskBell);
           metal*=.838+.248*mottled+.031*striae;
           metal=mix(metal,vec3(.039,.112,.093)*(.586+.382*up+.297*tooth.r),patina);
           metal+=dc*(.136*sky+.211*belt)*polish;
           float lightBox=exp(-18.*abs(R.x+.35*sin(R.z*3.66)))*smoothstep(-.43,.38,R.y);
           metal+=((dc+vec3(.261))*lightBox*.231+tint*(sheen*.409+rim*.139)+ambient*belt*.074)*polish;
           outgoingLight=metal;
        }else if(craftCode<4.5){
           float jade=step(3.51,craftCode);
           float streak=sin(112.*uv.x+67.*bellP.z+tooth.b*5.3+tooth.r*4.1);
           float cloud=smoothstep(.424,.776,tooth.r*.461+.426*fleck.g+.131*streak);
           vec3 milky=mix(vec3(.012,.034,.032),vec3(.092,.143,.113),jade)*cloud;
           outgoingLight=outgoingLight*(.726+.153*mottled)+dc*(.182+.146*up)+milky;
           outgoingLight+=ambient*(.143*rim+.048*belt+.022*sky);
           outgoingLight+=tint*.321*pow(sun,69.);
        }else if(craftCode<5.5){
           float weave=(bellUv.x*47.11+bellUv.y*119.346);
           float fibre=cos(weave)*(1.-smoothstep(.463,4.2,fwidth(weave)));
           outgoingLight=outgoingLight*(.733+.098*fibre)+dc*(.188+.173*tooth.g+.21*rim);
        }else{
           outgoingLight=outgoingLight*.547+dc*(.063+.087*fleck.g);
        }
        #include <opaque_fragment>
      `)
 }
 w.chimeFinish=m
 return m
}
