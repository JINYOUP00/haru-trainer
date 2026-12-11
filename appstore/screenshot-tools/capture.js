const {open}=require('./base.js');const fs=require('fs');
const lang=process.argv[2]||'ko';const R=n=>`raw/${lang}-${n}.png`;
const go=async(p,i,extra)=>{await p.evaluate(([i,extra])=>{const SC=['day','day','week','month','year'];J7.spage=i;J7.page=i;J7.scope=SC[i];J7.pgr=extra||{};J7.anim2=i===1;render();J7.anim2=false;document.getElementById('j7pager').scrollLeft=i*document.getElementById('j7pager').clientWidth},[i,extra]);await p.waitForTimeout(2000)};
(async()=>{
 let b,ctx,p;
 if(process.argv[3]!=='plaza'){
 ({b,ctx,p}=await open({lang,dsf:3}));await p.waitForTimeout(5000);
 await p.screenshot({path:R('wall')});
 await go(p,1);await p.screenshot({path:R('bars')});
 await go(p,2);await p.screenshot({path:R('week')});
 await go(p,3);await p.screenshot({path:R('month')});
 await go(p,4);await p.screenshot({path:R('year')});
 await go(p,3,{month:1});await p.screenshot({path:R('monthbars')});
 await go(p,1);
 // 인증하기: stand-in photo + today's bars
 const data='data:image/jpeg;base64,'+fs.readFileSync('scene.jpg').toString('base64');
 await p.evaluate(async d=>{const bl=await (await fetch(d)).blob();await certMake(bl)},data);await p.waitForTimeout(1500);
 await p.screenshot({path:R('certsheet')});
 const out=await p.evaluate(async()=>{const bl=CERT.blob||await (await fetch(CERT.url)).blob();return await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(bl)})});
 fs.writeFileSync(`raw/${lang}-cert.jpg`,Buffer.from(out.split(',')[1],'base64'));
 await p.evaluate(()=>{J7.sheet=null;renderSheet()});await go(p,0);
 await p.click('[data-noise]');await p.waitForTimeout(7000);await p.screenshot({path:R('reset')});
 await b.close();
 ({b,ctx,p}=await open({lang,dsf:3,pre:'window.__GAP=1'}));await p.waitForTimeout(7000);await p.screenshot({path:R('ask')});await b.close();
 }
 ({b,ctx,p}=await open({lang,dsf:3,pre:'window.__FR=1'}));await p.waitForTimeout(5000);await p.evaluate(()=>frOpenX(true));await p.waitForTimeout(1800);await p.screenshot({path:R('plaza')});await b.close();
})();
