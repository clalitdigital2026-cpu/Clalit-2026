// Usage: node capture.js stills t1 t2 ...   |   node capture.js video out.mp4 [fps]
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
(async()=>{
  const [mode,...args]=process.argv.slice(2);
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  p.on('pageerror',e=>console.error('PAGEERR',e.message));
  await p.goto('file://'+path.resolve(__dirname,'index.html')+'?capture');
  await p.evaluate(()=>window.ready);
  if(mode==='stills'){
    for(const t of args){await p.evaluate(t=>seek(+t),t);await p.screenshot({path:`stills/${t}.jpg`,quality:70,type:'jpeg'});}
  } else {
    const out=args[0], fps=+(args[1]||30); const dur=await p.evaluate(()=>DUR); const N=Math.round(dur*fps);
    const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p','-profile:v','high','-level','4.2','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']});
    for(let i=0;i<N;i++){await p.evaluate(t=>seek(t),i/fps);const buf=await p.screenshot({type:'jpeg',quality:95});
      if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); if(i%150===0)console.log('frame',i,'/',N);}
    ff.stdin.end();await new Promise(r=>ff.on('close',r));
  }
  await b.close();
})();
