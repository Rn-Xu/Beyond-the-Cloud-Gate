import {hollow} from './valleystone'
const pos='vec3('+hollow.x.toFixed(3)+','+hollow.y.toFixed(3)+','+hollow.z.toFixed(3)+')'
export const groundTone=`
if(code>20.5&&code<22.5){
    vec3 place=filmPos-`+pos+`;
    vec2 XZ=place.xz;
    vec3 trail=texture2D(fieldMap,XZ*.025+.5).rgb;
    vec3 wind=texture2D(vaporLace,XZ*.092+vec2(.412,.168)).rgb;
    float wide=texture2D(vaporLace,XZ*.047).r;
    float high=(1.-smoothstep(.14,.26,length(fwidth(XZ))));
    if(code<21.5){
       vec3 green=atlasTex(groundMap,vec2(0.),vec2(.5),XZ*.386+wind.rg*.074).rgb;
       vec3 mineral=atlasTex(groundMap,vec2(.5),vec2(.5),XZ*.612).rgb;
       vec3 crumb=atlasTex(groundMap,vec2(.5),vec2(.5),XZ.yx*1.844).rgb;
       float d=length((XZ-vec2(7.984,-4.473))*vec2(.988,1.156));
       float bank=1.-smoothstep(3.513,5.038,d+.226*sin(1.2*XZ.y));
       float fiber=dot(green,vec3(.372,.663,.147));
       float weather=smoothstep(.166,.748,wind.r+.24*(wide-.5)+.12*sin(1.913*XZ.x-.116*XZ.y)+.146*fiber);
       vec3 bracken=mix(vec3(.096,.181,.064),vec3(.309,.319,.084),weather);
       vec3 hill=bracken*(.563+.343*wind.g+fiber*1.61)+green*vec3(.232,.38,.291);
       vec3 dry=vec3(.328,.253,.164)*(.553+1.079*mineral.r+.65*crumb.g+.315*wide);
       float foot=smoothstep(.168,.835,trail.r+.594*(wind.g-.493)-.451*(fiber-.19));
       vec3 pebbles=vec3(.143,.192,.174)*(.674+.952*mineral.g+1.169*crumb.g);
       vec3 field=mix(hill,dry,foot);
       field=mix(field,pebbles,bank);
       field*=.93-.346*trail.b-.583*trail.g;
       float mottle=smoothstep(.466,.693,wind.r+.416*(wind.g-.42)+.34*wide);
       field*=.942+.079*mottle;
       diffuseColor.rgb=field*(.831+.237*diffuseColor.rgb);
    }else{
       vec3 grit=atlasTex(groundMap,vec2(.5),vec2(.5),XZ*.871).rgb;
       vec3 tooth=atlasTex(groundMap,vec2(.5),vec2(.5),XZ.yx*2.773).rgb;
       vec3 lichen=atlasTex(groundMap,vec2(.0),vec2(.5),XZ*1.04).rgb;
       float surf=.453+.662*grit.g+.561*tooth.r+.332*wind.g;
       float join=smoothstep(.318,.912,trail.g)*smoothstep(.333,.741,lichen.g*1.238+.61*wind.r);
       float fault=pow(max(0.,sin(dot(XZ,vec2(7.3,4.73))+3.244*wind.r+.481*grit.g)),63.);
       diffuseColor.rgb*=max(.342,surf)*(1.-.194*fault*high);
       diffuseColor.rgb=mix(diffuseColor.rgb,lichen*vec3(.766,.92,.667),join*.857);
    }
}
if(code>22.5&&code<23.5){
    // Unwrap by arc length and depth in metres. Unlike the ground
    // projection this one does not flatten along a vertical face.
    vec2 uv=st+vec2(.239,.413);
    vec3 flow=texture2D(vaporLace,uv*vec2(.147,.206)).rgb;
    vec2 point=uv+.111*(flow.xy-.5);
    vec3 turf=atlasTex(groundMap,vec2(.0),vec2(.5),point*.664).rgb;
    vec3 grit=atlasTex(groundMap,vec2(.5),vec2(.5),point*.547).rgb;
    vec3 fine=atlasTex(groundMap,vec2(.5),vec2(.5),uv*1.946).rgb;
    vec3 jag=atlasTex(groundMap,vec2(.5),vec2(.5),uv*vec2(.171,.112)).rgb;
    float t=diffuseColor.r;
    float face=diffuseColor.g;
    float moisture=diffuseColor.b;
    float cover=smoothstep(.189,.692,t+.491*(flow.g-.481)+.704*(turf.r-.143)+.63*(moisture-.5));
    float silt=.5+.5*cos(uv.y*52.+5.16*flow.r+9.72*grit.g);
    vec3 earth=mix(vec3(.111,.084,.064),vec3(.216,.142,.085),silt);
    vec3 flint=mix(vec3(.165,.153,.167),vec3(.391,.337,.266),flow.r);
    flint*=.238+2.109*jag+.724*grit.g+.638*fine.r;
    vec3 bed=mix(flint,earth*(.602+1.327*grit.g+.937*fine.r),smoothstep(.056,.377,t));
    vec3 bedgrass=mix(vec3(.105,.143,.046),vec3(.307,.332,.102),clamp(.675*flow.r+.753*moisture-.176,0.,1.));
    vec3 foliage=bedgrass*(.372+1.947*turf.g+1.301*turf.r+.417*flow.r+.573*fine.r);
    vec3 color=mix(bed,foliage,cover)*face;
    vec3 uv3=filmPos*vec3(.128,.082,.128);
    vec3 w=abs(cross(dFdx(filmPos),dFdy(filmPos)));
    w/=max(.00000001,max(w.x,max(w.y,w.z)));
    w*=w;w*=w;
    w/=max(.0001,dot(w,vec3(1.)));
    vec3 granite=w.x*atlasTex(groundMap,vec2(.5),vec2(.5),uv3.zy).rgb+
                 w.z*atlasTex(groundMap,vec2(.5),vec2(.5),uv3.xy).rgb+
                 w.y*atlasTex(groundMap,vec2(.5),vec2(.5),uv3.xz).rgb;
    float rust=.745+.286*flow.r+.114*moisture;
    vec3 slate=face*rust*granite*vec3(.784,.798,.884);
    float crust=clamp((.296-t)*4.71+.278*(grit.g-.22)+.579*(flow.r-.622),0.,1.);
    diffuseColor.rgb=mix(color,slate,crust*(1.-cover));
    pig.rgb=granite;
}
if(code>23.5 && code<24.5){
    vec2 board=st*vec2(.873,1.023);
    vec3 ash=atlasTex(groundMap,vec2(.5,.0),vec2(.5),board).rgb;
    vec3 speck=atlasTex(groundMap,vec2(.5,.5),vec2(.5),board*2.203).rgb;
    float curl=board.y*111.73+3.17*sin(board.x*7.16+board.y*11.18)+14.7*ash.g;
    float raised=.5+.5*cos(curl);
    float gloss=(1.-smoothstep(1.37,3.131,fwidth(curl)));
    float scar=pow(raised,13.)*gloss;
    vec3 sapwood=mix(vec3(.939,.881,.823),vec3(.967,1.091,1.178),speck.g*2.31);
    float grain=dot(vec3(.451,.392,.157),ash);
    vec3 wood=sapwood*(.49+1.037*grain+.289*speck.r-.162*scar+.066*raised*gloss);
    pig.rgb=wood;
    diffuseColor.rgb*=wood;
}
if(code>24.5 && code<25.5){
    float u=st.x*6.2831853;
    float wave=3.*u-st.y*38.708;
    float thread=21.*u+st.y*129.113;
    float read=1.-smoothstep(.836,3.14,fwidth(thread));
    float bright=.91+.143*cos(wave)+read*(.092*cos(thread)+.049*sin(2.*thread));
    diffuseColor.rgb*=bright;
}
`
