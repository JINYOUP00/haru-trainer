const Y=['#FFE48A','#F4C543'],O=['#FBC08A','#F39A4B'],G=['#D3DC9F','#B0BD72'],Bl=['#A9DBEA','#72BCD6'],P=['#F9C2A6','#F09C76'],N=['#6A7391','#3E4558'];
const bl=(x,y,s,c,r)=>[x,y,s,c[0],c[1],r];
const WC=['#7CC3DA','#F7CF5C','#F39A4B','#CDB9A0','#F4A47F','#3E4558'];const W=a=>a.map((x,i)=>i===5?[x,WC[i],1]:[x,WC[i]]);
let KO;const S=(titles,w)=>KO.map((s,i)=>Object.assign({},s,{title:titles[i]},s.w?{w}:{}));
exports.L={ko:{brand:'하루젤리',shots:KO=[
 {n:'1-wall',img:'wall',title:'흩어지는 시간?\n<em>젤리</em>로 정리해드립니다.',blobs:[bl(-22,150,58,Y,-14),bl(398,176,50,Bl,12)]},
 {n:'2-ask',img:'ask',title:'가끔 살짝 물어볼게요\n<em>한 번</em> 누르면 끝',blobs:[bl(400,150,54,G,10),bl(-18,186,44,P,-10)]},
 {n:'3-bars',img:'bars',title:'오늘을 무엇으로 채웠는지\n<em>한눈에</em>',blobs:[bl(-20,160,54,O,-12),bl(402,188,46,N,14)]},
 {n:'4-periods',kind:'duo',a:'monthbars',b:'year',title:'한 주, 한 달, 한 해도\n<em>차곡차곡</em>',blobs:[bl(398,150,52,P,12),bl(-16,180,46,Y,-8)]},
 {n:'5-cert',img:'certsheet',title:'오늘의 젤리를\n<em>사진 한 장</em>으로 인증',blobs:[bl(-22,156,56,Bl,-12),bl(400,184,48,O,10)]},
 {n:'6-reset',img:'reset',title:'시작하기 전,\n<em>마음 리셋</em> 1분',blobs:[bl(400,152,54,G,12),bl(-18,186,44,Bl,-10)]},
 {n:'7-plaza',img:'plaza',title:'친구는 지금 뭐 할까?\n<em>광장</em>에서 만나요',blobs:[bl(-20,154,54,P,-12),bl(402,186,46,Y,12)]},
 {n:'8-watch',kind:'watch',title:'애플워치에서\n<em>네</em>, 한 번이면 끝',blobs:[bl(400,150,54,Y,12),bl(-18,184,46,G,-10)],
  w:{c:'#B8C47E',q:'아직 독서 중이에요?',yes:'네',no:'아니요',tiles:[['운동','#7CC3DA'],['SNS','#F7CF5C'],['식사','#F39A4B'],['집안일','#CDB9A0'],['친구','#F4A47F'],['업무','#3E4558',1]]}},
]},
en:{brand:'Haru Jelly',fs:33,shots:S([
 'Scattered hours?\nSorted into <em>jelly</em>.','A gentle check-in.\n<em>One tap</em> and done','See what filled your day\n<em>at a glance</em>','Your week, month and year,\n<em>stacking up</em>','Share your day\nin <em>one photo</em>','Before you start,\na 1-minute <em>mind reset</em>','What are friends up to?\nMeet in the <em>Plaza</em>','On Apple Watch,\njust tap <em>Yes</em>'],
 {c:'#B8C47E',q:'Still reading?',yes:'Yes',no:'No',tiles:W(['Exercise','SNS','Meal','Chores','Friends','Work'])})},
ja:{brand:'ハルゼリー',fs:31,font:'"M PLUS Rounded 1c"',shots:S([
 '散らばる時間？\n<em>ゼリー</em>で整理します。','ときどき、そっと聞きます\n<em>ワンタップ</em>で完了','今日を何で満たしたか\n<em>ひと目で</em>','1週間も、1か月も、1年も\n<em>こつこつ</em>積もる','今日のゼリーを\n<em>写真1枚</em>でシェア','始める前に、\n1分の<em>心リセット</em>','友だちは今なにしてる？\n<em>広場</em>で会おう','Apple Watchなら\n<em>「はい」</em>ひとつで完了'],
 {c:'#B8C47E',q:'まだ読書中？',yes:'はい',no:'いいえ',tiles:W(['運動','SNS','食事','家事','友だち','仕事'])})},
zh:{brand:'哈鲁果冻',fs:34,font:'"ZCOOL KuaiLe"',shots:S([
 '零散的时间？\n用<em>果冻</em>帮你整理。','偶尔轻轻问一句\n<em>点一下</em>就好','今天被什么填满\n<em>一目了然</em>','一周、一月、一年\n<em>慢慢堆起来</em>','把今天的果冻\n放进<em>一张照片</em>','开始之前，\n1分钟<em>心情重置</em>','朋友现在在做什么？\n到<em>广场</em>看看','用 Apple Watch\n<em>点一下</em>就好'],
 {c:'#B8C47E',q:'还在阅读吗？',yes:'是',no:'不是',tiles:W(['运动','SNS','吃饭','家务','朋友','工作'])})},
es:{brand:'Haru Jelly',fs:31,shots:S([
 '¿Horas dispersas?\nTe las ordeno en <em>gelatina</em>.','Una pregunta suave.\n<em>Un toque</em> y listo','Mira de <em>un vistazo</em>\nen qué se fue tu día','Tu semana, tu mes y tu año,\n<em>poco a poco</em>','Comparte tu día\nen <em>una sola foto</em>','Antes de empezar,\n1 minuto de <em>calma</em>','¿Qué hacen tus amigos?\nNos vemos en la <em>Plaza</em>','En Apple Watch,\nbasta un <em>Sí</em>'],
 {c:'#B8C47E',q:'¿Sigues con Lectura?',yes:'Sí',no:'No',tiles:W(['Ejercicio','SNS','Comida','Tareas','Amigos','Trabajo'])})},
fr:{brand:'Haru Jelly',fs:31,shots:S([
 'Des heures éparpillées ?\nOn les range en <em>gelées</em>.','Une petite question.\n<em>Un geste</em> suffit','Votre journée\nen <em>un coup d’œil</em>','Semaine, mois, année :\n<em>jour après jour</em>','Partagez votre journée\nen <em>une photo</em>','Avant de commencer,\n1 minute de <em>pause</em>','Que font vos amis ?\nRendez-vous sur la <em>Place</em>','Sur Apple Watch,\nun simple <em>Oui</em>'],
 {c:'#B8C47E',q:'Toujours : Lecture ?',yes:'Oui',no:'Non',tiles:W(['Sport','SNS','Repas','Ménage','Amis','Travail'])})},
};
