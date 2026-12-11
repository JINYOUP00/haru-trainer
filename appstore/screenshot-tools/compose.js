const {chromium}=require('playwright');const {L}=require('./texts.js');const fs=require('fs');
const lang=process.argv[2]||'ko';const T=L[lang];
const http=require('http'),path=require('path');
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end()}else{r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.jpg')?'image/jpeg':'image/png'});r.end(d)}})}).listen(8766);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:440,height:956},deviceScaleFactor:3});
fs.mkdirSync(`out/${lang}`,{recursive:true});
for(const s of T.shots){const c=Object.assign({brand:T.brand,fs:T.fs,font:T.font},s);for(const k of ['img','a','b'])if(c[k])c[k]=`raw/${lang}-${c[k]}.${c[k]==='cert'?'jpg':'png'}`;
 await p.goto('http://localhost:8766/compose.html?c='+encodeURIComponent(JSON.stringify(c)));await p.evaluate(()=>window.ready);await p.waitForTimeout(400);
 await p.screenshot({path:`out/${lang}/${lang}-${s.n}.png`});}
await b.close();srv.close()})();
