// Usage: node tools/film.cjs html out.mp4 [width] [fps] [audio]
// Steps the page clock and pipes canvas JPEG frames into ffmpeg (preview and final renders).
const {chromium}=require('playwright'),path=require('path'),{spawn}=require('child_process')
;(async()=>{const [dir,out,w='540',fps='30',audio]=process.argv.slice(2);const W=+w,H=Math.round(W*16/9)
const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}})
await p.goto('file://'+path.resolve(dir,'index.html'));await p.waitForFunction('window.READY',{timeout:60000})
const dur=await p.evaluate('DUR'),n=Math.ceil(dur*fps)
const args=['-v','error','-y','-f','image2pipe','-framerate',fps,'-i','-']
if(audio)args.push('-i',audio,'-c:a','aac','-b:a','192k','-shortest')
args.push('-c:v','libx264','-pix_fmt','yuv420p','-crf',W>700?'18':'23','-preset',W>700?'slow':'veryfast','-movflags','+faststart',out)
const ff=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']})
for(let i=0;i<n;i++){const d=await p.evaluate(t=>{render(t);return document.querySelector('canvas').toDataURL('image/jpeg',.92)},i/fps)
 if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r))
 if(i%300==0)console.log(i,'/',n)}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()})()
