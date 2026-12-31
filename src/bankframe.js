// Both eye projections see the same cloud geometry. Keep it aligned to
// gravity while the viewer rolls, pitches or turns in place. A nearly
// overhead cloud dissolves into the height field before its pole is reached.
export const bankFrame=`
 uniform vec3 cloudViewer;
 vec3 bankFrame(vec3 at,vec2 card,float width,out float weight){
   vec3 ray=cloudViewer-at;
   float side=length(ray.xz);
   float dist=max(.001,length(ray));
   weight=smoothstep(.096,.479,side/dist)*smoothstep(.143,.616,dist/width);
   vec3 right=vec3(ray.z,0.,-ray.x)/max(.0001,side);
   vec3 forward=ray/dist;
   vec3 up=normalize(mix(vec3(0.,1.,0.),cross(forward,right),.786));
   // Bend each wing of the bank away from the observer. This also gives
   // a small parallax cue as the rider crosses the edge of the cloud.
   return at+right*card.x+up*card.y-forward*(.311*card.x*card.x/width);
 }
`
