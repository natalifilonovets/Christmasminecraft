let viewLeft=null,hitAreas=[],tool,rot=0,selected=-1,hover,press,board,frame
function resetSelection(){tool=null;rot=0;selected=-1;hover=null;press=null}
function selectPlaced(i){
 let p=s.world[i];selected=i;tool=p.id;rot=p.r;hover={x:p.x,y:p.y}
}
function village(){
 return `<div class="tools">${btn('light',s.night?'Day':'Night')}${btn('png','Save PNG')}<span id="controls"></span></div>
 <div class="field"><canvas width="3600" height="2220" tabindex="0" aria-label="Village. Arrow keys move, Enter places or selects."></canvas></div>
 <div class="inventory">${[...new Set([...s.bag].reverse())].filter(id=>available(s,id)).map(id=>btn('use-'+id,sprite(id)+'<small>'+item(id).name+' ×'+(available(s,id)===Infinity?'∞':available(s,id))+'</small>')).join('')||(s.world.length?'Tap a figure to move it':btn('shop','Get figures in the workshop'))}</div>`
}
function controls(){
 $('#controls').innerHTML=tool?'<b>'+item(tool).name+'</b>'+btn('rotate','Rotate ↻')+(selected>=0?btn('remove','Put away'):'')+btn('cancel','Cancel'):''
 document.querySelectorAll('.inventory button').forEach(b=>b.classList.toggle('selected',b.dataset.a==='use-'+tool))
}
function initBoard(){
 board=$('canvas');controls()
 const field=$('.field')
 field.scrollLeft=viewLeft??(field.scrollWidth-field.clientWidth)/2
 field.onscroll=()=>{viewLeft=field.scrollLeft};cancelAnimationFrame(frame)
 let last=-500
 function loop(t){if(page!=='village')return
 if(t-last>120){paint(t/480);last=t}
 if(!reduced)frame=requestAnimationFrame(loop)}
 loop(0)
}
function paint(time=0,exporting=false){
 const c=board.getContext('2d'),night=s.night
 c.setTransform(1,0,0,1,1800,410)
 let bg=c.createLinearGradient(0,-410,0,1810)
 bg.addColorStop(0,night?'#101e50':'#76cbf3');bg.addColorStop(1,night?'#4765a5':'#eafaff')
 c.fillStyle=bg;c.fillRect(-1800,-410,3600,2220)
 for(let i=0;i<30;i++){
 let x=i*150-2100,y=-400+(i*137)%330
 poly(c,[[x-550,450],[x,y],[x+550,450]],night?'#263f76':'#70a6da')
 poly(c,[[x-135,y+210],[x,y],[x+135,y+210],[x+30,y+160],[x-30,y+220]],night?'#7b9bce':'#f6fcff')
 }
 for(let i=0;i<20;i++)for(let d of [-1,1]){
 c.save();c.translate(d*(i*92+130),i*44+32);c.scale(1.6,1.6);drawModel(c,'pine');c.restore()
 }
 cube(c,[80,80,-9,160,160,8,'#637998']);cube(c,[80,80,-1,160,160,1,'#e6faff'])
 function tile(x,y,w,h,color){
 let points=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([i,j])=>project(i*10,j*10))
 poly(c,points,color);c.lineWidth=2;c.strokeStyle='#6999c960';c.stroke()
 }
 for(let x=0;x<16;x++)for(let y=0;y<16;y++)tile(x,y,1,1,night?'#819ccf':(x+y)%2?'#e6f6ff':'#f3fcff')
 let list=[...s.world]
 if(!exporting&&selected>=0){let p=list[selected];tile(p.x,p.y,...size(p),'#ffcf55')}
 if(!exporting&&tool&&hover&&(selected<0||hover.x!==s.world[selected].x||hover.y!==s.world[selected].y)){
 let p={...hover,id:tool,r:rot,ghost:true};tile(p.x,p.y,...size(p),fits(s,p,selected)?'#60e1ba':'#f75b71');list.push(p)
 }
 const depth=p=>p.x+p.y+size(p).reduce((a,b)=>a+b)/2
 list.sort((a,b)=>depth(a)-depth(b))
 hitAreas=[]
 for(let p of list){
 let [w,h]=size(p),[x,y]=project(10*p.x+5*w,10*p.y+5*h)
 if(!p.ghost){
 let top=Math.max(...model(p.id).map(a=>a[2]+a[5]))
 hitAreas.unshift({x,y,top:top*11,width:(w+h)*36,i:s.world.indexOf(p)})
 }
 c.save();c.translate(x,y)
 if(p.ghost)c.globalAlpha=.54
 c.beginPath();c.ellipse(0,3,68*Math.max(w,h),30*Math.min(w,h),0,0,Math.PI*2);c.fillStyle='#213b6738';c.fill()
 if(night&&['lantern','castle','star_tree','cabin'].includes(p.id)){
 let g=c.createRadialGradient(0,-75,0,0,-75,170);g.addColorStop(0,'#ffec82bb');g.addColorStop(1,'#ffec8200');c.fillStyle=g;c.fillRect(-170,-245,340,340)}
 drawModel(c,p.id,p.r,time);c.restore()
 }
}
function cell(e){
 const b=board.getBoundingClientRect(),u=((e.clientX-b.left)*3600/b.width-1800)/200,v=((e.clientY-b.top)*2220/b.height-410)/100
 let x=Math.floor(v+u),y=Math.floor(v-u)
 if(x>=0&&x<16&&y>=0&&y<16)return {x,y}
}
function hit(pos){
 if(!pos)return -1
 return s.world.findIndex(p=>{let [w,h]=size(p);return pos.x>=p.x&&pos.y>=p.y&&pos.x<p.x+w&&pos.y<p.y+h})
}
function pickModel(e){
 const b=board.getBoundingClientRect(),x=(e.clientX-b.left)*3600/b.width-1800,y=(e.clientY-b.top)*2220/b.height-410
 return hitAreas.find(p=>Math.abs(p.x-x)<p.width&&y<=p.y+20&&y>=p.y-p.top)?.i??hit(cell(e))
}
function boardDown(e,a){
 if(a?.startsWith('use-')){resetSelection();tool=a.slice(4);controls();press={fromBag:true}}
 if(e.target===board){hover=cell(e);press={i:pickModel(e),pos:hover,x:e.clientX,y:e.clientY};paint()}
}
function boardMove(e){
 if(!board?.isConnected)return
 if(press&&!press.fromBag&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>7&&!press.moved){
 press.moved=true
 let i=press.i;if(i>=0&&!tool){selectPlaced(i);controls()}
 }
 if(e.target===board||press){hover=cell(e);paint()}
}
function put(pos){
 let i=hit(pos)
 if(!tool){if(i>=0)selectPlaced(i);controls();paint();return}
 if(!pos)return
 let p={...pos,id:tool,r:rot}
 if(!fits(s,p,selected)){tone(180);$('#controls b').textContent='No room';return}
 if(selected>=0)s.world[selected]=p
 else if(available(s,tool))s.world.push(p)
 let repeat=selected<0&&available(s,tool)===Infinity,id=tool,r=rot
 resetSelection();if(repeat){tool=id;rot=r}
 tone(440,660);save();go('village')
}
function boardUp(e){
 if(!press)return
 let i=press.i
 press=null
 if(e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY)===board){
 if(!tool&&i>=0){selectPlaced(i);controls();paint();return}
 put(cell(e))
 }
}
function villageClick(a,x){
 if(a==='light'){s.night=!s.night;save();return go('village')}
 if(a==='png'){paint(0,true);let link=document.createElement('a');link.download='winter-village.png';link.href=board.toDataURL();link.click()}
 if(a==='use'){resetSelection();tool=x}
 if(a==='rotate'&&tool){if(selected<0&&!hover)hover={x:7,y:7};rot=(rot+1)%4;if(selected>=0){let p={...s.world[selected],r:rot};if(fits(s,p,selected)){s.world[selected]=p;save()}else{rot=s.world[selected].r;$('#controls b').textContent='No room';return}}}
 if(a==='remove'&&selected>=0){s.world.splice(selected,1);resetSelection();save();return go('village')}
 if(a==='cancel')resetSelection()
 controls();paint()
}
function boardKey(e){
 if(e.key==='Escape')villageClick('cancel')
 if(e.key.toLowerCase()==='r')villageClick('rotate')
 if(e.target!==board)return
 hover??={x:7,y:7}
 if(e.key==='Enter')return put(hover)
 if(e.key.startsWith('Arrow')){
 e.preventDefault();let k=['ArrowLeft','ArrowRight'].includes(e.key)?'x':'y'
 hover[k]=Math.max(0,Math.min(15,hover[k]+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)));paint()
 }
}
