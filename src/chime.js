import {T,PI,tau,half,sin,cos,smooth,col,tint,surface,WHITE} from './base'
import {turn,weld,wire,gilt,bronze} from './craft'

const shadow=0x5b341d,jade=0x146965
export const pivot=.682

// The pivot belongs to the casting. Two cheeks support a pin through the
// central eye. Only the eye, shank and striker swing about the local Z axis.
export function hanger(b){
 turn(b,0,0,0,[
   [-.587,.035,shadow],[-.583,.066,bronze],[-.577,.077,gilt],[-.568,.079,wire],
   [-.556,.092,jade],[-.551,.108,0x135450],[-.544,.117,bronze],[-.538,.138,gilt],
   [-.531,.145,wire],[-.519,.147,gilt],[-.493,.124,shadow]],40,
   (a,v)=>1+.081*cos(8*a)*sin(v*PI))
 for(const d of [-1,1]){
    const z=d*.0615
    b.rod(0x855534,[0,-pivot,z],[0,-.558,z],.031,.038,0,16)
    b.rod(gilt,[0,-pivot,d*.032],[0,-pivot,d*.086],.044,.038,0,28)
    b.rod(bronze,[0,-pivot,d*.086],[0,-pivot,d*.092],.036,.031,0,24)
    b.ring(wire,0,-pivot,d*.092,.026,.003,0,0,0,28,6)
    b.egg(jade,0,-pivot,d*.092,.018,.018,.008,0,12)
 }
 b.rod(0x996139,[0,-pivot,-.039],[0,-pivot,.039],.021,.021,0,32)
}
export function striker(b,compact){
 const n=compact?32:48
 // The thick band at the equator is the striking face. Keep all decorative
 // ribs inside that envelope on the outward swing.
 const profile=[
    [-2.09,0,0x864523],[-2.087,.026,gilt],[-2.078,.04,wire],[-2.07,.043,bronze],
    [-2.061,.047,shadow],[-2.054,.052,jade],[-2.047,.067,0x399b89],[-2.036,.071,wire],
    [-2.029,.072,bronze],[-2.011,.08,shadow],[-1.992,.094,0xad6633],[-1.954,.108,gilt],
    [-1.929,.119,0xb7783b],[-1.894,.132,0x633820],[-1.878,.144,gilt],[-1.871,.148,wire],
    [-1.865,.149,bronze],[-1.858,.151,shadow],[-1.852,.162,0xb87131],[-1.838,.167,gilt],
    [-1.818,.17,0xffca72],[-1.796,.167,gilt],[-1.782,.162,0xb46b36],[-1.774,.148,shadow],
    [-1.769,.145,wire],[-1.759,.14,bronze],[-1.733,.131,jade],[-1.702,.107,0x166460],
    [-1.673,.085,0x103e44],[-1.662,.073,shadow],[-1.657,.077,gilt],[-1.65,.078,wire],
    [-1.639,.072,bronze],[-1.631,.057,shadow],[-1.607,.048,gilt],[-1.597,.048,wire],
    [-1.589,.039,0x965825],[-1.582,.028,shadow],[-1.493,.026,0x80432d],[-.921,.023,0xac6a30],
    [-.37,.022,bronze],[-.199,.028,0x82441c],[-.178,.038,gilt],[-.166,.041,wire],
    [-.155,.033,shadow],[-.146,.032,0x185650],[-.129,.036,jade],[-.118,.043,bronze],
    [-.108,.046,wire],[-.1,.045,gilt],[-.09,.032,shadow],[-.068,.019,bronze],[-.05,.009,gilt]]
 const g=surface(n,profile.length-1,(u,v,i,k)=>{
    const a=i===n?0:u*tau
    let [y,r,c]=profile[k]
    const line=.5+.5*cos(a*8),shade=col(c)
    if(k>=9&&k<=14){
       const s=sin(PI*(k-9)/5)
       r+=.012*s*line
       y+=.016*s*line
       shade.lerp(col(0x5b2d1b),s*(1-line)*.6)
       shade.lerp(col(0xf4c569),s*line**7*.632)
    }
    if(k>=25&&k<=29){
       const s=sin(PI*(k-25)/4)
       r+=.012*s*line
       y-=.019*s*line
       shade.lerp(col(0x49c1a1),.444*s*line)
       shade.lerp(col(0xffcd7b),s*(1-line)**6)
    }
    if(k>=38&&k<42){
       r+=.002*line
       shade.multiplyScalar(.67+.67*line)
    }
    return [r*sin(a),y,r*cos(a),u,v,shade]
 })
 const idx=g.index.array,array=[]
 for(let j=0;j<n;j++)array.push(0,j+n+2,j+n+1)
 // The fan at the underside faces down. All higher rows wind outwards.
 for(let i=n*6;i<idx.length;i++)array.push(idx[i])
 g.setIndex(array);g.computeVertexNormals()
 const normal=g.attributes.normal
 for(let i=0;i<=n;i++)normal.setXYZ(i,0,-1,0)
 b.add(weld(g,n),WHITE)
 b.ring(0xbe8746,0,0,0,.044,.017,0,0,0,40,12)
 for(const d of [-1,1])b.ring(wire,0,0,d*.014,.044,.004,0,0,0,40,6)
}
