const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data','game','models','save'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
assert.equal(new Set(questions.map(q=>q.id)).size,54)
for(let q of questions){assert.equal(q.prompt.split('___').length,2);assert.equal(q.answer,prep[[0,0,1,1,1,2,2,2,2][q.category]])}
for(let l of levels)for(let a of prep)assert.equal(questions.filter(q=>q.level===l&&q.answer===a).length,6)
for(let [id,a] of Object.entries({E04:'at',E17:'in',C09:'on',E12:'on',E02:'in'}))assert.equal(byId(id).answer,a)
let s=fresh();start(s);let ids=s.lesson.ids;start(s);assert.notDeepEqual(ids,s.lesson.ids)
for(let count of [12,7]){
 s=fresh();s.settings.rate=3;s.settings.repeat=true;s.settings.count=count;start(s)
 let l=s.lesson
 assert.equal(new Set(l.ids).size,count)
 while(current(l)){
 let q=current(l);l.active=true
 if(l.index===0){assert.equal(answer(s,prep.find(a=>a!==q.answer)),false);assert.equal(s.forge,0)}
 assert(answer(s,q.answer));assert.equal(answer(s,q.answer),undefined)
 }
 assert.equal(s.keys,Math.floor(count/3));assert.equal(s.forge,count%3);assert.equal(stats(l).right,count-1);assert.equal(l.reviewed.length,1)
}
s.settings.rate=1;start(s);assert.equal(s.rate,3)
s.settings.cats=[];assert(!start(s));s.settings.cats=[categories[6]];start(s);assert.equal(s.lesson.ids.length,2)
const mem={setItem(k,v){this[k]=v},getItem(k){return this[k]}}
s=fresh()
const sequence=[]
for(let n=0;n<6;n++){
 start(s)
 const l=s.lesson
 assert.equal(new Set(l.ids).size,12)
 while(current(l)){
 const q=current(l)
 sequence.push(q.id)
 l.active=true
 answer(s,prep.find(a=>a!==q.answer))
 assert(answer(s,q.answer))
 assert.equal(l.earned,l.index)
 }
 assert.equal(l.review.length,0)
 assert.equal(l.earned,12)
 persist(mem,s);s=restore(mem)
}
assert.equal(new Set(sequence.slice(0,54)).size,54)
assert.equal(s.keys,72)
s.lesson.review=[sequence.at(-1)]
s.lesson.active=true
answer(s,current(s.lesson).answer)
assert.equal(s.keys,72)
s.version=1;s.settings.rate=s.rate=3;s.forge=2;s.settings.repeat=true
persist(mem,s);s=restore(mem);persist(mem,s);s=restore(mem)
assert.equal(s.keys,74);assert.equal(s.rate,1);assert.equal(s.settings.repeat,false)
assert.equal(s.history.length,12)
for(let t=0;t<100;t++){
 s=fresh();assert(!unlock(s,0,1));start(s);s.keys=25
 for(let n=0;n<24;n++){
 let b=s.batch,k=n%12,id=unlock(s,k,b);assert(id)
 if(n===0){assert(['tree','cabin','snowman'].includes(id));persist(mem,s);assert.deepEqual(restore(mem),s)}
 assert(!unlock(s,k,b));assert.equal(shelfItem(s,k),id)
 if(k===11){
 persist(mem,s);s=restore(mem)
 for(let j=0;j<12;j++)assert.equal(shelfItem(s,j),s.bag[n-11+j])
 assert(refill(s));assert(!unlock(s,k,b))
 }else assert(!refill(s))
 if(n===7)assert(s.bag.some(i=>item(i).rarity==='Legendary'))
 }
 assert.equal(new Set(s.bag).size,24);assert.equal(s.keys,1);assert(unlock(s,5,3))
}
for(let i of items)assert(model(i.id).length>0)
s.world=[{id:'castle',x:0,y:0,r:0}]
let p={id:'train',x:2,y:2,r:0}
assert(!fits(s,p));p.x=15;assert(!fits(s,p));p.r=1;assert(fits(s,p));start(s);assert.equal(s.world.length,1)
persist(mem,s);assert.deepEqual(restore(mem),s);mem[slot]='{';assert.throws(()=>restore(mem))
console.log('OK: 54 prompts, lessons, review, forge, 100 collections, geometry, saves')
`)
