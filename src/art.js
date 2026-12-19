const svg=body=>'<svg aria-hidden="true" viewBox="0 0 160 140">'+body+'</svg>'
const artImage=name=>'<img class="prop '+name+'" draggable="false" alt="" src="'+(window.packedArt?.[name]||'assets/'+name+'.png')+'">'
const ice=artImage('block')
const fissures=svg('<g class="crack" fill="none" stroke="#092850" stroke-width="2.6"><path d="M75 26L70 60L85 72L55 91L47 124M70 60L48 56L21 80M85 72L109 64L136 89M55 91L82 107L92 131M109 64L118 36L138 24"/></g>')
const pickaxe=artImage('pickaxe')
const gem=artImage('crystal')
const keyArt=artImage('key')
function chest(a,i){
 return artImage('chest')+'<b>'+a.toUpperCase()+'</b>'
}
function box(i){
 const variant=[0,1,2,3,2,3,0,1,1,0,3,2][i]
 return '<span class="parcel parcel-'+i+'">'+artImage('gift'+variant)+'</span>'
}
