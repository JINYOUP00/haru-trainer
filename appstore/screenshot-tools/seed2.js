// demo data for store screenshots (screenshot-only, not part of the app)
(function(){try{
var pad=function(n){return String(n).padStart(2,'0')};
var dk=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var rnd=(function(s){return function(){s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}})(11);
var days={},hist=[];var t=new Date();t.setHours(0,0,0,0);
var start=new Date(t);start.setDate(start.getDate()-359);
function put(o,a,b,c,s,f){for(var i=a;i<b;i++){o[i]={c:c,s:s};if(f&&i===a)o[i].f=f}}
function pick(a){return a[Math.floor(rnd()*a.length)]}
for(var d=new Date(start);d<=t;d.setDate(d.getDate()+1)){
 var o={},wd=d.getDay(),we=(wd===0||wd===6),r=rnd;
 if(!we){
  var a=14;if(r()<.6){put(o,14,16,'health','운동',r()<.4?4:0);a=16}
  put(o,a,a+1,'life','식사');a++;
  if(r()<.5){put(o,a,a+1,'fun','SNS');a++}
  put(o,a,24,'work','업무',r()<.3?5:0);
  put(o,24,26,'life','식사');
  var m=30+Math.floor(r()*3);put(o,26,m,'work','업무');
  put(o,m,m+2,'grow','독서',r()<.4?4:0);put(o,m+2,36,'work','업무');
  var e=pick(['health','rel','fun','grow']);
  if(e==='health')put(o,36,39,'health','운동',5);else if(e==='rel')put(o,36,40,'rel','친구',6);else if(e==='fun')put(o,36,38,'fun','SNS');else put(o,36,39,'grow','독서',4);
  var x=36;while(o[x])x++;put(o,x,x+2,'life','식사');x+=2;
  if(r()<.5){put(o,x,x+2,'life','집안일');x+=2}
  var g=Math.min(46,x+1+Math.floor(r()*3));put(o,x,g,'grow','독서',r()<.4?5:0);put(o,g,46,'fun','SNS');
 } else {
  put(o,16,18,'health','운동',4);put(o,18,19,'life','식사');put(o,19,22,'life','집안일');put(o,22,25,'grow','독서',5);
  put(o,25,27,'life','식사');put(o,27,33,'rel','친구',6);put(o,33,35,'fun','SNS');put(o,35,37,'health','운동');
  put(o,37,39,'life','식사');put(o,39,42,'fun','SNS',5);put(o,42,46,'grow','독서',4);
 }
 days[dk(d)]=o;
 if(d<t)hist.push({date:dk(d),hours:15});
}
// today (colourful): 7:00 운동 → … → 21:30 독서
var o={};
put(o,14,16,'health','운동',4);put(o,16,17,'life','식사');put(o,17,21,'grow','독서',5);put(o,21,23,'life','집안일');
put(o,23,25,'life','식사');put(o,25,31,'rel','친구',6);put(o,31,33,'fun','SNS');put(o,33,37,'work','업무',4);
put(o,37,39,'life','식사');put(o,39,41,'health','운동',5);put(o,41,48,'grow','독서');
var now=new Date(),ns=now.getHours()*2+(now.getMinutes()>=30?1:0);var lim=window.__GAP?ns-1:ns+1;
Object.keys(o).forEach(function(k){if(+k>=lim)delete o[k]});days[dk(t)]=o;
var S={v:1,since:dk(start),days:days,bed:46,wake:14,hourly:true,custom:[],asked:{},setup:true,moodV:2,history:hist.slice(-400),gifts:{},frDemo:false,
 train:{date:dk(t),start:14,startMs:now.getTime()-3600e3*14,until:46}};
for(var n=7;n<500;n+=7)S.gifts[n]=1;
if(window.__FR)S.fr={id:'haru',key:'demo',list:['mint','보리','jelly_j','sol']};
localStorage.setItem('ta-jelly-v1',JSON.stringify(S));
localStorage.setItem('haru-demo-seeded','5');
}catch(e){console.log('seedERR '+e)}})();
