const prep=['at','on','in'],rarities=['Common','Rare','Legendary']
const categories=['Clock time','Fixed expressions','Weekdays','Dates & special days','Specific day + part','Months','Years','Seasons','Parts of the day']
const ru=['точное время','устойчивое выражение','день недели','конкретная дата или праздник','часть конкретного дня','месяц','год','время года','часть суток']
const levels=['Easy','Normal','Challenge']
function fresh(){return {version:2,history:[],keys:0,forge:0,rate:1,batch:1,opened:[],bag:[],world:[],night:false,settings:{levels,cats:categories,count:12,rate:1,repeat:false,feedback:'English',shuffle:false,sound:true,volume:35,help:true}}}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const eligible=o=>questions.filter(q=>o.levels.includes(q.level)&&o.cats.includes(categories[q.category]))
// Keep least recently solved questions first, even across filter changes.
function remember(s,id){
 s.history=s.history.filter(x=>x!==id)
 s.history.push(id)
}
function start(s,extra=false){
 const o=s.settings,pool=eligible(o),ids=[]
 if(!pool.length||!o.count)return false
 if(s.lesson?.active&&s.lesson.index<s.lesson.ids.length)remember(s,current(s.lesson).id)
 const rank=q=>s.history.indexOf(q.id)
 const counts={at:0,on:0,in:0}
 const expression=q=>q.prompt.split('___')[1].trim().replace(/\.$/,'').split(/ (?:on|in) /)[0]
 const recent=new Set(s.history.slice(-8).map(id=>expression(byId(id))))
 const used=new Set()
 const remaining=shuffle([...pool]).sort((a,b)=>rank(a)-rank(b))
 while(ids.length<Math.min(pool.length,o.count)){
 // Exhaust unseen prompts before reusing older ones.
 const unseen=remaining.filter(q=>rank(q)<0)
 let q=remaining[0]
 if(unseen.length){
 const min=Math.min(...unseen.map(x=>counts[x.answer]))
 const choices=unseen.filter(x=>counts[x.answer]===min)
 const different=choices.filter(x=>!used.has(expression(x)))
 q=different.find(x=>!recent.has(expression(x)))||different[0]||choices[0]
 }
 used.add(expression(q))
 counts[q.answer]++
 ids.push(q.id)
 remaining.splice(remaining.indexOf(q),1)
 }
 const prev=s.lesson?.ids.join()
 const freshCount=ids.filter(id=>!s.history.includes(id)).length
 ids.splice(0,freshCount,...shuffle(ids.slice(0,freshCount)))
 if(ids.length-freshCount>1){
 const older=ids.splice(freshCount)
 shuffle(older)
 if(older[0]===s.history.at(-1))older.push(older.shift())
 ids.push(...older)
 }
 if(ids.length>1&&ids.join()===prev&&freshCount===ids.length)ids.reverse()
 if(extra)s.homework??=s.lesson
 else delete s.homework
 if(!s.forge)s.rate=o.rate
 s.lesson={ids,index:0,chests:o.shuffle?shuffle([...prep]):prep,errors:[],review:[],attempt:0,active:false,earned:0,boxes:0,figures:[]}
 return true
}
const byId=id=>questions.find(q=>q.id===id)
const current=l=>byId(l.ids[l.index]||l.review[0])
function answer(s,a){
 const l=s.lesson,q=current(l)
 if(!l.active||!q)return
 if(q.answer!==a){
 l.errors.push({id:q.id,category:q.category,a,review:l.index===l.ids.length})
 l.attempt++
 return false
 }
 l.active=false
 if(l.index<l.ids.length){
 if(l.attempt&&s.settings.repeat)l.review.push(q.id)
 remember(s,q.id)
 l.index++
 if(++s.forge===s.rate){s.keys++;l.earned++;s.forge=0;s.rate=s.settings.rate}
 }else{
 l.review.shift()
 ;(l.reviewed??=[]).push(q.id)
 if(l.attempt&&l.reviewed.filter(i=>i===q.id).length<2)l.review.push(q.id)
 }
 l.attempt=0
 return true
}
function stats(l){
 const ids=l.ids.slice(0,l.index),bad=[...new Set(l.errors.map(e=>e.id))].filter(i=>ids.includes(i))
 return {bad,right:ids.length-bad.length,counts:prep.map(a=>{
 const g=ids.filter(i=>byId(i).answer===a)
 return g.filter(i=>!bad.includes(i)).length+'/'+g.length
 })}
}
// Opened slots and the tail of the bag share the same acquisition order.
function shelfItem(s,n){
 const index=s.opened.indexOf(n)
 if(index>=0)return s.bag[s.bag.length-s.opened.length+index]
}
function refill(s){
 if(s.opened.length!==12)return false
 s.opened=[];s.batch++
 return true
}
function unlock(s,n,batch){
 if(!s.keys||!Number.isInteger(n)||n<0||n>=12||s.batch!==batch||s.opened.includes(n))return
 const owned=new Set(s.bag),pick=a=>a[Math.floor(Math.random()*a.length)]
 let pool=items.filter(i=>!owned.has(i.id))
 if(!pool.length)pool=items
 let groups=rarities.map(r=>pool.filter(i=>i.rarity===r))
 let g=pick(groups.flatMap((v,i)=>v.length?Array([6,3,1][i]).fill(v):[]))
 if(!owned.size)g=items.filter(i=>['cabin','tree','snowman'].includes(i.id))
 if(owned.size===7&&groups[2].length===4)g=groups[2]
 const id=pick(g).id
 s.keys--;s.bag.push(id);s.opened.push(n)
 if(s.lesson){s.lesson.boxes++;s.lesson.figures.push(id)}
 return id
}
const item=id=>items.find(i=>i.id===id)
function size(p){let {w,h}=item(p.id);return p.r%2?[h,w]:[w,h]}
function available(s,id){
 let count=s.bag.filter(v=>v===id).length
 return count&&['path','fence'].includes(id)?Infinity:count-s.world.filter(p=>p.id===id).length
}
function fits(s,p,index=-1){
 let [w,h]=size(p)
 return p.x>=0&&p.y>=0&&p.x+w<=16&&p.y+h<=16&&
 s.world.every((b,i)=>{let [u,v]=size(b);return i===index||p.x>=b.x+u||p.y>=b.y+v||b.x>=p.x+w||b.y>=p.y+h})
}
