// Cuboids use a centre on the ground plane and a base height.
function model(id,t=0){
 const parts=[],b=(x,y,z,w,d,h,c)=>parts.push([x,y,z,w,d,h,c]),mid=(z,w,h,c)=>b(0,0,z,w,w,h,c)
 const W='#f5fbff',K='#20314a',R='#eb3946',G='#078371',Y='#ffca39',B='#9d5334',D='#593141',I='#62ddfc',A='#ff882a',L='#fff69e'
 const both=f=>[-1,1].forEach(f)
 function gift(x,y,z,w,c){
 const ribbon=c===G?R:c==='#2763c5'?W:Y
 const part=(dx,dz,width,depth,height,color)=>b(x+dx*w,y,z+dz*w,width*w,depth*w,height*w,color)
 part(0,0,.94,.94,.76,c)
 part(0,.71,1,1,.06,D)
 part(0,.77,1.04,1.04,.21,c)
 for(let [width,depth] of [[.18,1.06],[1.06,.18]]){
 part(0,0,width,depth,.77,ribbon)
 part(0,.77,width+.02,depth+.02,.23,ribbon)
 }
 both(i=>{
 part(i*.21,1,.22,.18,.09,ribbon)
 part(i*.29,1.08,.09,.18,.14,ribbon)
 part(i*.19,1.19,.25,.18,.08,ribbon)
 })
 part(0,1,.22,.25,.2,Y)
 b(x,y+w*.55,z+w*.47,w*.25,w*.08,w*.23,Y)
 b(x,y+w*.6,z+w*.54,w*.06,w*.04,w*.09,D)
 }
 function face(y,z){both(i=>b(i*1.45,y,z,.85,.4,1,K))}
 switch(id){
 case 'snowman':
 mid(0,7,5,W);mid(5,5.6,4,W);mid(8,6,1.3,R);mid(9,5,4.5,W);face(2.5,11.4);b(0,3.3,10.5,1,2,1,A);mid(13.5,6,.6,K);mid(14,4,2,K)
 both(i=>{b(i*3.6,0,6,2,.7,.7,B);b(i*4.4,0,6,.6,.6,2+i*Math.sin(t),B);b(0,3,6+i,.7,.5,.7,K)});break
 case 'pine':case 'tree':case 'star_tree':{
 let small=id==='pine',star=id==='star_tree',k=small?1:1.75
 mid(0,2*k,4*k,B)
 for(let j=0;j<5;j++){
 let w=(9-j*1.5)*k,z=(2+j*2.35)*k
 mid(z,w,2*k,star?'#384494':j%2?G:'#106652');mid(z+2*k,w-.6,k,small?W:star?I:'#29ad83')
 if(!small)both(i=>{b(i*w*.28,w/2,z+.5,1.4,1,1.4,star?L:i===1?R:Y);b(w/2,i*w*.27,z,1,1.5,1.5,L)})
 }
 if(!small){mid(24,2,5,Y);b(0,0,25.5,5,2,2,L)}break}
 case 'lantern':mid(0,4,1,K);mid(1,1.6,8,B);mid(9,5,1,K);mid(10,4,4,Math.sin(t)>0?Y:L);mid(14,6,1,K);mid(15,4,1,W);break
 case 'gift_pile':gift(-1.9,-1.9,0,5.4,R);gift(2.6,2.6,0,3.8,G);gift(-2,2.8,0,3,'#2763c5');break
 case 'elf':case 'penguin':{
 let elf=id==='elf'
 both(i=>b(i*1.8,1,0,2.6,4,1.5,elf?D:A))
 mid(1,6,6,elf?G:K);b(0,3,1.6,4,.5,4,elf?Y:W)
 both(i=>b(i*3.6,0,2,1.5,3,4,elf?G:K))
 mid(6,7,1.5,R);mid(7.5,6,5,elf?'#ffbf94':K)
 if(!elf){b(0,3,7.5,5,.3,3.8,W);b(0,3.7,8.5,1.6,1.5,1,A)}
 face(3.2,9.5)
 if(elf){mid(12,7,1,W);mid(13,6,2,G);mid(15,4,2,G);mid(17,2,2,R)}break}
 case 'candy':for(let i=0;i<10;i++)b(i<7?-2:i===7?0:2,0,(i<7?i:i===9?5:6)*2,2,2,2,i%2?W:R);break
 case 'bench':case 'fence':{
 let f=id==='fence'
 both(i=>{b(i*3.5,0,0,1.4,2,6,B);b(i*3.5,0,6,1.8,2.4,.6,W)})
 for(let z of [2,4.5])b(0,1,z,10,f?1:z===2?5:1,1.3,'#ce8041')
 b(0,1,5.8,10,1.3,.5,W);break}
 case 'mailbox':mid(0,2,7,B);mid(7,6,4,R);mid(11,6.6,.8,W);b(0,3,9,4,.4,.6,K);b(0,3.4,7.7,3,.4,1.5,W);b(3,0,9,.6,1,5,Y);break
 case 'path':both(i=>both(j=>b(i*2.45,j*2.45,0,4.6,4.6,.45,i===j?'#8995af':'#adb6c8')));break
 case 'cabin':case 'gingerbread':{
 let sweet=id==='gingerbread'
 mid(0,16,11,sweet?'#d67936':B)
 for(let j=0;j<6;j++){b(0,0,11+j*1.5,18-j*3,17,1.6,B);both(i=>b(i*(8.4-j*1.5),0,11+j*1.5,3,19,2,sweet&&j%2?R:W))}
 b(0,8,0,4,.7,7,D);b(1,8.5,3,.6,.7,.6,Y)
 both(i=>{b(i*5,8,4,3,.6,4,L);b(8,i*4,4,.7,4,4,Y);if(sweet)b(i*7.5,8,0,1,1,11,W)})
 b(4,-4,14,3,3,6,D);b(4,-4,20,4,4,1,W)
 if(t)b(4,-4,22+t%4,2,2,2,'#cedceb');break}
 case 'sled':case 'train':{
 let train=id==='train'
 both(i=>{b(0,i*3,0,19,1,1,Y);if(train)for(let x of [-6,0,6])b(x,i*3,0,3,2,3,K)})
 b(0,0,2,18,7,2,R);b(-5,0,4,6,7,train?7:4,train?G:R)
 if(train){b(-5,0,11,8,9,1,R);b(-5,3.5,7,4,.6,3,L);b(4,0,4,10,6,4,'#2771af');b(6,0,8,3,3,4,K);b(6,0,12,4,4,1,Y)}
 else{gift(0,0,4,4,G);gift(5,0,4,5,'#2763c5')}break}
 case 'stall':both(i=>b(i*8,0,0,1,2,13,B));b(0,2,0,17,7,6,B);b(0,2,6,18,8,1,Y);both(i=>b(i*4,3,7,2,2,2,W))
 for(let i=-4;i<=4;i++){b(i*2,0,13,2,14,2,i%2?R:W);b(i*2,7,11,2,1,2,i%2?R:W)}break
 case 'castle':mid(0,23,11,I);b(0,12,0,6,1,8,'#3765bc')
 both(i=>both(j=>{let x=i*10,y=j*10;b(x,y,0,7,7,18,'#8aeaff');b(x,y+3.5,11,2,1,4,L);for(let n=0;n<4;n++)b(x,y,18+n*2,8-n*2,8-n*2,2,n%2?I:W)}))
 mid(11,10,14,'#5da6ef');mid(25,12,3,W);mid(28,6,5,I);mid(33,2,4,Y);break
 default:{
 let gold=id==='golden_deer',deer=gold||id==='reindeer',dragon=id==='dragon',fox=id==='snow_fox',c=gold?Y:deer?'#bf703f':dragon?I:W,z=deer?7+.4*Math.sin(t):5
 both(i=>both(j=>b(i*2,j*2,0,1.6,1.6,3,deer?D:c)))
 b(0,-1,2.8,6,7,4,c);b(0,2,z,5.5,4,4.5,c);face(4,z+2);b(0,4.4,z+.4,2,1,1.6,deer?R:K)
 both(i=>{b(i*2,2,z+4,1.5,1.5,fox?3:1.5,c)
 if(deer){b(i*2,1,z+5,1,1,5,gold?L:D);b(i*3,1,z+7,3,1,1,B);b(i*4,1,z+8,1,1,2,B)}
 if(dragon)for(let j=0;j<4;j++)b(i*(3+j*1.6),-2,5+j*2,2,6-j,5,j%2?'#6385ff':I)})
 if(fox){b(3,-3,4,3,3,5,W);b(3,-3,9,3,3,1,K)}
 if(dragon)b(0,-6,3,3,7,2,I)
 }}
 return parts
}
const project=(x,y,z=0)=>[(x-y)*10,(x+y)*5-z*11]
function poly(c,points,color,shade=0){
 c.beginPath();points.forEach(p=>c.lineTo(...p));c.closePath();c.fillStyle=color;c.fill()
 if(shade){c.fillStyle='rgba(12,34,81,'+shade+')';c.fill()}
}
function cube(c,[x,y,z,w,d,h,color]){
 let top=(a,b)=>project(x+a*w/2,y+b*d/2,z+h),a=top(-1,-1),b=top(1,-1),e=top(1,1),f=top(-1,1),down=([x,y])=>[x,y+h*11]
 poly(c,[f,e,down(e),down(f)],color,.12);poly(c,[e,b,down(b),down(e)],color,.32);poly(c,[a,b,e,f],color)
}
function drawModel(c,id,r=0,t=0,preview=false){
 let list=model(id,t)
 for(let p of list)for(let i=0;i<r;i++) [p[0],p[1],p[3],p[4]]=[-p[1],p[0],p[4],p[3]]
 list.sort((a,b)=>a[2]-b[2]||a[0]+a[1]-b[0]-b[1])
 c.save()
 if(preview){
 let pts=list.flatMap(([x,y,z,w,d,h])=>[-1,1].flatMap(i=>[-1,1].flatMap(j=>[z,z+h].map(k=>project(x+i*w/2,y+j*d/2,k)))))
 let bound=i=>[Math.min(...pts.map(p=>p[i])),Math.max(...pts.map(p=>p[i]))]
 let [a,b]=bound(0),[u,v]=bound(1),k=230/Math.max(b-a,v-u)
 c.translate(128,128);c.scale(k,k);c.translate(-(a+b)/2,-(u+v)/2)
 }
 list.forEach(p=>cube(c,p));c.restore()
}
const sprites={}
function sprite(id,r=0){
 let key=id+r
 if(!sprites[key]){
 let cv=document.createElement('canvas');cv.width=cv.height=256
 drawModel(cv.getContext('2d'),id,r,0,true);sprites[key]=cv.toDataURL()
 }
 return '<img draggable="false" alt="'+item(id).name+'" src="'+sprites[key]+'">'
}
