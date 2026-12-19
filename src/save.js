const slot='winter-blockcraft-1'
function restore(storage){
 const raw=storage.getItem(slot)
 if(raw===null)return fresh()
 const s=JSON.parse(raw)
 if(![1,2].includes(s.version)||!s.settings?.cats?.length||!s.settings.levels?.length||!s.bag.every(item)||!s.world.every(p=>item(p.id))||!Array.isArray(s.opened)||s.lesson&&!s.lesson.ids.every(byId))throw Error('Invalid save')
 if(s.version===1){
 s.history=s.lesson?.ids.slice(0,s.lesson.index)??[]
 s.settings.repeat=false
 s.settings.rate=s.rate=1
 // Each unused crystal represents one previously solved task.
 s.keys+=s.forge
 s.forge=0
 if(s.lesson){
 const l=s.lesson
 l.review=[]
 if(l.index===l.ids.length){l.active=false;l.attempt=0;delete l.hits}
 }
 s.version=2
 }
 if(!Array.isArray(s.history))throw Error('Invalid history')
 // Older versions saved the prize in the bag before displaying the dialog.
 if(s.reward&&s.opened.length===0&&s.bag.length>=12)s.opened=Array.from({length:12},(_,i)=>i)
 delete s.reward
 return s
}
function persist(storage,state){storage.setItem(slot,JSON.stringify(state))}
