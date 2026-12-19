const fs=require('node:fs')
for(const p of ['index.html','style.css','src','assets'])fs.cpSync(p,'dist/'+p,{recursive:true})

// A self-contained copy for students who receive a single file.
const read=path=>fs.readFileSync(path,'utf8')
const base64=path=>fs.readFileSync(path).toString('base64')
const css=read('style.css').replace(/url\((assets\/\w+\.png)\)/g,(_,path)=>'url(data:image/png;base64,'+base64(path)+')')
const packed={}
for(const file of fs.readdirSync('assets')){
 if(file.endsWith('.png')&&!read('style.css').includes('assets/'+file))packed[file.slice(0,-4)]=base64('assets/'+file)
}
const loader=`<script>
window.packedArt={}
for(const [name,encoded] of Object.entries(${JSON.stringify(packed)})){
 const raw=atob(encoded), bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 window.packedArt[name]=URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
}
</script>`
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>'+loader)
 .replace(/<script src="(src\/\w+\.js)"><\/script>/g,(_,path)=>'<script>'+read(path)+'</script>')
fs.writeFileSync('Winter-Blockcraft.html',html)
