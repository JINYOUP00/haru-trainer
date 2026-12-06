const {chromium}=require('playwright');const fs=require('fs');
exports.open=async function(opts={}){
  const b=await chromium.launch({args:['--mute-audio']});
  const ctx=await b.newContext({viewport:{width:440,height:opts.h||902},deviceScaleFactor:opts.dsf||1,isMobile:true,hasTouch:true,locale:'ko-KR',timezoneId:'Asia/Seoul',serviceWorkers:'block'});
  await ctx.clock.setFixedTime(new Date(opts.time||'2026-12-26T21:40:00+09:00'));
  const friends=[{id:'mint',st:{s:'독서',c:'grow'}},{id:(opts.lang&&opts.lang!=='ko')?'bori':'보리',st:{s:'운동',c:'health'}},{id:'jelly_j',st:{s:'업무',c:'work'}},{id:'sol',st:{s:'친구',c:'rel'}},{id:'haneul',st:null}];
  // never touch the real backend from screenshots
  await ctx.route(/netlify\.app/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,friends,cheers:[]})}));
  const seed=fs.readFileSync(__dirname+'/seed2.js','utf8');
  await ctx.addInitScript((opts.pre||'')+';if(!localStorage.getItem("haru-demo-seeded")){'+seed+'}');
  const p=await ctx.newPage();
  p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(/seedERR/.test(m.text()))console.log(m.text())});
  await p.goto('http://localhost:8765/index.html'+(opts.lang&&opts.lang!=='ko'?'?lang='+opts.lang:''));
  await p.waitForTimeout(1500);await p.evaluate(()=>document.fonts.ready);
  return {b,ctx,p};
}
