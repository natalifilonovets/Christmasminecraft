const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let s,unsafe=false,page='home',timer,drag,filter='All',ctxAudio
function warn(){unsafe=true;$('#warning').textContent='Save unavailable. Original data kept. Playing in memory only.'}
try{s=restore(localStorage);save()}catch{s=fresh();warn()}
function save(){if(!unsafe)try{persist(localStorage,s)}catch{warn()}}
function tone(...notes){
 if(!s.settings.sound||!window.AudioContext)return
 ctxAudio??=new AudioContext()
 notes.forEach((f,i)=>{
 let c=ctxAudio,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.095
 o.frequency.value=f;o.connect(g);g.connect(c.destination)
 g.gain.setValueAtTime(.001+s.settings.volume*.0012,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32)
 o.start(t);o.stop(t+.34)
 })
}
const btn=(a,t,cl='',attrs='')=>`<button data-a="${a}" class="${cl}" ${attrs}>${t}</button>`
const closeBtn=()=>btn('close','Close')
function pop(html){modal.innerHTML=html;if(!modal.open)modal.showModal()}
const screens={mine:'Ice Mine',shop:'Workshop',village:'Village',book:'Collection',report:'Report'}
function hud(){
 let l=s.lesson
 return `<header><nav>${btn('home','⌂','homeBtn','aria-label="Home"')}${Object.entries(screens).map(([a,t])=>btn(a,t,page===a?'selected':'')).join('')}</nav>
 <div class="status">${page==='mine'&&current(l)?btn('restart','↻','restartIcon','aria-label="Start again" title="Start again"'):''}<b>${l.index} / ${l.ids.length}</b><span class="forge" aria-label="${s.rate===1?'One task per key':'Forge '+s.forge+' of '+s.rate}">${s.rate===1?'':Array.from({length:s.rate},(_,i)=>'<i class="'+(i<s.forge?'lit':'')+'">'+gem+'</i>').join('')}</span><strong aria-label="Keys: ${s.keys}">${keyArt}${s.keys}</strong>${s.settings.help?btn('rules','?','','aria-label="Rule book"'):''}${btn('mute',s.settings.sound?'Sound on':'Muted')}</div></header>`
}
function home(){
 return `<section class="title"><h1>WINTER<br><span>BLOCKCRAFT</span></h1><h2>THE MYSTERY COLLECTION</h2></section><section class="menu">${btn('play','▶ &nbsp; '+(s.lesson?'Continue':'Play'),'primary')}${s.lesson?btn('restart','↻ &nbsp; Start again'):''}${btn('how','How to play')}</section><a class="channel" href="https://t.me/cherryladyenglish" target="_blank" rel="noopener noreferrer" aria-label="Telegram · @cherryladyenglish"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#219ed9"/><path fill="white" d="M4 11.6 19.5 5.6 17 18.5 11 14.2 16.4 8.9 9 13.5Z"/></svg>@cherryladyenglish</a>${btn('teacher','Teacher’s Mode','teacherSide')}`
}
function go(next){
 clearTimeout(timer);drag=null;modal.close();page=next
 if(page!=='village')resetSelection()
 app.className=page
 let body=({home,mine,shop,book,village,report,teacher})[next]()
 app.innerHTML=(screens[next]?hud():'')+body
 if(next==='village')initBoard()
 if(next==='teacher')updateCount()
}
function moreButton(){
 return btn('more','More tasks · '+Math.min(s.settings.count,eligible(s.settings).length)+' tasks','primary')
}
function earnButton(){
 return current(s.lesson)?btn('mine','Back to the mine'):moreButton()
}
function finish(){
 const l=s.lesson
 return `<section class="panel finish">
 <h2>Round complete!</h2>
 <p>${l.index} tasks solved · ${l.earned} ${l.earned===1?'key':'keys'} earned</p>
 ${s.keys?btn('shop','Open gifts · '+s.keys+' '+(s.keys===1?'key':'keys')):''}
 ${btn('village','Build my village')}
 <hr><p>Want more toys for your village?<br>Play another round to earn more keys!</p>
 ${moreButton()}${btn('restart','Start again')}</section>`
}
function mine(){
 let l=s.lesson,q=current(l)
 if(!q)return finish()
 let review=l.index===l.ids.length
 return `<section class="minefield"><div class="prompt" aria-live="polite">${review?'<small>Practice · No keys · '+(l.reviewed?.length||0)+' done · '+l.review.length+' left</small>':''}<h2>${l.active?q.prompt:'Tap the same block 3 times'}</h2></div>
 <div class="blocks">${l.active?btn('crystal',gem+'<span>'+q.prompt+'</span>','','aria-label="Time crystal. Choose a chest"'):Array.from({length:5},(_,i)=>btn('ice',ice+fissures+'<em>'+pickaxe+'</em>','','data-block="'+i+'" data-hits="'+(l.hits?.[i]||0)+'" aria-label="Mine ice block '+(i+1)+'"')).join('')}</div>
 <div id="message" aria-live="polite">${l.active?(l.attempt?hint(q):'Drag the crystal or tap a chest'):s.keys?btn('shop','Open a Mystery Box'):s.rate===1?'Solve 1 task to earn 1 key':'Solve '+s.rate+' tasks to earn 1 key'}</div>
 <div class="chests">${l.chests.map((a,i)=>btn(a,chest(a,prep.indexOf(a)),'','aria-label="'+a.toUpperCase()+'"')).join('')}</div></section>`
}
function hint(q,ok=false){
 let f=s.settings.feedback,phrase=q.prompt.replace('___',q.answer),a=q.answer.toUpperCase(),ruMode=f==='Russian'
 if(f==='Off')return ok?'✓ Correct!':'Try again'
 if(ok)return '✓ '+phrase+' · '+a+' — '+(ruMode?ru:categories)[q.category]
 if(s.lesson.attempt>=2)return phrase+' → '+a
 return (ruMode?'Подумай, что это за выражение. ':'Try again · ')+(ruMode?ru:categories)[q.category]
}
function respond(a){
 let l=s.lesson,q=current(l),before=s.keys,rate=s.rate,cr=$('[data-a=crystal]')
 if(page!=='mine'||!l.active||!cr)return
 let ok=answer(s,a);save()
 $('#message').textContent=hint(q,ok)
 if(!ok){tone(235);cr.animate([{transform:'translateX(-10px)'},{transform:'translateX(10px)'},{}],reduced?0:300);return}
 tone(655,825,980)
 let rect=cr.getBoundingClientRect(),to=$('[data-a='+a+']').getBoundingClientRect()
 cr.style.transform='translate('+(to.x+to.width/2-rect.x-rect.width/2)+'px,'+(to.y-rect.y)+'px) scale(.1)';cr.style.opacity=0
 $('[data-a='+a+']').classList.add('glow')
 $('header').outerHTML=hud()
 if(before<s.keys){$('.forge').innerHTML=gem.repeat(rate);$('.forge').classList.add('crafted');$('.status strong').classList.add('earned');$('#message').append(' · +1 key!')}
 timer=setTimeout(()=>go('mine'),s.settings.feedback==='Off'?650:1850)
}
function dig(el){
 const l=s.lesson
 if(page!=='mine'||l.active||!current(l)||!el.isConnected)return
 l.hits??=Array(5).fill(0)
 const hits=++l.hits[el.dataset.block]
 el.dataset.hits=hits
 tone(130+hits*55,320+hits*90)
 if(hits<3){
 save()
 $('#message').textContent=hits===1?'1 / 3 · Two more hits!':'2 / 3 · One more hit!'
 if(!reduced){
 el.animate([{translate:'-3px'},{translate:'3px'}, {translate:'0px'}],160)
 const axe=el.querySelector('em')
 axe.style.display='block'
 axe.getAnimations().forEach(animation=>animation.cancel())
 axe.animate([{transform:'rotate(12deg)'},{transform:'translate(-12%,25%) rotate(-58deg)',offset:.48},{transform:'rotate(0)'}],{duration:245,easing:'ease-in-out'}).onfinish=()=>axe.style.display=''
 }
 return
 }
 delete l.hits
 l.active=true;save();tone(860,1320);go('mine')
 if(!reduced){for(let i=0;i<16;i++){
 let chip=document.createElement('i');chip.className='chip';$('.blocks').append(chip)
 let angle=i*Math.PI/8
 chip.animate([{transform:'scale(1)'},{transform:'translate('+Math.cos(angle)*130+'px,'+Math.sin(angle)*95+'px) rotate(200deg)',opacity:0}],550).onfinish=()=>chip.remove()
 }}
}
function shop(){
 function slotView(i){
 const id=shelfItem(s,i)
 if(id)return '<i data-slot="'+i+'" title="'+item(id).name+' · '+item(id).rarity+'">'+sprite(id)+'</i>'
 return btn('box-'+i,box(i),'','aria-label="Mystery gift '+(i+1)+' · 1 key"')
 }
 const full=s.opened.length===12
 const action=!s.keys?earnButton():full?btn('refill','New gifts'):''
 const note=full?'All gifts opened!':s.keys?'Tap a gift · 1 key each':'Earn more keys in the mine'
 return `<section class="shelves"><h2>Mystery Workshop</h2>${[0,4,8].map(n=>'<div>'+[n,n+1,n+2,n+3].map(slotView).join('')+'</div>').join('')}<footer><span role="status">${note}</span>${action}</footer></section>`
}
function book(){
 let owned=new Set(s.bag)
 return `<section class="panel wide"><h2>Collection Book · ${owned.size}/24</h2>${['All',...rarities].map(r=>btn('filter-'+r,r,r===filter?'selected':'')).join('')}<div class="cards">${items.filter(i=>filter==='All'||i.rarity===filter).map(({id,name,rarity})=>owned.has(id)?`<article>${sprite(id)}<b>${name}</b><small>${rarity}</small>${available(s,id)?btn('place-'+id,'Place'):''}${s.world.some(p=>p.id===id)?btn('find-'+id,'Find in village'):''}</article>`:'<article class="hiddenToy">'+sprite(id).replace(/alt="[^"]+"/,'alt="Unknown"')+'?</article>').join('')}</div></section>`
}
function teacher(){
 let o=s.settings
 const checks=(k,v)=>v.map(x=>'<label><input type="checkbox" name="'+k+'" value="'+x+'" '+(o[k].includes(x)?'checked':'')+'>'+x+'</label>').join('')
 const select=(k,label,v)=>'<label>'+label+' <select name="'+k+'">'+v.map(x=>'<option '+(o[k]==x?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
 return `<form class="panel wide"><h2>Teacher’s Mode</h2>
 <fieldset><legend>Difficulty</legend>${btn('all-levels','Mixed')}${checks('levels',levels)}</fieldset>
 <fieldset><legend>Categories</legend>${btn('all-cats','All')}${checks('cats',categories)}</fieldset>
 <label>Main questions <input name="count" type="number" min="1" max="54" list="counts" value="${o.count}"><datalist id="counts">${[6,9,12,15,18].map(n=>'<option>'+n+'</option>').join('')}</datalist></label><b id="available"></b>
 <div>${select('rate','Questions per key',[1,2,3,5])}${select('feedback','Feedback',['English','Russian','Off'])}</div>
 ${s.forge?'<p>Finish your current key at '+s.forge+'/'+s.rate+' before the new frequency applies.</p>':''}
 ${Object.entries({repeat:'Repeat mistakes',shuffle:'Shuffle chest positions',help:'Rule Book',sound:'Sound'}).map(([k,v])=>'<label><input name="'+k+'" type="checkbox" '+(o[k]?'checked':'')+'>'+v+'</label>').join('')}
 <label>Volume <input type="range" name="volume" value="${o.volume}"></label>
 <hr>${btn('start','Start lesson','primary')}${btn('home','Cancel')}${btn('reset','Reset village and collection','danger')}</form>`
}
function options(){
 let f=new FormData($('form')),o={}
 for(let k in s.settings)o[k]=Array.isArray(s.settings[k])?f.getAll(k):typeof s.settings[k]==='boolean'?f.has(k):typeof s.settings[k]==='number'?Number(f.get(k)):f.get(k)
 return o
}
function updateCount(){
 let o=options(),n=eligible(o).length,valid=n&&o.count>0&&Number.isInteger(o.count)
 $('#available').textContent=n+' available · '+(valid?Math.min(o.count,n):0)+' selected'
 $('[data-a=start]').disabled=!valid
}
document.oninput=()=>{if(page==='teacher')updateCount()}
document.onsubmit=e=>e.preventDefault()
function report(previous=false){
 let l=previous?s.homework:s.lesson,{bad,right,counts}=stats(l)
 let summary=['Questions completed · '+l.index+'/'+l.ids.length,'Correct on first try · '+right+' ('+(l.index?Math.round(right/l.index*100):0)+'%)',prep.map((a,i)=>a.toUpperCase()+' '+counts[i]).join('     '),'Keys earned · '+l.earned+'   Boxes opened · '+l.boxes,'Figures collected · '+l.figures.length+' '+l.figures.map(id=>item(id).name).join(', '),'Tricky expressions',...bad.map(byId).map(q=>q.prompt.replace('___',q.answer)),bad.length?'':'No mistakes'].join('\n')
 const toggle=s.homework?btn(previous?'report':'original',previous?'Current round':'First round'):''
 const actions=previous?'':(current(l)?btn('mine','Continue lesson','primary'):moreButton())+(l.index===l.ids.length&&bad.length&&!current(l)?btn('review','Review mistakes · no keys'):'')+btn('shop','Open gifts')+btn('village','Continue building')
 return '<section class="panel"><h2>'+(previous?'First round report':'Lesson report')+'</h2><div id="summary">'+summary+'</div>'+btn('copy','Copy result')+toggle+actions+'</section>' 
}
document.onclick=async e=>{
 let el=e.target.closest('button')
 if(!el)return
 e.preventDefault()
 let [a,x]=el.dataset.a.split('-')
 if(a==='close'){modal.close();return}
 if(a==='teacher')return pop('<h2>Enter Teacher’s Mode?</h2>'+btn('enter','Yes, open settings')+closeBtn())
 if(a==='enter')return go('teacher')
 if(a==='all'){$('form').querySelectorAll('[name='+x+']').forEach(n=>n.checked=true);return updateCount()}
 if(a==='reset')return pop('<h2>Erase the village and all figures?</h2><p>Your lesson and keys will stay.</p>'+btn('erase','Erase village and collection','danger')+closeBtn())
 if(a==='erase'){Object.assign(s,{world:[],bag:[],opened:[],batch:s.batch+1});save();modal.close();return}
 if(a==='start'){s.settings=options();s.settings.count=Math.min(s.settings.count,eligible(s.settings).length);if(start(s)){save();go('mine')}return}
 if(a==='restart'&&s.lesson){
 return pop('<h2>Start again?</h2><p>This will erase your village, toys, keys and lesson results. Settings will return to defaults.<br>This cannot be undone.</p>'+btn('close','Cancel')+btn('restartYes','Erase and start again','danger'))
 }
 if(a==='restartYes'&&modal.open){
 s=fresh()
 start(s)
 filter='All';viewLeft=null
 try{persist(localStorage,s);unsafe=false;$('#warning').textContent=''}catch{warn()}
 tone(523,784);go('mine')
 return
 }
 if(a==='play'){if(!s.lesson)start(s);save();tone(523,784);return go('mine')}
 if(a==='how')return pop('<h2>How to play</h2><div class="guide">'+ice+' Tap the same block 3 times to mine.'+gem+' Drag the crystal or tap AT, ON or IN.'+keyArt+' Solve '+s.rate+(s.rate===1?' task':' tasks')+' to earn 1 key.'+box(1)+' Tap a gift. Find your toy in Village.</div>'+closeBtn())
 if(a==='rules')return pop('<h2>Rule Book</h2><p>AT · a time or fixed phrase<br>at 7:00 · at night · at noon · at midnight</p><p>ON · a day or date<br>on Monday morning · on Christmas Day</p><p>IN · a longer time or part of the day<br>in December · in winter · in 2026<br>in the morning · in the evening</p>'+closeBtn())
 if(a==='mute'){s.settings.sound=!s.settings.sound;save();el.textContent=s.settings.sound?'Sound on':'Muted';return}
 if(a==='home'||screens[a])return go(a)
 if(a==='ice')return dig(el)
 if(prep.includes(a))return respond(a)
 if(a==='crystal'){el.classList.toggle('glow');return}
 if(a==='original'&&s.homework){$('.panel').outerHTML=report(true);return}
 if(a==='more'&&!current(s.lesson)){
 if(start(s,true)){refill(s);save();go('mine')}
 return
 }
 if(a==='refill'&&refill(s)){save();go('shop');return}
 if(a==='box'){
 if(!s.keys)return pop('<h2>Earn a key to open a gift!</h2>'+earnButton()+closeBtn())
 const id=unlock(s,+x,s.batch)
 if(!id)return
 save();tone(392,523,659,1046)
 go('shop')
 const opened=$('[data-slot="'+x+'"]')
 opened.classList.add('newToy')
 $('.shelves [role=status]').textContent=item(id).name+' · '+item(id).rarity+' · Added to Village!'
 return
 }
 if(a==='filter'){filter=x;return go('book')}
 if(a==='place'||a==='find'){
 resetSelection();if(a==='place')tool=x;else {
 selectPlaced(s.world.findIndex(p=>p.id===x))
 viewLeft=innerWidth<=720?425+(hover.x-hover.y)*850/36-innerWidth/2:0
 }
 return go('village')
 }
 if(a==='review'){
 let l=s.lesson
 if(!l.review.length){l.review=stats(l).bad;l.reviewed=[];l.attempt=0}
 return go('mine')
 }
 if(a==='copy'){
 let str=$('#summary').innerText
 try{await navigator.clipboard.writeText(str);el.textContent='Copied!'}catch{let r=document.createRange();r.selectNodeContents($('#summary'));getSelection().removeAllRanges();getSelection().addRange(r);el.textContent='Press Ctrl/Cmd + C'}
 return
 }
 if(page==='village')villageClick(a,x)
}
document.onpointerdown=e=>{
 if(modal.open||!e.isPrimary||e.button!==0)return
 let el=e.target.closest('button'),a=el?.dataset.a
 if(a==='crystal'&&s.lesson.active){drag=el;drag.classList.add('drag');moveCrystal(e)}
 if(page==='village')boardDown(e,a)
}
function targetAt(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('.chests button')}
function moveCrystal(e){
 drag.style.setProperty('--pointer',e.clientX+'px');drag.style.left=e.clientX+'px';drag.style.top=e.clientY+'px'
 $('.chests .glow')?.classList.remove('glow');targetAt(e)?.classList.add('glow')
}
document.onpointermove=e=>{if(drag)moveCrystal(e);if(page==='village')boardMove(e)}
function release(e){
 if(!e.isPrimary)return
 if(drag){
 let a=targetAt(e)?.dataset.a
 drag.classList.remove('drag');drag.removeAttribute('style');drag=null
 $('.chests .glow')?.classList.remove('glow')
 if(a&&e.type==='pointerup')respond(a)
 }
 if(page==='village')boardUp(e)
}
document.onpointerup=document.onpointercancel=release
document.onkeydown=e=>{
 if(e.repeat&&e.target.dataset?.a==='ice'&&['Enter',' '].includes(e.key))e.preventDefault()
 if(modal.open||e.repeat||/INPUT|SELECT/.test(e.target.tagName))return
 if(page==='mine'&&/^[123]$/.test(e.key)&&!drag)respond(s.lesson.chests[e.key-1])
 if(page==='village')boardKey(e)
}
go('home')
