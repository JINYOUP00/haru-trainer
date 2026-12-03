(function(){try{
var pad=function(n){return String(n).padStart(2,'0')};
var dk=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var rnd=(function(s){return function(){s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}})(7);
var days={},hist=[];var t=new Date();t.setHours(0,0,0,0);
var start=new Date(t);start.setDate(start.getDate()-330);
function put(o,a,b,c,s,f){for(var i=a;i<b;i++){o[i]={c:c,s:s};if(f&&i===a)o[i].f=f}}
for(var d=new Date(start);d<=t;d.setDate(d.getDate()+1)){
 var o={},wd=d.getDay(),we=(wd===0||wd===6);var r=rnd;
 if(!we){
  put(o,14,15,'health','운동',r()<.3?5:0);put(o,15,16,'life','식사');
  var ws=16+(r()<.5?1:0);put(o,16,ws,'fun','SNS');put(o,ws,24,'work','업무',r()<.4?4:0);
  put(o,24,26,'life','식사');put(o,26,36,'work','업무');
  if(r()<.5){put(o,36,38,'health','운동')}else{put(o,36,38,'rel','친구',4)}
  put(o,38,39,'life','식사');put(o,39,41,'life','집안일');
  var rd=41+Math.floor(r()*3);put(o,41,rd,'grow','독서',r()<.5?6:0);put(o,rd,46,'fun','SNS');
 } else {
  put(o,16,17,'life','식사');put(o,17,20,'life','집안일');put(o,20,24,'grow','독서',6);
  put(o,24,26,'life','식사');put(o,26,32,'rel','친구',6);put(o,32,36,'health','운동',5);
  put(o,36,38,'life','식사');put(o,38,44,'fun','SNS',2);put(o,44,46,'grow','독서');
 }
 days[dk(d)]=o;
 if(d<t)hist.push({date:dk(d),hours:15});
}
// today: keep only until 2 hours ago so the ask covers the recent gap
var now=new Date(),ns=now.getHours()*2+(now.getMinutes()>=30?1:0);var to=days[dk(t)];
for(var k=36;k<ns-1;k++)to[k]={c:'work',s:'업무'};Object.keys(to).forEach(function(k){if(+k>=ns-1)delete to[k]});
var S={v:1,since:dk(start),days:days,bed:46,wake:14,hourly:true,custom:[],asked:{},setup:true,moodV:2,history:hist.slice(-400)};
localStorage.setItem('ta-jelly-v1',JSON.stringify(S));
localStorage.setItem('haru-demo-seeded','4');
}catch(e){}})();
// the iOS simulator runtime lacks the Chinese (PingFang) and some Japanese fallback glyphs that real iPhones have, so for zh/ja recordings
// load Noto Sans SC as the fallback a real iPhone would get from PingFang. Recording-only, not part of the app.
(function(){var lg=String(window.HARU_LANG||navigator.language||'').toLowerCase();var F=/^zh/.test(lg)?'Noto Sans SC':(/^ja/.test(lg)?'Noto Sans JP':null);if(!F)return;
var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+F.replace(/ /g,'+')+':wght@400;500;700&display=block';document.documentElement.appendChild(l);
var s=document.createElement('style');s.textContent=':root{--sans:"Noto Sans KR","'+F+'",-apple-system,system-ui,sans-serif!important;--disp:"Jua","Noto Sans KR","'+F+'",system-ui,sans-serif!important}#notif .nb.nbig b,#app .selsheet .nh b{font-family:var(--disp)!important}body,button,input,select{font-family:var(--sans)}';document.documentElement.appendChild(s)})();
// recording-only preview of the i18n.js fix on the PR branch: month header Sunday showed the "Work" word
(function(){var SUN={en:'Sun',ja:'日',zh:'周日',es:'dom',fr:'dim'};function fix(){var l=window.HARU_LANG;if(!SUN[l])return;var h=document.querySelectorAll('.mh');for(var i=0;i<h.length;i++){if(i%7===6&&h[i].textContent!==SUN[l])h[i].textContent=SUN[l]}}
document.addEventListener('DOMContentLoaded',function(){new MutationObserver(fix).observe(document.body,{childList:true,subtree:true,characterData:true});fix()})})();
