// Usage: node tools/stills.cjs html out_dir t1 t2 ... (renders 540x960 stills of the page)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs')
;(async()=>{const [dir,out,...ts]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true})
const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960}})
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())})
await p.goto('file://'+path.resolve(dir,'index.html'));await p.waitForFunction('window.READY',{timeout:30000}).catch(()=>errs.push('not ready'))
for(const t of ts){await p.evaluate(t=>render(+t),t);await p.screenshot({path:`${out}/t${(+t).toFixed(1).padStart(6,'0')}.jpg`,type:'jpeg',quality:80})}
if(errs.length)console.log('ERRORS',errs.slice(0,5).join('\n'));await b.close()})()
