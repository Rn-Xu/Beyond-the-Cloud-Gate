// Distance from the eave to the upper rim of a hip. The lower roof
// must meet the upper sill *inside* its body, never inside the opening.
// Leave at least 74 mm for the cut end of the last ceramic course.
export function rimExtent(rd,inner,axis,well){
 const landing=1.-(inner+.083)/rd+.097
 const opening=1.-2*(Math.abs(axis)+well+.074)/rd
 return Math.min(.699,landing,opening)
}
