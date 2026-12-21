// 하루젤리 i18n: shows the app in the device language (ko, en, ja, zh, es, fr).
// Korean is the source text; for other languages this script swaps the Korean text on screen
// (text, placeholder, aria-label, title) as it appears, so the app code itself stays in Korean.
// Override for testing: ?lang=en (remembered), ?lang=auto to go back to the device language.
(function () {
  var LANGS = ['en', 'ja', 'zh', 'es', 'fr'];
  function pick() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'auto') localStorage.removeItem('haru-lang');
      else if (q) localStorage.setItem('haru-lang', q);
      var saved = localStorage.getItem('haru-lang');
      if (saved) return saved;
    } catch (e) {}
    var list = (window.HARU_LANG ? [window.HARU_LANG] : []).concat(navigator.languages || [navigator.language || 'ko']);
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i] || '').toLowerCase().slice(0, 2);
      if (l === 'ko' || LANGS.indexOf(l) >= 0) return l;
    }
    return 'en';
  }
  var lang = pick();
  if (lang !== 'ko' && LANGS.indexOf(lang) < 0) lang = 'en';
  window.HARU_LANG = lang;
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
  if (lang === 'ko') { window.haruT = function (s) { return s; }; return; }
  var L = LANGS.indexOf(lang);

  //            ko                         en                         ja                       zh                    es                          fr
  var D = {
    '하루젤리': ['Haru Jelly', 'ハルゼリー', '哈鲁果冻', 'Haru Jelly', 'Haru Jelly'],
    '설정': ['Settings', '設定', '设置', 'Ajustes', 'Réglages'],
    // categories (the color picker) and activities
    '성장': ['Growth', '成長', '成长', 'Crecer', 'Grandir'],
    '건강': ['Health', '健康', '健康', 'Salud', 'Santé'],
    '관계': ['People', '人とのつながり', '人际', 'Personas', 'Proches'],
    '여가': ['Leisure', '余暇', '休闲', 'Ocio', 'Loisirs'],
    '생활': ['Daily life', '暮らし', '生活', 'Vida diaria', 'Quotidien'],
    '식사': ['Meal', '食事', '吃饭', 'Comida', 'Repas'],
    '운동': ['Exercise', '運動', '运动', 'Ejercicio', 'Sport'],
    '독서': ['Reading', '読書', '阅读', 'Lectura', 'Lecture'],
    '집안일': ['Chores', '家事', '家务', 'Tareas', 'Ménage'],
    '친구': ['Friends', '友だち', '朋友', 'Amigos', 'Amis'],
    '원래대로': ['Restore defaults', '元に戻す', '恢复默认', 'Restaurar', 'Rétablir'],
    '버튼을 처음 상태로 돌릴까요?': ['Restore the original buttons?', 'ボタンを最初の状態に戻しますか？', '把按钮恢复到最初的样子吗？', '¿Restaurar los botones originales?', 'Rétablir les boutons d’origine ?'],
    '돌리기': ['Restore', '戻す', '恢复', 'Restaurar', 'Rétablir'],
    '추가': ['Add', '追加', '添加', 'Añadir', 'Ajouter'],
    '활동 이름': ['Activity name', 'アクティビティ名', '活动名称', 'Nombre', 'Nom de l’activité'],
    '이미 있는 이름이에요': ['That name is taken', 'その名前はもうあります', '这个名字已经有了', 'Ese nombre ya existe', 'Ce nom existe déjà'],
    '어디에 넣을까요?': ['Which group?', 'どこに入れますか？', '放到哪一类？', '¿En qué grupo?', 'Dans quel groupe ?'],
    '쉬는 중': ['Resting', '休憩中', '休息中', 'Descansando', 'En pause'],
    '아이디를 만들면 친구를 볼 수 있어요': ['Make an ID to see your friends', 'IDを作ると友だちが見られます', '创建ID后就能看到朋友', 'Crea un ID para ver a tus amigos', 'Créez un identifiant pour voir vos amis'],
    '아이디 만들기': ['Make an ID', 'IDを作る', '创建ID', 'Crear ID', 'Créer un identifiant'],
    '아직 친구가 없어요': ['No friends yet', 'まだ友だちがいません', '还没有朋友', 'Aún no tienes amigos', "Pas encore d'amis"],
    '친구 추가하기': ['Add a friend', '友だちを追加', '添加朋友', 'Añadir amigo', 'Ajouter un ami'],
    '업무': ['Work', '仕事', '工作', 'Trabajo', 'Travail'],
    '사교': ['Socializing', '交流', '社交', 'Socializar', 'Entre amis'],
    'SNS': ['Social media', 'SNS', '社交媒体', 'Redes', 'Réseaux'],
    '수면': ['Sleep', '睡眠', '睡眠', 'Dormir', 'Sommeil'],
    '잠': ['Sleep', '睡眠', '睡眠', 'Dormir', 'Sommeil'],
    '공부': ['Study', '勉強', '学习', 'Estudio', 'Études'],
    // moods
    '지침': ['Tired', 'つかれた', '累了', 'Cansado', 'Fatigué'],
    '슬픔': ['Sad', 'かなしい', '难过', 'Triste', 'Triste'],
    '화남': ['Angry', 'むかっ', '生气', 'Enfadado', 'Fâché'],
    '그냥 좋아': ['Good', 'いい感じ', '还不错', 'Bien', 'Bien'],
    '뿌듯': ['Proud', 'やりきった', '有成就感', 'Orgulloso', 'Fier'],
    '최고': ['The best', 'さいこう', '超棒', 'Genial', 'Génial'],
    '그저 그래': ['Meh', 'まあまあ', '一般般', 'Normal', 'Bof'],
    // weekdays (일 alone = Sunday; the category 일 is handled below)
    '월': ['Mon', '月', '周一', 'lun', 'lun'], '화': ['Tue', '火', '周二', 'mar', 'mar'], '수': ['Wed', '水', '周三', 'mié', 'mer'],
    '목': ['Thu', '木', '周四', 'jue', 'jeu'], '금': ['Fri', '金', '周五', 'vie', 'ven'], '토': ['Sat', '土', '周六', 'sáb', 'sam'],
    '일': ['Work', '仕事', '工作', 'Trabajo', 'Travail'], // the category; weekday 일 (Sunday) is handled in T()
    // jelly wall and pages
    '지금': ['Now', '今', '现在', 'Ahora', 'Maintenant'],
    '오늘': ['Today', '今日', '今天', 'Hoy', "Aujourd'hui"],
    '하루': ['Day', '日', '日', 'Día', 'Jour'],
    '주': ['Week', '週', '周', 'Semana', 'Semaine'],
    '달': ['Month', '月', '月', 'Mes', 'Mois'],
    '년': ['Year', '年', '年', 'Año', 'Année'],
    '이전': ['Previous', '前へ', '上一页', 'Anterior', 'Précédent'],
    '다음': ['Next', '次へ', '下一页', 'Siguiente', 'Suivant'],
    '이번 주': ['This week', '今週', '本周', 'Esta semana', 'Cette semaine'],
    '지난 주': ['Last week', '先週', '上周', 'La semana pasada', 'La semaine dernière'],
    // 처음 쓰는 사람 안내: 말풍선 and the first minute
    '젤리를 누르면 고칠 수 있어요': ['Tap a jelly to change it', 'ゼリーをタップすると直せます', '点一下果冻就能修改', 'Toca una gelatina para cambiarla', 'Touchez une gelée pour la modifier'],
    '친구 젤리가 지금 뭐 하는지 보여요': ['See what your friends’ jellies are up to', '友だちのゼリーが今なにをしているか見られます', '看看朋友的果冻现在在做什么', 'Mira qué hacen las gelatinas de tus amigos', 'Voyez ce que font les gelées de vos amis'],
    '1분 숨 고르기. 시작 전에 눌러 보세요': ['A one-minute breather. Tap before you start', '1分ひと呼吸。始める前に押してみて', '一分钟深呼吸。开始前点一下', 'Un minuto para respirar. Tócalo antes de empezar', 'Une minute pour souffler. Touchez avant de commencer'],
    '몇 분마다 물어볼지 바꿔요': ['Change how often it asks', 'たずねる間隔を変えます', '更改多久问一次', 'Cambia cada cuánto pregunta', 'Changez la fréquence des questions'],
    '오늘 기록을 마무리해요': ['Wrap up today’s log', '今日の記録を終わります', '结束今天的记录', 'Termina el registro de hoy', 'Terminez la journée'],
    '오늘 젤리를 사진에 담아요': ['Put today’s jellies in a photo', '今日のゼリーを写真に残します', '把今天的果冻放进照片', 'Pon las gelatinas de hoy en una foto', 'Mettez vos gelées du jour en photo'],
    '지금 하는 걸 하나 눌러 보세요': ['Tap what you’re doing now', '今していることを1つ押してみて', '点一下你现在在做的事', 'Toca lo que estás haciendo', 'Touchez ce que vous faites'],
    '첫 젤리! 이렇게 하루가 쌓여요': ['First jelly! This is how your day stacks up', 'はじめてのゼリー！こうして1日が積もります', '第一块果冻！一天就这样堆起来', '¡Primera gelatina! Así se apila tu día', 'Première gelée ! Votre journée s’empile ainsi'],
    '언제 자고 일어나요?': ['When do you sleep and wake up?', 'いつ寝て、いつ起きますか？', '你几点睡、几点起？', '¿Cuándo duermes y te despiertas?', 'Quand dormez-vous ?'],
    '자는 동안엔 묻지 않아요.': ['No questions while you sleep.', '寝ている間はたずねません。', '睡觉时不会问你。', 'No preguntamos mientras duermes.', 'Aucune question pendant votre sommeil.'],
    '가끔 살짝 물어봐도 될까요?': ['May we ask you now and then?', 'ときどき、そっと聞いてもいいですか？', '可以偶尔轻轻问你一下吗？', '¿Podemos preguntarte de vez en cuando?', 'On peut vous demander de temps en temps ?'],
    '알림으로 물어보면, 답만 누르면 끝이에요.': ['We ask with a notification. Just tap your answer.', '通知でたずねます。答えを押すだけです。', '我们用通知来问，点一下回答就好。', 'Preguntamos con una notificación. Solo toca tu respuesta.', 'On vous demande par notification. Touchez juste la réponse.'],
    '알림 켜기': ['Turn on notifications', '通知をオンにする', '开启通知', 'Activar notificaciones', 'Activer les notifications'],
    // cheers, the day's own line, tomorrow's jelly, recommend
    '꾸준함이 쌓였어요. 정말 단단해요.': ['Steady work adds up. Really solid.', 'コツコツが積み重なりました。たのもしいです。', '坚持一点点累积起来了，真扎实。', 'La constancia se nota. Muy sólido.', 'La régularité paie. Du solide.'],
    '조금씩 자라고 있어요. 멋져요!': ['You’re growing bit by bit. Lovely!', '少しずつ成長しています。すてき！', '你在一点点成长，真棒！', 'Vas creciendo poco a poco. ¡Genial!', 'Vous grandissez petit à petit. Bravo !'],
    '몸이 고마워할 거예요. 잘하고 있어요!': ['Your body will thank you. Keep it up!', '体がよろこんでいます。その調子！', '身体会感谢你的，做得好！', 'Tu cuerpo te lo agradece. ¡Vas bien!', 'Votre corps vous dit merci. Continuez !'],
    '함께한 시간이 이만큼 쌓였어요.': ['This much time together.', 'いっしょに過ごした時間がこんなに。', '在一起的时间已经这么多了。', 'Todo este tiempo juntos.', 'Tout ce temps passé ensemble.'],
    '즐거운 시간도 소중한 젤리예요.': ['Fun time is a precious jelly too.', '楽しい時間も大切なゼリーです。', '开心的时间也是珍贵的果冻。', 'El tiempo divertido también cuenta.', 'Les bons moments comptent aussi.'],
    '하루를 돌본 시간이에요. 큰일 했어요.': ['Time spent caring for your days. That matters.', '毎日をととのえた時間です。おつかれさま。', '这是照顾生活的时间，很了不起。', 'Tiempo cuidando tu día a día. Eso vale mucho.', 'Du temps pour prendre soin du quotidien. Ça compte.'],
    '사흘째 이어가고 있어요. 좋은 출발이에요!': ['Three days running. A great start!', '3日つづいています。いいスタート！', '已经连续三天了，好的开始！', 'Tres días seguidos. ¡Buen comienzo!', 'Trois jours d’affilée. Beau départ !'],
    '일주일을 꼬박 채웠어요. 대단해요!': ['A whole week, every day. Amazing!', '1週間まるごと続きました。すごい！', '整整坚持了一周，了不起！', 'Una semana entera. ¡Increíble!', 'Une semaine entière. Chapeau !'],
    '2주째예요. 이제 습관이 됐네요.': ['Two weeks in. It’s a habit now.', '2週間です。もう習慣ですね。', '两周了，已经成为习惯了。', 'Dos semanas. Ya es un hábito.', 'Deux semaines. C’est une habitude.'],
    '한 달을 채웠어요. 정말 멋져요!': ['A full month. Wonderful!', '1か月続きました。本当にすてき！', '坚持了一个月，真棒！', 'Un mes completo. ¡Maravilloso!', 'Un mois complet. Magnifique !'],
    '50일이에요. 꾸준함이 빛나요.': ['50 days. Your steadiness shines.', '50日です。コツコツが光っています。', '50天了，坚持在发光。', '50 días. Tu constancia brilla.', '50 jours. Votre régularité brille.'],
    '100일이에요. 진심으로 축하해요!': ['100 days. Congratulations!', '100日です。おめでとうございます！', '100天了，衷心祝贺！', '100 días. ¡Felicidades!', '100 jours. Félicitations !'],
    '200일이에요. 정말 대단해요!': ['200 days. Truly amazing!', '200日です。本当にすごい！', '200天了，真了不起！', '200 días. ¡Increíble de verdad!', '200 jours. Vraiment impressionnant !'],
    '1년을 채웠어요. 진심으로 축하해요!': ['A full year. Congratulations!', '1年続きました。おめでとうございます！', '坚持了一整年，衷心祝贺！', 'Un año entero. ¡Felicidades!', 'Une année entière. Félicitations !'],
    '고른 젤리를 채웠어요. 멋져요!': ['You filled the jelly you picked. Nice!', '選んだゼリーを積みました。すてき！', '你选的果冻填上了，真棒！', 'Llenaste la gelatina que elegiste. ¡Genial!', 'Vous avez rempli la gelée choisie. Bravo !'],
    '오늘의 젤리': ['Today’s jelly', '今日のゼリー', '今天的果冻', 'Gelatina de hoy', 'Gelée du jour'],
    '내일 더 채우고 싶은 젤리': ['A jelly to fill more tomorrow', '明日もっと積みたいゼリー', '明天想多填一点的果冻', 'Una gelatina para llenar más mañana', 'Une gelée à remplir davantage demain'],
    '친구에게 추천하기': ['Tell a friend', '友だちにすすめる', '推荐给朋友', 'Recomendar a un amigo', 'Recommander à un ami'],
    '추천 링크를 복사했어요': ['Link copied', 'リンクをコピーしました', '已复制链接', 'Enlace copiado', 'Lien copié'],
    '링크를 복사하지 못했어요': ['Couldn’t copy the link', 'リンクをコピーできませんでした', '无法复制链接', 'No se pudo copiar el enlace', 'Impossible de copier le lien'],
    '하루를 기록하는 가장 간단한 방법, 하루젤리. 같이 써 봐요!': ['Haru Jelly: the simplest way to log your day. Try it with me!', '一日を記録するいちばんかんたんな方法、ハルゼリー。いっしょに使おう！', '哈鲁果冻：记录一天最简单的方法。一起用吧！', 'Haru Jelly: la forma más simple de registrar tu día. ¡Pruébala conmigo!', 'Haru Jelly : la façon la plus simple de noter sa journée. Essayons ensemble !'],
    '안내 다시 보기': ['Show the tips again', 'ヒントをもう一度見る', '再看一遍提示', 'Ver los consejos otra vez', 'Revoir les astuces'],
    '나중에': ['Later', 'あとで', '以后再说', 'Más tarde', 'Plus tard'],
    '잠자는 시간': ['Sleep hours', '寝る時間', '睡觉时间', 'Horas de sueño', 'Sommeil'],
    '한 일': ['What I did', 'やったこと', '做了什么', 'Lo que hice', "Ce que j'ai fait"],
    '자정': ['Midnight', '0:00', '午夜', 'Medianoche', 'Minuit'],
    '칸 채우기': ['Fill this slot', 'をうめる', '填这一格', 'Llenar', 'Remplir'],
    '＋ 직접': ['＋ Custom', '＋ 自分で', '＋ 自定义', '＋ Otro', '＋ Autre'],
    '한 번만 쓰기 (Enter)': ['Just this once (Enter)', '今回だけ (Enter)', '仅这一次 (Enter)', 'Solo esta vez (Enter)', 'Juste cette fois (Entrée)'],
    '버튼으로 저장할 이름': ['Name for a new button', 'ボタンにする名前', '保存为按钮的名称', 'Nombre del botón', 'Nom du bouton'],
    '버튼 만들기': ['Make button', 'ボタンを作る', '创建按钮', 'Crear botón', 'Créer le bouton'],
    '아직 채운 젤리가 없어요': ['No jelly yet', 'まだゼリーがありません', '还没有果冻', 'Aún no hay gelatinas', 'Pas encore de gelée'],
    '닫기': ['Close', '閉じる', '关闭', 'Cerrar', 'Fermer'],
    '＋ 추가': ['＋ Add', '＋ 追加', '＋ 添加', '＋ Añadir', '＋ Ajouter'],
    '메모': ['Note', 'メモ', '备注', 'Nota', 'Note'],
    '젤리를 한 번 더 누르면 수정할 수 있어요': ['Tap the jelly again to edit', 'ゼリーをもう一度タップすると編集できます', '再点一次果冻即可修改', 'Toca la gelatina otra vez para editar', 'Touchez encore la gelée pour modifier'],
    '아직 메모가 없어요': ['No notes yet', 'まだメモはありません', '还没有备注', 'Aún no hay notas', 'Pas encore de notes'],
    '저장': ['Save', '保存', '保存', 'Guardar', 'OK'],
    '이날은 기록이 없어요': ['Nothing logged this day', 'この日は記録がありません', '这天没有记录', 'Sin registros este día', 'Rien de noté ce jour-là'],
    '이 기간엔 채운 젤리가 없어요': ['No jelly in this period', 'この期間はゼリーがありません', '这段时间没有果冻', 'Sin gelatinas en este periodo', 'Pas de gelée sur cette période'],
    '채운 젤리가 없어요': ['No jelly yet', 'ゼリーがありません', '没有果冻', 'No hay gelatinas', 'Pas de gelée'],
    '지금 뭐 해요?': ['What are you up to?', '今なにしてる？', '现在在做什么？', '¿Qué haces ahora?', 'Tu fais quoi, là ?'],
    '● 지금 뭐 해요?': ['● What are you up to?', '● 今なにしてる？', '● 现在在做什么？', '● ¿Qué haces ahora?', '● Tu fais quoi, là ?'],
    '활동 이름 (예: 공부)': ['Activity (e.g. Study)', '活動名（例：勉強）', '活动名称（例：学习）', 'Actividad (p. ej. Estudio)', 'Activité (ex. Études)'],
    '어떤 색으로 할까요?': ['Pick a color', '何色にする？', '选个颜色吧', '¿De qué color?', 'Quelle couleur ?'],
    '눌러서 바로 답하기': ['Tap to answer', 'タップして答える', '点一下回答', 'Toca para responder', 'Touchez pour répondre'],
    '다른 걸 하고 있어요': ["I'm doing something else", '別のことをしてる', '在做别的事', 'Estoy haciendo otra cosa', 'Je fais autre chose'],
    '이번 시간 건너뛰기': ['Skip this time', '今回はスキップ', '这次跳过', 'Saltar esta vez', 'Passer cette fois'],
    '10분 뒤에 다시': ['Ask again in 10 min', '10分後にもう一度', '10分钟后再问', 'En 10 min otra vez', 'Dans 10 min'],
    '그대로면 「네, 계속」만 눌러요': ['Same as before? Just tap “Yes, still”', '同じなら「はい、続けてる」を押すだけ', '没变的话点「是的，还在」就好', '¿Lo mismo? Toca «Sí, sigo»', 'Pareil ? Touchez « Oui, toujours »'],
    '네, 계속': ['Yes, still', 'はい、続けてる', '是的，还在', 'Sí, sigo', 'Oui, toujours'],
    '계속': ['Still', '続ける', '继续', 'Sigo', 'Toujours'],
    '다른 거 해요': ['Something else', '別のこと', '在做别的', 'Otra cosa', 'Autre chose'],
    '답하기': ['Answer', '答える', '回答', 'Responder', 'Répondre'],
    '같은 거 계속': ['Same as before', '同じことを続ける', '继续同一件事', 'Lo mismo', 'Toujours pareil'],
    // settings
    '잠자는 시간을 알려주세요': ['When do you sleep?', '寝る時間を教えてください', '告诉我你的睡眠时间', '¿Cuándo duermes?', 'Quand dormez-vous ?'],
    '이 시간에는 묻지 않고, 젤리 벽에서도 비워 둬요.': ["I won't ask during these hours, and they stay empty on your jelly wall.", 'この時間は質問せず、ゼリーの壁も空けておきます。', '这段时间不会打扰你，果冻墙上也会留空。', 'No preguntaré en esas horas y quedarán vacías en tu muro.', 'Je ne poserai pas de question pendant ces heures, elles restent vides sur le mur.'],
    '잠드는 시간': ['Bedtime', '寝る時間', '睡觉时间', 'Hora de dormir', 'Coucher'],
    '일어나는 시간': ['Wake-up time', '起きる時間', '起床时间', 'Hora de despertar', 'Réveil'],
    '매시간 「지금 뭐 해요?」': ['Ask “What are you up to?”', '「今なにしてる？」と聞く', '定时问「现在在做什么？」', 'Preguntar «¿Qué haces?»', 'Demander « Tu fais quoi ? »'],
    '「지금 뭐 해요?」 묻기': ['Ask “What are you up to?”', '「今なにしてる？」と聞く', '问「现在在做什么？」', 'Preguntar «¿Qué haces?»', 'Demander « Tu fais quoi ? »'],
    '내 버튼': ['My buttons', 'マイボタン', '我的按钮', 'Mis botones', 'Mes boutons'],
    '버튼 고치기': ['Edit button', 'ボタンを編集', '编辑按钮', 'Editar botón', 'Modifier le bouton'],
    '지우기': ['Delete', '消す', '删除', 'Borrar', 'Supprimer'],
    '빈칸 채우기에서 ＋ 직접을 눌러 만들 수 있어요.': ['Tap ＋ Custom when filling a slot to make one.', '空き枠をうめる時に「＋ 自分で」から作れます。', '填空格时点「＋ 自定义」就能创建。', 'Crea uno con ＋ Otro al llenar un hueco.', 'Créez-en un avec ＋ Autre en remplissant une case.'],
    '지금 질문 받아보기': ['Try a question now', '今すぐ質問を受ける', '现在试一下提问', 'Probar una pregunta', 'Essayer une question'],
    '한 번 더 누르면 모두 지워져요': ['Tap again to delete everything', 'もう一度押すとすべて消えます', '再点一次会全部删除', 'Toca otra vez para borrarlo todo', 'Touchez encore pour tout effacer'],
    '기록 모두 지우기': ['Delete all records', '記録をすべて消す', '删除全部记录', 'Borrar todos los registros', 'Tout effacer'],
    '시작하기': ['Get started', 'はじめる', '开始', 'Empezar', 'Commencer'],
    '기록은 이 휴대폰에만 저장돼요.': ['Your records stay on this phone.', '記録はこのスマホにだけ保存されます。', '记录只保存在这部手机上。', 'Tus registros se guardan solo en este teléfono.', 'Vos données restent sur ce téléphone.'],
    '묻는 간격': ['Ask every', '質問の間隔', '提问间隔', 'Preguntar cada', 'Demander toutes les'],
    '30분': ['30 min', '30分', '30分钟', '30 min', '30 min'],
    '1시간': ['1 hour', '1時間', '1小时', '1 hora', '1 heure'],
    '2시간': ['2 hours', '2時間', '2小时', '2 horas', '2 heures'],
    '30분 단위': ['Every 30 min', '30分ごと', '每30分钟', 'Cada 30 min', 'Toutes les 30 min'],
    '1시간 단위': ['Every hour', '1時間ごと', '每小时', 'Cada hora', 'Toutes les heures'],
    '2시간 단위': ['Every 2 hours', '2時間ごと', '每2小时', 'Cada 2 horas', 'Toutes les 2 h'],
    '디자인': ['Theme', 'デザイン', '主题', 'Tema', 'Thème'],
    '밤': ['Night', '夜', '夜晚', 'Noche', 'Nuit'],
    '크림': ['Cream', 'クリーム', '奶油', 'Crema', 'Crème'],
    '노랑': ['Yellow', 'イエロー', '黄色', 'Amarillo', 'Jaune'],
    '낙서': ['Doodle', 'らくがき', '涂鸦', 'Garabato', 'Gribouillis'],
    '감정 지우기': ['Remove mood', '気分を消す', '清除心情', 'Quitar el ánimo', "Retirer l'humeur"],
    '알림이 꺼져 있어요': ['Notifications are off', '通知がオフです', '通知已关闭', 'Notificaciones desactivadas', 'Notifications désactivées'],
    '설정 열기': ['Open Settings', '設定を開く', '打开设置', 'Abrir Ajustes', 'Ouvrir Réglages'],
    '휴대폰 알림': ['Phone notifications', 'スマホ通知', '手机通知', 'Notificaciones', 'Notifications'],
    '알림 지금 받아보기': ['Send a test notification', '今すぐ通知を試す', '现在试一条通知', 'Probar una notificación', 'Tester une notification'],
    '젤리 쌓기를 켠 날에는 앱을 닫아도 정한 간격마다 알림이 와요.': ["On days you turn it on, you'll get a nudge at your interval, even with the app closed.", 'オンにした日は、アプリを閉じていても決めた間隔で通知が届きます。', '开启的那天，即使关掉应用，也会按设定间隔提醒你。', 'Los días que lo activas, recibirás un aviso en cada intervalo aunque cierres la app.', "Les jours où vous l'activez, une notification arrive à chaque intervalle, même app fermée."],
    '켜 두면 젤리 쌓기를 켠 날에 앱을 닫아도 정한 간격마다 알림이 와요.': ["Turn this on to get a nudge at your interval on the days you start, even with the app closed.", 'オンにすると、ゼリーを積む日はアプリを閉じていても決めた間隔で通知が届きます。', '打开后，在开启的那天即使关掉应用也会按间隔提醒你。', 'Actívalo para recibir un aviso en cada intervalo los días que empieces, aunque cierres la app.', "Activez-le pour être notifié à chaque intervalle les jours où vous commencez, même app fermée."],
    '잠시만요…': ['One moment…', '少々お待ちください…', '请稍等…', 'Un momento…', 'Un instant…'],
    '알림이 막혀 있어요. 휴대폰 설정 → 알림에서 하루젤리를 허용해 주세요.': ['Notifications are blocked. Allow Haru Jelly in Settings → Notifications.', '通知がオフになっています。設定 → 通知 でハルゼリーを許可してください。', '通知被关闭了。请在 设置 → 通知 中允许哈鲁果冻。', 'Las notificaciones están bloqueadas. Permite Haru Jelly en Ajustes → Notificaciones.', 'Les notifications sont bloquées. Autorisez Haru Jelly dans Réglages → Notifications.'],
    '아이폰은 먼저 Safari 아래 공유 버튼 → 「홈 화면에 추가」를 누르고, 홈 화면의 하루젤리로 열어 주세요.': ['On iPhone, tap Share → “Add to Home Screen” in Safari, then open Haru Jelly from your Home Screen.', 'iPhoneはSafariの共有ボタン →「ホーム画面に追加」を押して、ホーム画面のハルゼリーから開いてください。', 'iPhone 请先在 Safari 点 分享 →「添加到主屏幕」，再从主屏幕打开哈鲁果冻。', 'En iPhone, toca Compartir → «Añadir a pantalla de inicio» en Safari y abre Haru Jelly desde ahí.', "Sur iPhone, touchez Partager → « Sur l'écran d'accueil » dans Safari, puis ouvrez Haru Jelly depuis l'écran d'accueil."],
    '이 브라우저는 알림을 받을 수 없어요. 안드로이드는 크롬, 아이폰은 Safari로 열어 주세요.': ["This browser can't get notifications. Use Chrome on Android or Safari on iPhone.", 'このブラウザは通知を受け取れません。AndroidはChrome、iPhoneはSafariで開いてください。', '此浏览器无法接收通知。安卓请用 Chrome，iPhone 请用 Safari 打开。', 'Este navegador no admite notificaciones. Usa Chrome en Android o Safari en iPhone.', 'Ce navigateur ne reçoit pas les notifications. Utilisez Chrome sur Android ou Safari sur iPhone.'],
    '켜지 못했어요. 한 번 더 눌러 주세요.': ["Couldn't turn it on. Please tap once more.", 'オンにできませんでした。もう一度押してください。', '没能打开，请再点一次。', 'No se pudo activar. Toca otra vez.', "Impossible de l'activer. Touchez encore une fois."],
    '확인 중이에요.': ['Checking…', '確認中です。', '正在确认。', 'Comprobando…', 'Vérification…'],
    '5초 안에 알림이 와요. 앱을 닫고 기다려 보세요.': ['A notification will arrive within 5 seconds. Close the app and wait.', '5秒以内に通知が届きます。アプリを閉じて待ってみてください。', '5秒内会收到通知。关掉应用等一下吧。', 'Llegará una notificación en 5 segundos. Cierra la app y espera.', "Une notification arrive dans 5 secondes. Fermez l'app et patientez."],
    // day trainer
    '오늘은 어떤': ['What jelly will', '今日はどんな', '今天会堆起', '¿Qué gelatinas', 'Quelles gelées'],
    '젤리가 쌓일까요?': ['stack up today?', 'ゼリーが積もるかな？', '什么样的果冻呢？', 'se apilarán hoy?', "s'empileront aujourd'hui ?"],
    '켜면 끝나는 시간까지 가끔 살짝 물어볼게요.': ["Once it's on, I'll check in gently now and then until your end time.", 'オンにすると、終わる時間までときどきそっと聞きますね。', '打开后，到结束时间前会偶尔轻轻问你一声。', 'Al activarlo, te preguntaré de vez en cuando hasta la hora de fin.', "Une fois activé, je vous demanderai de temps en temps jusqu'à l'heure de fin."],
    '잠자는 시간엔 조용히 있어요.': ["I'll stay quiet while you sleep.", '寝ている時間は静かにしています。', '睡觉时间我会保持安静。', 'Mientras duermes, silencio.', 'Silence pendant votre sommeil.'],
    '켜기': ['Start', 'はじめる', '开始', 'Empezar', 'Démarrer'],
    '끝나는 시간': ['Ends at', '終わる時間', '结束时间', 'Termina a las', 'Fin à'],
    '이번 주 쌓은 날': ['Days stacked this week', '今週積んだ日', '本周堆积的天数', 'Días de esta semana', 'Jours cette semaine'],
    '기록 보기': ['See records', '記録を見る', '查看记录', 'Ver registros', 'Historique'],
    '곧 끝나요': ['Almost done', 'もうすぐ終わり', '快结束了', 'Ya casi', 'Bientôt fini'],
    '시간째': ['h so far', '時間目', '小时了', 'h en marcha', 'h déjà'],
    '분째': ['min so far', '分目', '分钟了', 'min en marcha', 'min déjà'],
    '시간 30분째': ['h 30 min so far', '時間30分目', '小时30分了', 'h 30 min en marcha', 'h 30 min déjà'],
    '시간': ['h', '時間', '小时', 'h', 'h'],
    '집중 소리': ['Focus sound', '集中サウンド', '专注声音', 'Sonido de enfoque', 'Son de concentration'],
    '작게 들을 때 가장 좋아요': ['Best at a low volume', '小さめの音がいちばんです', '小声听效果最好', 'Mejor a volumen bajo', 'Idéal à faible volume'],
    '브라운 노이즈': ['Brown noise', 'ブラウンノイズ', '布朗噪音', 'Ruido marrón', 'Bruit brun'],
    '핑크 노이즈': ['Pink noise', 'ピンクノイズ', '粉红噪音', 'Ruido rosa', 'Bruit rose'],
    '화이트 노이즈': ['White noise', 'ホワイトノイズ', '白噪音', 'Ruido blanco', 'Bruit blanc'],
    '소리 크기': ['Volume', '音量', '音量', 'Volumen', 'Volume'],
    '오늘은 그만': ['Done for today', '今日はここまで', '今天就到这里', 'Basta por hoy', 'Terminer'],
    '오늘, 수고했어요.': ['You did well today.', '今日もおつかれさま。', '今天辛苦了。', 'Hoy lo hiciste bien.', 'Bravo pour aujourd’hui.'],
    '일에 꾸준히 집중했어요. 오늘 정말 단단했어요.': ['You stayed focused on work. A really solid day.', '仕事にしっかり集中できました。今日はとても力強い一日でした。', '你一直专注在工作上，今天非常扎实。', 'Te mantuviste enfocado en el trabajo. Un día muy sólido.', 'Vous êtes resté concentré sur le travail. Une journée vraiment solide.'],
    '나를 키우는 데 시간을 썼어요. 내일의 내가 고마워할 거예요.': ['You spent time growing. Tomorrow-you will thank you.', '自分を育てる時間を過ごしました。明日の自分が感謝するはず。', '你把时间花在成长上，明天的你会感谢你。', 'Dedicaste tiempo a crecer. Tu yo de mañana te lo agradecerá.', 'Vous avez pris du temps pour grandir. Vous-de-demain vous remerciera.'],
    '몸을 챙긴 하루였어요. 정말 잘했어요.': ['You took care of your body today. Well done.', '体をいたわる一日でした。本当によくできました。', '今天好好照顾了身体，真棒。', 'Hoy cuidaste tu cuerpo. Muy bien hecho.', 'Vous avez pris soin de votre corps. Bien joué.'],
    '소중한 사람들과 함께한 하루였어요. 멋져요.': ['A day spent with people who matter. Lovely.', '大切な人と過ごした一日でした。すてきです。', '和重要的人一起度过的一天，真好。', 'Un día con gente que importa. Precioso.', 'Une journée avec ceux qui comptent. Magnifique.'],
    '즐거움으로 채운 하루, 그것도 잘한 거예요.': ['A day filled with fun — that counts too.', '楽しさで満たした一日。それも大事なことです。', '用快乐填满的一天，这也很棒。', 'Un día lleno de diversión: eso también cuenta.', 'Une journée pleine de plaisir, ça compte aussi.'],
    '생활을 차곡차곡 챙겼어요. 그것도 큰 일이에요.': ['You looked after daily life, bit by bit. That’s a big deal too.', '暮らしをこつこつ整えました。それも大きなことです。', '你把生活一点点打理好了，这也是大事。', 'Cuidaste tu día a día poco a poco. Eso también es mucho.', 'Vous avez pris soin du quotidien, petit à petit. C’est important aussi.'],
    '오늘 하루를 알차게 채웠어요.': ['You filled your day well.', '今日一日をしっかり満たしました。', '今天过得很充实。', 'Llenaste bien tu día.', 'Vous avez bien rempli votre journée.'],
    '내일은 젤리를 하나씩 채워 봐요.': ["Tomorrow, let's stack them one jelly at a time.", '明日はゼリーをひとつずつ積んでみましょう。', '明天一颗一颗地堆果冻吧。', 'Mañana, vamos gelatina a gelatina.', 'Demain, on empile une gelée à la fois.'],
    '채운 시간': ['Time filled', '満たした時間', '填满的时间', 'Tiempo lleno', 'Temps rempli'],
    '가장 많이': ['Most', 'いちばん多い', '最多', 'Lo que más', 'Le plus'],
    '최장 몰입': ['Longest focus', '最長の集中', '最长专注', 'Mayor enfoque', 'Plus long focus'],
    '저장하고 쉬기': ['Save and rest', '保存して休む', '保存并休息', 'Guardar y descansar', 'Enregistrer et se reposer'],
    '‹ 하루젤리': ['‹ Haru Jelly', '‹ ハルゼリー', '‹ 哈鲁果冻', '‹ Haru Jelly', '‹ Haru Jelly'],
    // friends
    '젤리친구': ['Jelly friend', 'ゼリー友だち', '果冻好友', 'Amigo gelatina', 'Ami gelée'],
    '응원하기': ['Cheer', '応援する', '加油', 'Animar', 'Encourager'],
    '젤리친구에게 응원을 보냈어요': ['Cheer sent to your jelly friend', 'ゼリー友だちに応援を送りました', '已给果冻好友加油', 'Ánimo enviado a tu amigo', 'Encouragement envoyé'],
    '응원을 못 보냈어요. 잠시 뒤에 다시 해 주세요': ["Couldn't send the cheer. Try again in a bit", '応援を送れませんでした。少ししてからもう一度どうぞ', '加油没发出去，请稍后再试', 'No se pudo enviar. Inténtalo más tarde', "Échec de l'envoi. Réessayez dans un moment"],
    '초대 링크를 복사했어요. 친구에게 붙여넣어 보내 주세요': ['Invite link copied. Paste it to a friend', '招待リンクをコピーしました。友だちに貼り付けて送ってください', '邀请链接已复制，粘贴发给朋友吧', 'Enlace copiado. Pégalo y envíaselo a un amigo', "Lien copié. Collez-le pour l'envoyer à un ami"],
    '복구 코드를 복사했어요. 메모장 같은 곳에 보관해 주세요': ['Recovery code copied. Keep it somewhere safe, like your notes', '復元コードをコピーしました。メモなどに保管してください', '恢复码已复制，请保存在备忘录等地方', 'Código copiado. Guárdalo en un lugar seguro, como tus notas', 'Code copié. Gardez-le en lieu sûr, par ex. dans vos notes'],
    '복구 코드 모양이 달라요': ["That doesn't look like a recovery code", '復元コードの形式が違います', '恢复码格式不对', 'Ese código no parece válido', 'Ce code ne semble pas valide'],
    '코드가 맞지 않아요': ["The code doesn't match", 'コードが一致しません', '代码不匹配', 'El código no coincide', 'Le code ne correspond pas'],
    '아이디는 2~12자, 한글·영문 소문자·숫자·_만 돼요': ['IDs are 2–12 characters: lowercase letters, numbers, _ or Hangul', 'IDは2〜12文字、英小文字・数字・_・ハングルのみ', 'ID 为 2–12 个字符，仅限小写字母、数字、_ 或韩文', 'El ID tiene 2–12 caracteres: minúsculas, números o _', "L'ID fait 2 à 12 caractères : minuscules, chiffres ou _"],
    '이미 있는 아이디예요': ['That ID is taken', 'そのIDは使われています', '这个 ID 已被使用', 'Ese ID ya existe', 'Cet ID est déjà pris'],
    '지금은 만들 수 없어요. 잠시 뒤에 다시 해 주세요': ["Can't create it right now. Try again in a bit", '今は作れません。少ししてからもう一度どうぞ', '现在无法创建，请稍后再试', 'Ahora no se puede. Inténtalo más tarde', 'Impossible pour le moment. Réessayez plus tard'],
    '그런 아이디가 없어요': ["There's no such ID", 'そのIDは見つかりません', '没有这个 ID', 'Ese ID no existe', "Cet ID n'existe pas"],
    '친구 추가가 안 됐어요': ["Couldn't add the friend", '友だちを追加できませんでした', '没能添加好友', 'No se pudo añadir', "Impossible d'ajouter cet ami"],
    '초대한 친구를 찾지 못했어요': ["Couldn't find the friend who invited you", '招待した友だちが見つかりません', '找不到邀请你的朋友', 'No encontramos a quien te invitó', "Impossible de trouver l'ami qui vous a invité"],
    '님이 초대했어요. 아이디를 만들면 바로 친구가 돼요.': [" invited you. Make an ID and you're friends right away.", ' さんから招待されました。IDを作るとすぐ友だちになれます。', ' 邀请了你。创建 ID 后马上成为好友。', ' te invitó. Crea un ID y seréis amigos al instante.', " vous a invité. Créez un ID et vous serez amis tout de suite."],
    '내 아이디 정하기': ['Choose my ID', '自分のIDを決める', '设置我的 ID', 'Elegir mi ID', 'Choisir mon ID'],
    '만들기': ['Create', '作る', '创建', 'Crear', 'Créer'],
    '쓰던 아이디가 있어요': ['I already have an ID', '前のIDがあります', '我已有 ID', 'Ya tengo un ID', "J'ai déjà un ID"],
    '복구 코드': ['Recovery code', '復元コード', '恢复码', 'Código de recuperación', 'Code de récupération'],
    '불러오기': ['Restore', '読み込む', '恢复', 'Recuperar', 'Restaurer'],
    '내 아이디': ['My ID', '自分のID', '我的 ID', 'Mi ID', 'Mon ID'],
    '친구 초대하기': ['Invite a friend', '友だちを招待', '邀请朋友', 'Invitar a un amigo', 'Inviter un ami'],
    '친구 아이디': ["Friend's ID", '友だちのID', '朋友的 ID', 'ID del amigo', "ID de l'ami"],
    '친구 추가': ['Add friend', '友だち追加', '添加好友', 'Añadir', 'Ajouter'],
    '나와 같은 걸 하고 있는 친구는 콩 옆에서 같이 뛰어요.': ['Friends doing the same thing as you hop along next to your jelly.', '同じことをしている友だちは、ゼリーの横で一緒に跳ねます。', '和你做同一件事的朋友，会在你的果冻旁一起蹦跳。', 'Los amigos que hacen lo mismo que tú saltan junto a tu gelatina.', 'Les amis qui font la même chose que vous sautillent à côté de votre gelée.'],
    '내 아이디 지우기': ['Delete my ID', '自分のIDを削除', '删除我的 ID', 'Eliminar mi ID', 'Supprimer mon ID'],
    '정말 지울까요? 친구 목록과 응원 기록도 함께 지워지고 되돌릴 수 없어요.': ['Delete it? Your friend list and cheers will be deleted too, and this can’t be undone.', '本当に削除しますか？友だちリストと応援の記録も消え、元に戻せません。', '确定要删除吗？好友列表和加油记录也会一起删除，且无法恢复。', '¿Seguro? También se borrarán tu lista de amigos y los ánimos, y no se puede deshacer.', 'Vraiment supprimer ? Votre liste d’amis et vos encouragements seront aussi effacés, sans retour possible.'],
    '취소': ['Cancel', 'キャンセル', '取消', 'Cancelar', 'Annuler'],
    '아이디를 지웠어요. 친구 목록도 함께 지워졌어요': ['Your ID was deleted, along with your friend list', 'IDを削除しました。友だちリストも削除されました', 'ID 已删除，好友列表也一并删除了', 'Tu ID se eliminó, junto con tu lista de amigos', 'Votre ID a été supprimé, ainsi que votre liste d’amis'],
    '지금은 지울 수 없어요. 잠시 뒤에 다시 해 주세요': ["Can't delete it right now. Try again in a bit", '今は削除できません。少ししてからもう一度どうぞ', '现在无法删除，请稍后再试', 'Ahora no se puede eliminar. Inténtalo más tarde', 'Suppression impossible pour le moment. Réessayez plus tard'],
    '복구 코드 복사': ['Copy recovery code', '復元コードをコピー', '复制恢复码', 'Copiar código', 'Copier le code'],
    '광장': ['Plaza', '広場', '广场', 'Plaza', 'Place'],
    '들어가서 하기': ['Go inside', '中に入る', '进屋去', 'Entrar', "Rentrer"],
    '광장으로 나가기': ['Back to the plaza', '広場に出る', '回到广场', 'Salir a la plaza', 'Retour sur la place'],
    '지금은 안에 들어와 있어요. 친구들 광장에는 내가 보이지 않아요.': ["You're inside now. Friends can't see you in the plaza.", '今は中にいます。友だちの広場にはあなたが見えません。', '你现在在屋里，朋友的广场上看不到你。', 'Estás dentro. Tus amigos no te ven en la plaza.', 'Vous êtes à l\'intérieur. Vos amis ne vous voient pas sur la place.'],
    '켜 두면 광장에 나가지 않아서 친구에게 보이지 않아요': ["When on, you stay out of the plaza and friends can't see you", 'オンにすると広場に出ず、友だちに見えません', '开启后不去广场，朋友看不到你', 'Si está activado, no sales a la plaza y tus amigos no te ven', 'Activé, vous restez hors de la place et vos amis ne vous voient pas'],
    '조용히 알림 보내기': ['Quiet notifications', '静かに通知', '静音通知', 'Avisos silenciosos', 'Notifications discrètes'],
    '소리와 진동 없이 알림만 살짝 와요': ['They arrive softly, with no sound or vibration', '音もバイブもなく、そっと届きます', '没有声音和振动，轻轻地送达', 'Llegan sin sonido ni vibración', 'Elles arrivent sans son ni vibration'],
    '젤리 상자를 톡 눌러 보세요': ['Tap the jelly box', 'ゼリーの箱をタップしてね', '轻点果冻盒子', 'Toca la caja de gelatina', 'Touchez la boîte de gelée'],
    '나중에 볼게요': ['Maybe later', 'あとで見る', '稍后再看', 'Más tarde', 'Plus tard'],
    '이번 주에 가장 많이 한 건': ['What you did most this week', '今週いちばん多かったのは', '本周做得最多的是', 'Lo que más hiciste esta semana', 'Ce que vous avez le plus fait cette semaine'],
    '많이 한 순서': ['Most to least', '多い順', '从多到少', 'De más a menos', 'Du plus au moins'],
    '하루 중 언제': ['When in the day', '一日のいつ', '一天中的什么时候', '¿Cuándo en el día?', 'À quel moment de la journée'],
    '고마워요': ['Thank you', 'ありがとう', '谢谢', 'Gracias', 'Merci'],
    '젤리를 한 번 더 누르면 30분씩 고칠 수 있어요': ['Tap a jelly again to edit 30 minutes at a time', 'もう一度ゼリーを押すと30分ずつ直せます', '再点一次果冻，可按30分钟修改', 'Toca otra vez para editar de 30 en 30 min', 'Touchez à nouveau pour modifier par 30 min'],
    '광장 아이디': ['Plaza ID', '広場ID', '广场ID', 'ID de la plaza', 'ID de la place'],
    '기록 백업': ['Backup', '記録のバックアップ', '记录备份', 'Copia de seguridad', 'Sauvegarde'],
    '백업 파일 만들기': ['Save backup file', 'バックアップを作る', '创建备份文件', 'Crear copia', 'Créer une sauvegarde'],
    '백업 불러오기': ['Restore backup', 'バックアップを読み込む', '导入备份', 'Restaurar copia', 'Restaurer'],
    '바꾸기': ['Replace', '置き換える', '替换', 'Reemplazar', 'Remplacer'],
    '백업을 불러왔어요': ['Backup restored', 'バックアップを読み込みました', '已导入备份', 'Copia restaurada', 'Sauvegarde restaurée'],
    '하루젤리 백업 파일이 아니에요': ["This isn't a HaruJelly backup file", 'ハルゼリーのバックアップではありません', '这不是하루젤리备份文件', 'No es una copia de HaruJelly', "Ce n'est pas une sauvegarde HaruJelly"],
    '휴대폰을 바꾸거나 앱을 지워도 기록을 지킬 수 있게, 가끔 백업 파일을 만들어 두세요.': ['Make a backup file now and then, so your records are safe if you change phones or delete the app.', '機種変更やアプリ削除に備えて、ときどきバックアップを作っておきましょう。', '为了换手机或删除应用后记录不丢失，请不时创建备份文件。', 'Crea una copia de vez en cuando para no perder tus registros si cambias de móvil.', 'Faites une sauvegarde de temps en temps pour garder vos données si vous changez de téléphone.'],
    '예시 친구 보기': ['Show a sample friend', 'サンプルの友だちを見る', '查看示例好友', 'Ver amigo de ejemplo', "Voir un ami d'exemple"],
    '젤리친구는 업무 중일 때만 같이 뛰어요': ['The sample friend only hops while you work', 'サンプルの友だちは仕事中だけ一緒に跳ねます', '示例好友只在你工作时一起蹦跳', 'El amigo de ejemplo solo salta mientras trabajas', "L'ami d'exemple ne sautille que pendant le travail"],
    "선물 코드 입력": ["Enter gift code", "ギフトコードを入力", "输入礼物码", "Introducir código de regalo", "Saisir un code cadeau"],
    "받은 선물 코드 8자리를 넣어 주세요": ["Enter the 8-character gift code you received", "受け取った8桁のギフトコードを入れてください", "请输入收到的8位礼物码", "Introduce el código de 8 caracteres", "Saisissez le code cadeau à 8 caractères"],
    "코드 8자리를 확인해 주세요": ["Please check the 8-character code", "8桁のコードを確かめてください", "请检查8位礼物码", "Revisa el código de 8 caracteres", "Vérifiez le code à 8 caractères"],
    "코드 복사하기": ["Copy code", "コードをコピー", "复制礼物码", "Copiar código", "Copier le code"],
    "복사했어요": ["Copied", "コピーしました", "已复制", "Copiado", "Copié"],
    "하루젤리 앱의 설정 맨 위 「선물 코드 입력」에 붙여 넣어 주세요": ["Paste it into \"Enter gift code\" at the top of Settings in the HaruJelly app", "ハルゼリーアプリの設定いちばん上「ギフトコードを入力」に貼り付けてください", "请粘贴到应用设置最上方的「输入礼物码」", "Pégalo en «Introducir código de regalo», arriba en Ajustes de la app", "Collez-le dans « Saisir un code cadeau », en haut des Réglages de l’app"],
    "복사한 코드 붙여넣기": ["Paste copied code", "コピーしたコードを貼り付け", "粘贴已复制的码", "Pegar código copiado", "Coller le code copié"],
    "이용권 선물하기": ["Gift a pass", "利用券をプレゼント", "赠送使用券", "Regalar un pase", "Offrir un pass"],
    "친구에게 하루젤리를 선물해요": ["give HaruJelly to a friend", "友だちにハルゼリーを贈りましょう", "把哈鲁果冻送给朋友", "regala HaruJelly a un amigo", "offrez HaruJelly à un ami"],
    "써 보니 좋았다면, 친구에게 하루젤리를 선물해요": ["Liked it? Give HaruJelly to a friend", "気に入ったら、友だちにハルゼリーを贈りましょう", "用着不错的话，把哈鲁果冻送给朋友吧", "¿Te gustó? Regala HaruJelly a un amigo", "Vous aimez ? Offrez HaruJelly à un ami"],
    "1달 이용권": ["1-month pass", "1か月利用券", "1个月使用券", "Pase de 1 mes", "Pass 1 mois"],
    "곧 열려요": ["Coming soon", "まもなく", "即将开放", "Muy pronto", "Bientôt"],
    "결제하면 선물 코드가 생겨요. 친구가 코드를 받은 날부터 1달 동안 하루젤리를 쓸 수 있어요.": ["After payment you get a gift code. Your friend can use HaruJelly for a month from the day they redeem it.", "支払うとギフトコードができます。友だちは受け取った日から1か月使えます。", "付款后会生成礼物码。朋友从领取之日起可使用1个月。", "Al pagar recibes un código. Tu amigo podrá usar HaruJelly un mes desde que lo canjee.", "Après paiement, vous recevez un code. Votre ami profite de HaruJelly un mois à partir de son utilisation."],
    "코드는 한 번만 쓸 수 있어요. 받은 날부터 1달 동안 하루젤리를 쓸 수 있어요.": ["The code works once. HaruJelly is theirs for a month from that day.", "コードは1回だけ使えます。受け取った日から1か月使えます。", "礼物码只能用一次，领取后可使用1个月。", "El código vale una vez. Podrá usar HaruJelly un mes desde ese día.", "Le code ne sert qu'une fois. HaruJelly est à eux pour un mois."],
    "테스트용 · 이용권": ["Test only · pass", "テスト用・利用券", "仅测试 · 使用券", "Solo prueba · pase", "Test · pass"],
    "실제 상태": ["Real", "実際", "实际", "Real", "Réel"],
    "유료로 보기": ["View as paid", "有料で見る", "按付费查看", "Ver como pago", "Voir payant"],
    "무료로 보기": ["View as free", "無料で見る", "按免费查看", "Ver como gratis", "Voir gratuit"],
    "메모는 다른 곳을 누르면 저장돼요": ["Notes save when you tap elsewhere", "メモはほかを押すと保存されます", "点击其他地方即可保存备注", "La nota se guarda al tocar fuera", "La note s'enregistre en touchant ailleurs"],
    "일주일 동안 쌓인 젤리가": ["A week of jellies", "1週間ぶんのゼリーが", "一周堆起的果冻", "Una semana de gelatinas", "Une semaine de gelées"],
    "선물로 왔어요": ["arrived as a gift", "プレゼントになって届きました", "变成礼物送来了", "llegó como regalo", "arrive en cadeau"],
    "선물 열기": ["Open the gift", "プレゼントを開ける", "打开礼物", "Abrir el regalo", "Ouvrir le cadeau"],
    "선물": ["Gift", "プレゼント", "礼物", "Regalo", "Cadeau"],
    "꾸준히 쌓아 온 젤리예요. 정말 잘했어요!": ["Jellies you stacked day by day. Great job!", "コツコツ積んできたゼリーです。よくがんばりました！", "这是你一点点堆起来的果冻。真棒！", "Gelatinas que fuiste sumando. ¡Muy bien!", "Des gelées empilées jour après jour. Bravo !"],
    "되돌리기": ["Undo", "元に戻す", "撤销", "Deshacer", "Annuler"],
    "돌아가기": ["Back", "戻る", "返回", "Volver", "Retour"],
    "앱 버전": ["App version", "アプリのバージョン", "应用版本", "Versión de la app", "Version de l'app"],
    "화면 업데이트": ["Screen update", "画面の更新", "界面更新", "Actualización de pantalla", "Mise à jour de l'écran"],
    "개발 중": ["dev", "開発中", "开发中", "desarrollo", "dév"],
    "인증하기": ["Check in", "記録をシェア", "打卡", "Compartir", "Partager"],
    "인증 사진": ["Check-in photo", "シェア写真", "打卡照片", "Foto del día", "Photo du jour"],
    "다시 찍기": ["Retake", "撮り直す", "重拍", "Repetir", "Reprendre"],
    "공유하기": ["Share", "シェア", "分享", "Compartir", "Partager"],
    "인스타그램 스토리에 올리거나 사진에 저장할 수 있어요": ["Post it to your Instagram Story or save it to Photos", "インスタのストーリーに投稿したり、写真に保存できます", "可以发到 Instagram 快拍或保存到相册", "Súbela a tu historia de Instagram o guárdala en Fotos", "Publiez-la en story Instagram ou enregistrez-la dans Photos"],
    "막대그래프로 보기": ["Bar chart", "棒グラフで見る", "看柱状图", "Ver barras", "Voir en barres"],
    "블럭으로 보기": ["Block view", "ブロックで見る", "看方块", "Ver bloques", "Voir en blocs"],
    "빈젤리": ["Empty jelly", "空きゼリー", "空果冻", "Gelatina vacía", "Gelée vide"],
    "친구들이 지금 뭐 하는지": ["What your friends are doing now", "友だちがいま何をしているか", "朋友们现在在做什么", "Lo que hacen tus amigos ahora", "Ce que font vos amis en ce moment"],
    "광장에서 볼 수 있어요": ["shows up in the Plaza", "広場で見られます", "都能在广场看到", "aparece en la plaza", "apparaît sur la place"],
    "광장에서 쓸 내 아이디를 먼저 정해요": ["First, pick your Plaza ID", "まず広場で使うIDを決めましょう", "先定一个广场ID", "Primero elige tu ID de la plaza", "D'abord, choisissez votre ID"],
    "정하기": ["Set", "決める", "确定", "Elegir", "Choisir"],
    "✓ 쓸 수 있는 아이디예요": ["✓ This ID is available", "✓ 使えるIDです", "✓ 这个ID可以用", "✓ Este ID está libre", "✓ Cet ID est libre"],
    "이미 누가 쓰고 있어요": ["Someone already uses this", "すでに使われています", "已经有人在用了", "Ya está en uso", "Déjà pris"],
    "예전에 쓰던 아이디가 있어요": ["I already have an ID", "前のIDがあります", "我有以前的ID", "Ya tengo un ID", "J'ai déjà un ID"],
    "친구 찾기": ["Find friends", "友だちを探す", "找朋友", "Buscar amigos", "Trouver des amis"],
    "초대하기": ["Invite", "招待する", "邀请", "Invitar", "Inviter"],
    "초대 보내기": ["Send invite", "招待を送る", "发送邀请", "Enviar invitación", "Envoyer l'invitation"],
    "찾기": ["Find", "探す", "查找", "Buscar", "Chercher"],
    "광장에 있어요": ["In the Plaza", "広場にいます", "在广场上", "En la plaza", "Sur la place"],
    "이미 친구예요": ["Already friends", "もう友だちです", "已经是朋友了", "Ya son amigos", "Déjà amis"],
    // friend requests, removing a friend, nickname
    "친구 요청": ["Friend requests", "友だちリクエスト", "好友请求", "Solicitudes", "Demandes d'ami"],
    "보낸 요청": ["Sent", "送ったリクエスト", "已发送", "Enviadas", "Envoyées"],
    "수락": ["Accept", "承認", "接受", "Aceptar", "Accepter"],
    "거절": ["Decline", "拒否", "拒绝", "Rechazar", "Refuser"],
    "삭제": ["Remove", "削除", "删除", "Quitar", "Retirer"],
    "친구 삭제": ["Remove friend", "友だちを削除", "删除好友", "Quitar amigo", "Retirer l'ami"],
    "친구를 삭제할까요?": ["Remove this friend?", "友だちを削除しますか？", "要删除这位好友吗？", "¿Quitar a este amigo?", "Retirer cet ami ?"],
    "닉네임": ["Nickname", "ニックネーム", "昵称", "Apodo", "Pseudo"],
    "수정": ["Edited", "変更", "已改", "Editado", "Modifié"],
    "요청을 보냈어요": ["Request sent", "リクエストを送りました", "已发送请求", "Solicitud enviada", "Demande envoyée"],
    "친구 요청이 왔어요": ["Sent you a request", "リクエストが届いています", "向你发来了请求", "Te envió una solicitud", "Vous a envoyé une demande"],
    "2~12자, 글자·숫자·_만 돼요": ["2–12 letters, numbers or _", "2〜12文字、文字・数字・_のみ", "2–12 位，仅限文字、数字和 _", "2–12 letras, números o _", "2 à 12 lettres, chiffres ou _"],
    "잠시 뒤에 다시 해 주세요": ["Please try again soon", "少したってからもう一度どうぞ", "请稍后再试", "Inténtalo luego", "Réessayez bientôt"],
    "비워 두면 아이디가 보여요": ["Leave empty to show your ID", "空にするとIDが表示されます", "留空则显示 ID", "Déjalo vacío para mostrar tu ID", "Laissez vide pour afficher votre ID"],
    "님이 초대했어요. 아이디만 정하면 바로 친구가 돼요": [" invited you. Pick an ID and you're friends right away", " さんから招待されました。IDを決めるとすぐ友だちになれます", " 邀请了你。定好 ID 就能马上成为好友", " te invitó. Elige un ID y seréis amigos al instante", " vous invite. Choisissez un ID et vous serez amis aussitôt"],
    "님이 초대했어요.": [" invited you.", " さんから招待されました。", " 邀请了你。", " te invitó.", " vous invite."],
    "지금은 초대 링크를 만들 수 없어요. 잠시 뒤에 다시 해 주세요": ["Can't make an invite link right now. Please try again soon", "今は招待リンクを作れません。少したってからもう一度どうぞ", "现在无法生成邀请链接，请稍后再试", "Ahora no se puede crear el enlace. Inténtalo luego", "Impossible de créer le lien pour l'instant. Réessayez bientôt"],
    "아이디를 다시 확인하거나 초대를 보내 보세요": ["Check the ID, or send an invite", "IDを確かめるか、招待を送ってみてください", "请再确认ID，或发送邀请", "Revisa el ID o envía una invitación", "Vérifiez l'ID ou envoyez une invitation"],
    "아직 광장에 친구가 없어요.": ["No friends in the Plaza yet.", "広場にまだ友だちがいません。", "广场上还没有朋友。", "Aún no hay amigos en la plaza.", "Pas encore d'amis sur la place."],
    "아이디로 찾거나 초대를 보내 보세요": ["Find them by ID or send an invite", "IDで探すか、招待を送ってみてください", "用ID查找或发送邀请", "Búscalos por ID o envía una invitación", "Cherchez par ID ou envoyez une invitation"],
    "찔러보기": ["Poke", "つつく", "戳一下", "Tocar", "Pousser"],
    "뒤로": ["Back", "戻る", "返回", "Atrás", "Retour"],
    "못 보냈어요. 잠시 뒤에 다시 해 주세요": ["Couldn't send. Please try again soon", "送れませんでした。少したってからもう一度どうぞ", "没发出去，请稍后再试", "No se pudo enviar. Inténtalo luego", "Envoi impossible. Réessayez plus tard"],
    "하루젤리 이용권": ["HaruJelly Pass", "ハルゼリー利用券", "哈鲁果冻会员", "Pase HaruJelly", "Pass HaruJelly"],
    "젤리로 하루 기록": ["Log your day in jellies", "ゼリーで一日を記録", "用果冻记录一天", "Registra tu día en gominolas", "Votre journée en gelées"],
    "정해 둔 시간마다 살짝 물어보고, 하루를 젤리로 쌓아요": ["A gentle check-in at set times stacks your day in jellies", "決めた時間ごとにそっと聞いて、一日をゼリーで積みます", "在设定的时间轻轻问一句，把一天堆成果冻", "Una pregunta suave a horas fijas apila tu día en gominolas", "Une petite question à heures fixes empile votre journée en gelées"],
    "주 · 달 · 년 모아 보기": ["Week · month · year views", "週・月・年でまとめて見る", "按周·月·年查看", "Vista por semana · mes · año", "Vue semaine · mois · année"],
    "쌓인 젤리와 그래프로 내 시간을 돌아봐요": ["Look back on your time with stacks and graphs", "積もったゼリーとグラフで時間をふり返ります", "用堆起的果冻和图表回顾时间", "Repasa tu tiempo con pilas y gráficos", "Revoyez votre temps en piles et graphiques"],
    "광장과 7일째 선물": ["Plaza and 7th-day gift", "広場と7日目のプレゼント", "广场和第7天礼物", "Plaza y regalo del día 7", "Place et cadeau du 7e jour"],
    "친구와 함께하고, 한 주 리포트를 선물로 받아요": ["Do it with friends and get a weekly report as a gift", "友だちと一緒に、週のレポートをプレゼントで", "和朋友一起，每周报告作为礼物", "Con amigos, y un informe semanal de regalo", "Avec des amis, et un bilan hebdo en cadeau"],
    "광고 없이": ["No ads", "広告なし", "无广告", "Sin anuncios", "Sans pub"],
    "처음부터 끝까지 광고가 없어요": ["No ads, ever", "最初から最後まで広告なし", "从头到尾没有广告", "Sin anuncios, nunca", "Aucune pub, jamais"],
    "체험 중에 해지하면 결제되지 않아요": ["Cancel during the trial and you won't be charged", "体験中に解約すれば請求されません", "试用期内取消不会扣费", "Si cancelas durante la prueba, no se cobra", "Annulez pendant l'essai : rien n'est facturé"],
    "이용권으로 계속 기록할 수 있어요.": ["Keep logging with the Pass.", "利用券で記録を続けられます。", "开通会员即可继续记录。", "Sigue registrando con el Pase.", "Continuez à noter avec le Pass."],
    "지난 기록은 언제든 볼 수 있어요": ["Your past records are always yours to view", "これまでの記録はいつでも見られます", "过去的记录随时可以查看", "Tus registros siguen a la vista", "Vos anciens relevés restent visibles"],
    "1년": ["1 year", "1年", "1年", "1 año", "1 an"],
    "1달": ["1 month", "1か月", "1个月", "1 mes", "1 mois"],
    "2달치 아껴요": ["Save 2 months", "2か月分おトク", "省2个月", "Ahorra 2 meses", "2 mois offerts"],
    "한 달에 약 1,583원": ["about ₩1,583 a month", "月あたり約1,583ウォン", "每月约1,583韩元", "unos ₩1,583 al mes", "env. 1 583 ₩ par mois"],
    "매달 결제": ["Billed monthly", "毎月払い", "按月付费", "Pago mensual", "Facturé chaque mois"],
    "이용권 시작하기": ["Start the Pass", "利用券をはじめる", "开通会员", "Empezar el Pase", "Démarrer le Pass"],
    "이용권이 시작됐어요!": ["Your Pass has started!", "利用券がはじまりました！", "会员已开通！", "¡Tu Pase ha empezado!", "Votre Pass a commencé !"],
    "결제 승인을 기다리고 있어요": ["Waiting for payment approval", "支払いの承認を待っています", "正在等待付款确认", "Esperando la aprobación del pago", "En attente d'approbation du paiement"],
    "결제를 마치지 못했어요. 잠시 뒤에 다시 해 주세요": ["Payment didn't go through. Please try again soon", "支払いが完了しませんでした。少したってからもう一度どうぞ", "付款未完成，请稍后再试", "No se completó el pago. Inténtalo luego", "Le paiement n'a pas abouti. Réessayez plus tard"],
    "구매 복원": ["Restore purchases", "購入を復元", "恢复购买", "Restaurar compras", "Restaurer les achats"],
    "이용약관": ["Terms of Use", "利用規約", "使用条款", "Términos de uso", "Conditions d'utilisation"],
    "개인정보 처리방침": ["Privacy Policy", "プライバシーポリシー", "隐私政策", "Política de privacidad", "Politique de confidentialité"],
    "선물 코드가 있어요": ["I have a gift code", "ギフトコードがあります", "我有礼物码", "Tengo un código de regalo", "J'ai un code cadeau"],
    "선물 코드 8자리": ["8-character gift code", "8桁のギフトコード", "8位礼物码", "Código de 8 caracteres", "Code cadeau à 8 caractères"],
    "받기": ["Redeem", "受け取る", "领取", "Canjear", "Utiliser"],
    "구독 관리 · 해지": ["Manage · cancel subscription", "サブスクの管理・解約", "管理·取消订阅", "Gestionar · cancelar", "Gérer · résilier"],
    "이용권을 쓰고 있어요": ["You're using the Pass", "利用券を使っています", "你正在使用会员", "Estás usando el Pase", "Vous utilisez le Pass"],
    "무료 체험 중이에요": ["You're on the free trial", "無料体験中です", "正在免费试用", "Estás en la prueba gratis", "Vous êtes en essai gratuit"],
    "처음부터 함께해서 무료예요": ["Free for early users", "最初からのユーザーは無料", "老用户免费", "Gratis para los primeros usuarios", "Gratuit pour les premiers utilisateurs"],
    "처음부터 함께해 주셔서 고마워요.": ["Thanks for being here from the start.", "最初から使ってくれてありがとう。", "感谢你从一开始就陪伴我们。", "Gracias por estar desde el principio.", "Merci d'être là depuis le début."],
    "지금처럼 계속 무료로 기록해요": ["Keep recording for free, just like now", "これからも無料で記録できます", "你可以继续免费记录", "Sigue registrando gratis, como hasta ahora", "Continuez à enregistrer gratuitement, comme maintenant"],
    "선물 받은 이용권을 쓰고 있어요": ["You're using a gifted Pass", "プレゼントの利用券を使っています", "你正在使用收到的会员", "Estás usando un Pase regalado", "Vous utilisez un Pass offert"],
    "이용권은 아이폰 앱에서 시작할 수 있어요": ["You can start the Pass in the iPhone app", "利用券はiPhoneアプリではじめられます", "可以在iPhone应用中开通会员", "Puedes empezar el Pase en la app de iPhone", "Démarrez le Pass dans l'app iPhone"],
    "App Store에서 열기": ["Open in the App Store", "App Storeで開く", "在App Store打开", "Abrir en App Store", "Ouvrir dans l'App Store"],
    "이용권으로 계속 기록해요": ["Keep logging with the Pass", "利用券で記録を続けます", "开通会员继续记录", "Sigue registrando con el Pase", "Continuez avec le Pass"],
    "무료 체험 중": ["Free trial", "無料体験中", "免费试用中", "Prueba gratis", "Essai gratuit"],
    "1년 이용권 선물하기": ["Gift a 1-year Pass", "1年利用券をプレゼント", "赠送1年会员", "Regala un Pase de 1 año", "Offrir un Pass 1 an"],
    "써 보니 좋았다면, 친구에게 1년을 선물해요": ["Loved it? Give a friend a year", "使ってよかったら、友だちに1年をプレゼント", "用着不错的话，送朋友一年吧", "¿Te gustó? Regala un año a un amigo", "Vous aimez ? Offrez un an à un ami"],
    "하루젤리 1년 이용권": ["HaruJelly 1-year Pass", "ハルゼリー1年利用券", "哈鲁果冻1年会员", "Pase HaruJelly de 1 año", "Pass HaruJelly 1 an"],
    "구매하면 선물 링크가 생겨요. 카톡이나 문자로 보내면, 친구가 받은 날부터 1년 동안 하루젤리를 쓸 수 있어요.": ["Buying makes a gift link. Send it by message, and your friend can use HaruJelly for a year from the day they accept it.", "購入するとギフトリンクができます。メッセージで送ると、友だちは受け取った日から1年間ハルゼリーを使えます。", "购买后会生成礼物链接。用消息发给朋友，朋友从领取当天起可使用哈鲁果冻1年。", "Al comprar se crea un enlace de regalo. Envíalo por mensaje y tu amigo podrá usar HaruJelly durante un año desde que lo acepte.", "L'achat crée un lien cadeau. Envoyez-le par message : votre ami pourra utiliser HaruJelly pendant un an à partir du jour où il l'accepte."],
    "구매하면 선물 링크가 생겨요. 카톡이나 문자로 보내면, 친구가 받은 날부터 1달 동안 하루젤리를 쓸 수 있어요.": ["Buying makes a gift link. Send it by message, and your friend can use HaruJelly for a month from the day they accept it.", "購入するとギフトリンクができます。メッセージで送ると、友だちは受け取った日から1か月間ハルゼリーを使えます。", "购买后会生成礼物链接。用消息发给朋友，朋友从领取当天起可使用哈鲁果冻1个月。", "Al comprar se crea un enlace de regalo. Envíalo por mensaje y tu amigo podrá usar HaruJelly durante un mes desde que lo acepte.", "L'achat crée un lien cadeau. Envoyez-le par message : votre ami pourra utiliser HaruJelly pendant un mois à partir du jour où il l'accepte."],
    "구매를 마치지 못했어요. 잠시 뒤에 다시 해 주세요": ["Couldn't finish the purchase. Please try again soon", "購入を完了できませんでした。少したってからもう一度どうぞ", "购买未完成，请稍后再试", "No se pudo completar la compra. Inténtalo de nuevo pronto", "Achat non finalisé. Réessayez dans un instant"],
    "선물 링크를 보내 주세요": ["Send the gift link", "ギフトリンクを送ってください", "请发送礼物链接", "Envía el enlace de regalo", "Envoyez le lien cadeau"],
    "친구가 링크를 눌러 받으면 그날부터 1년 동안 하루젤리를 쓸 수 있어요. 링크는 한 번만 쓸 수 있어요.": ["When your friend opens the link and accepts, HaruJelly is theirs for a year from that day. The link works only once.", "友だちがリンクを開いて受け取ると、その日から1年間ハルゼリーを使えます。リンクは1回だけ使えます。", "朋友点开链接领取后，从当天起可使用哈鲁果冻1年。链接只能用一次。", "Cuando tu amigo abra el enlace y lo acepte, tendrá HaruJelly durante un año desde ese día. El enlace solo vale una vez.", "Quand votre ami ouvre le lien et l'accepte, HaruJelly est à lui pendant un an à partir de ce jour. Le lien ne sert qu'une fois."],
    "친구가 링크를 눌러 받으면 그날부터 1달 동안 하루젤리를 쓸 수 있어요. 링크는 한 번만 쓸 수 있어요.": ["When your friend opens the link and accepts, HaruJelly is theirs for a month from that day. The link works only once.", "友だちがリンクを開いて受け取ると、その日から1か月間ハルゼリーを使えます。リンクは1回だけ使えます。", "朋友点开链接领取后，从当天起可使用哈鲁果冻1个月。链接只能用一次。", "Cuando tu amigo abra el enlace y lo acepte, tendrá HaruJelly durante un mes desde ese día. El enlace solo vale una vez.", "Quand votre ami ouvre le lien et l'accepte, HaruJelly est à lui pendant un mois à partir de ce jour. Le lien ne sert qu'une fois."],
    "연습 결제로 만든 선물이라 하루만 쓸 수 있어요.": ["This gift came from a test purchase, so it lasts one day.", "テスト購入で作ったギフトなので1日だけ使えます。", "这是测试购买生成的礼物，只能用一天。", "Este regalo viene de una compra de prueba y dura un día.", "Ce cadeau vient d'un achat test et dure un jour."],
    "선물을 준비하고 있어요": ["Getting your gift ready", "プレゼントを準備しています", "正在准备礼物", "Preparando tu regalo", "Préparation du cadeau"],
    "구매한 선물은 그대로 있어요": ["Your purchased gift is safe", "購入したギフトはそのまま残っています", "已购买的礼物还在", "Tu regalo comprado está a salvo", "Votre cadeau acheté est conservé"],
    "선물 링크를 아직 못 만들었어요. 다시 눌러 주세요": ["The gift link isn't ready yet. Please tap again", "ギフトリンクがまだ作れていません。もう一度押してください", "礼物链接还没生成，请再点一次", "El enlace de regalo aún no está listo. Toca otra vez", "Le lien cadeau n'est pas encore prêt. Touchez à nouveau"],
    "선물 링크 만들기": ["Make the gift link", "ギフトリンクを作る", "生成礼物链接", "Crear el enlace de regalo", "Créer le lien cadeau"],
    "선물 링크로 오셨나요?": ["Did you come from a gift link?", "ギフトリンクから来ましたか？", "是从礼物链接来的吗？", "¿Vienes de un enlace de regalo?", "Vous venez d'un lien cadeau ?"],
    "받은 선물을 바로 넣어 드릴게요": ["We'll add your gift right away", "受け取ったギフトをすぐに入れます", "马上为你添加收到的礼物", "Añadimos tu regalo enseguida", "Nous ajoutons votre cadeau tout de suite"],
    "받은 선물 링크를 한 번 더 눌러 주세요": ["Please tap the gift link you received once more", "受け取ったギフトリンクをもう一度押してください", "请再点一次收到的礼物链接", "Toca otra vez el enlace de regalo que recibiste", "Touchez encore une fois le lien cadeau reçu"],
    "보낸 선물": ["Sent gifts", "送ったプレゼント", "已送出的礼物", "Regalos enviados", "Cadeaux envoyés"],
    "링크 다시 보내기": ["Send link again", "リンクをもう一度送る", "重新发送链接", "Reenviar enlace", "Renvoyer le lien"],
    "하루젤리가 없다면 먼저 받아 주세요": ["If you don't have HaruJelly yet, get it first", "ハルゼリーがなければ、先に入手してください", "还没有哈鲁果冻的话，请先下载", "Si aún no tienes HaruJelly, descárgala primero", "Si vous n'avez pas HaruJelly, installez-la d'abord"],
    "앱을 받았다면 눌러 주세요": ["Once you have the app, tap here", "アプリを入手したら押してください", "下载好应用后请点这里", "Cuando tengas la app, toca aquí", "Une fois l'app installée, touchez ici"],
    "받을 친구": ["For", "贈る相手", "送给", "Para", "Pour"],
    "이름이나 아이디 (안 써도 돼요)": ["Name or ID (optional)", "名前かID（なくてもOK）", "名字或ID（可不填）", "Nombre o ID (opcional)", "Nom ou ID (facultatif)"],
    "한마디": ["Message", "ひとこと", "留言", "Mensaje", "Message"],
    "같이 젤리 쌓아요!": ["Let's stack jellies together!", "一緒にゼリーを積もう！", "一起堆果冻吧！", "¡Apilemos gominolas juntos!", "Empilons des gelées ensemble !"],
    "결제하면 선물 코드가 생겨요. 친구가 코드를 받은 날부터 1년 동안 하루젤리를 쓸 수 있어요.": ["After payment you get a gift code. Your friend can use HaruJelly for a year from the day they redeem it.", "支払うとギフトコードができます。友だちは受け取った日から1年間ハルゼリーを使えます。", "付款后会生成礼物码。朋友从领取当天起可使用一年。", "Tras pagar recibes un código. Tu amigo podrá usar HaruJelly un año desde que lo canjee.", "Après paiement, vous recevez un code. Votre ami profite de HaruJelly pendant un an dès qu'il l'utilise."],
    "선물이 준비됐어요": ["Your gift is ready", "プレゼントの準備ができました", "礼物准备好了", "Tu regalo está listo", "Votre cadeau est prêt"],
    "링크를 보내면 바로 받을 수 있어요": ["Send the link and they can redeem it right away", "リンクを送ればすぐ受け取れます", "发送链接即可马上领取", "Envía el enlace y podrá canjearlo", "Envoyez le lien pour qu’il l’utilise tout de suite"],
    "카톡·문자로 보내기": ["Send by message", "トーク・SMSで送る", "通过消息发送", "Enviar por mensaje", "Envoyer par message"],
    "링크를 복사했어요": ["Link copied", "リンクをコピーしました", "已复制链接", "Enlace copiado", "Lien copié"],
    "코드는 한 번만 쓸 수 있어요. 받은 날부터 1년 동안 하루젤리를 쓸 수 있어요.": ["The code works once. HaruJelly is theirs for a year from that day.", "コードは1回だけ使えます。受け取った日から1年間使えます。", "礼物码只能用一次。从领取当天起可用一年。", "El código vale una vez. Un año de HaruJelly desde ese día.", "Le code ne sert qu'une fois. Un an de HaruJelly à partir de ce jour."],
    "선물 코드를 만들고 있어요": ["Making your gift code", "ギフトコードを作っています", "正在生成礼物码", "Creando el código", "Création du code cadeau"],
    "결제는 됐어요": ["Payment done", "支払いは完了しました", "付款已完成", "Pago hecho", "Paiement effectué"],
    "선물 코드를 못 만들었어요. 인터넷을 확인하고 다시 눌러 주세요": ["Couldn't make the gift code. Check your connection and tap again", "ギフトコードを作れませんでした。ネットを確認してもう一度押してください", "礼物码生成失败，请检查网络后再点一次", "No se pudo crear el código. Revisa la conexión y toca de nuevo", "Code non créé. Vérifiez la connexion et réessayez"],
    "다시 만들기": ["Try again", "もう一度作る", "重新生成", "Reintentar", "Réessayer"],
    "선물을 열고 있어요": ["Opening your gift", "プレゼントを開けています", "正在打开礼物", "Abriendo tu regalo", "Ouverture du cadeau"],
    "선물을 찾지 못했어요": ["Couldn't find the gift", "プレゼントが見つかりません", "找不到礼物", "No encontramos el regalo", "Cadeau introuvable"],
    "링크가 맞는지 보낸 친구에게 확인해 주세요": ["Please check the link with the friend who sent it", "送ってくれた友だちにリンクを確かめてください", "请向送礼的朋友确认链接", "Confirma el enlace con quien te lo envió", "Vérifiez le lien avec la personne qui l’a envoyé"],
    "이미 받은 선물이에요": ["This gift was already redeemed", "すでに受け取ったプレゼントです", "这个礼物已被领取", "Este regalo ya se canjeó", "Ce cadeau a déjà été utilisé"],
    "선물 코드는 한 번만 쓸 수 있어요": ["A gift code works only once", "ギフトコードは1回だけ使えます", "礼物码只能用一次", "El código solo vale una vez", "Un code ne sert qu'une fois"],
    "선물을 받았어요!": ["Gift redeemed!", "プレゼントを受け取りました！", "已领取礼物！", "¡Regalo canjeado!", "Cadeau reçu !"],
    "젤리 쌓으러 가기": ["Start stacking", "ゼリーを積みに行く", "去堆果冻", "A apilar", "Commencer"],
    "1년 이용권을": ["gave you a 1-year Pass", "1年利用券を", "送你1年会员", "te regaló un Pase de 1 año", "vous offre un Pass 1 an"],
    "선물했어요": ["", "プレゼントしました", "", "", ""],
    "받은 날부터 1년 동안 하루젤리를 쓸 수 있어요": ["Use HaruJelly for a year from today", "受け取った日から1年間ハルゼリーを使えます", "从领取当天起可用一年", "Usa HaruJelly un año desde hoy", "Profitez de HaruJelly un an dès aujourd'hui"],
    "선물 받기": ["Redeem gift", "プレゼントを受け取る", "领取礼物", "Canjear regalo", "Utiliser le cadeau"],
    "받지 못했어요. 잠시 뒤에 다시 해 주세요": ["Couldn't redeem. Please try again soon", "受け取れませんでした。少したってからもう一度どうぞ", "领取失败，请稍后再试", "No se pudo canjear. Inténtalo luego", "Échec. Réessayez plus tard"],
    "하루젤리 앱을 열고 설정 › 하루젤리 이용권 › 「선물 코드가 있어요」에 이 코드를 넣어 주세요": ["Open the HaruJelly app, go to Settings › HaruJelly Pass › \"I have a gift code\", and enter this code", "ハルゼリーアプリの設定 › ハルゼリー利用券 ›「ギフトコードがあります」にこのコードを入れてください", "打开应用，在 设置 › 哈鲁果冻会员 ›「我有礼物码」中输入此码", "Abre la app: Ajustes › Pase HaruJelly › «Tengo un código de regalo» e introduce este código", "Ouvrez l'app : Réglages › Pass HaruJelly › « J'ai un code cadeau » et saisissez ce code"],
    "App Store에서 하루젤리 받기": ["Get HaruJelly on the App Store", "App Storeでハルゼリーを入手", "在App Store下载", "Descarga HaruJelly en App Store", "Télécharger HaruJelly sur l'App Store"],
  };

  function tr(s) { var v = D[s]; return v ? v[L] : s; }
  var MONTHS = {
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
    fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
  };
  var MONTHL = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
  };
  function md(m, d) { // month + day
    m = +m; d = +d;
    if (lang === 'ja') return m + '月' + d + '日';
    if (lang === 'zh') return m + '月' + d + '日';
    if (lang === 'en') return MONTHS.en[m - 1] + ' ' + d;
    return d + ' ' + MONTHS[lang][m - 1];
  }
  function wd(k) { return k === '일' ? ['Sun', '日', '周日', 'dom', 'dim'][L] : tr(k); }
  function mdw(m, d, w) {
    if (lang === 'ja') return md(m, d) + '（' + wd(w) + '）';
    if (lang === 'zh') return md(m, d) + ' ' + wd(w);
    if (lang === 'en') return wd(w) + ', ' + md(m, d);
    return wd(w) + ' ' + md(m, d);
  }
  function month(m) { m = +m; return (lang === 'ja' || lang === 'zh') ? m + '月' : (lang === 'en' ? MONTHL.en[m - 1] : MONTHL[lang][m - 1]); }
  function hm(ampm, h, mi) { // 오전/오후 h:mm → local style
    h = +h % 12; if (ampm === '오후') h += 12;
    if (lang === 'en') { var hh = h % 12 || 12; return hh + ':' + mi + ' ' + (h < 12 ? 'AM' : 'PM'); }
    return h + ':' + mi;
  }
  // when activity names are words (Korean defaults), translate them; user-made names stay as typed
  function A(x) { return T(x); }
  // English reads better with a verb: "Still working?" rather than "Still on Work?"
  var ING = { '업무': 'working', '운동': 'exercising', '독서': 'reading', '식사': 'eating', '집안일': 'doing chores', '친구': 'with friends', '사교': 'with friends', 'SNS': 'on social media', '공부': 'studying', '수면': 'sleeping' };
  function ing(ko) { return ING[ko] || ('on ' + A(ko)); }

  var P = [
    [/^(\d+)일 연속$/, function (m) { return [m[1] + ' days in a row', m[1] + '日連続', '连续' + m[1] + '天', m[1] + ' días seguidos', m[1] + ' jours d’affilée'][L]; }],
    [/^고른 젤리 「(.+)」[을를] (\d+(?:\.\d+)?)시간 채웠어요\. 마음먹은 대로 했네요!$/, function (m) { var a = A(m[1]), h = m[2]; return ['You filled ' + h + ' h of ' + a + ', the jelly you picked. Just as you meant to!', '選んだ「' + a + '」を' + h + '時間積みました。決めたとおりですね！', '你选的「' + a + '」填了' + h + '小时，说到做到！', 'Llenaste ' + h + ' h de ' + a + ', la gelatina que elegiste. ¡Tal como querías!', h + ' h de ' + a + ', la gelée choisie. Comme prévu !'][L]; }],
    [/^평소보다 「(.+)」[을를] (\d+(?:\.\d+)?)시간 더 했어요\. 멋져요!$/, function (m) { var a = A(m[1]), h = m[2]; return [h + ' h more ' + a + ' than usual. Nice!', 'いつもより「' + a + '」が' + h + '時間多めでした。すてき！', '「' + a + '」比平时多了' + h + '小时，真棒！', h + ' h más de ' + a + ' que de costumbre. ¡Genial!', h + ' h de ' + a + ' en plus que d’habitude. Bravo !'][L]; }],
    [/^평소보다 (\d+(?:\.\d+)?)시간 더 채웠어요\. 알찬 하루였어요\.$/, function (m) { var h = m[1]; return [h + ' h more than usual. A full day.', 'いつもより' + h + '時間多く積みました。充実した一日でした。', '比平时多填了' + h + '小时，充实的一天。', h + ' h más que de costumbre. Un día completo.', h + ' h de plus que d’habitude. Une journée bien remplie.'][L]; }],
    [/^지난번보다 「(.+)」[이가] (.+) 늘었어요$/, function (m) { var a = A(m[1]), d = T(m[2]); return [a + ' is up ' + d + ' from last time', '前回より「' + a + '」が' + d + '増えました', '「' + a + '」比上次多了' + d, a + ' subió ' + d + ' respecto a la vez anterior', a + ' : ' + d + ' de plus que la dernière fois'][L]; }],
    [/^(\d+\.\d+)시간$/, function (m) { return m[1] + [' h', '時間', '小时', ' h', ' h'][L]; }],
    [/^(\d+)월 (\d+)일 (.)(?:요일)?$/, function (m) { return mdw(m[1], m[2], m[3]); }],
    [/^(\d+)월 (\d+)일$/, function (m) { return md(m[1], m[2]); }],
    [/^(\d+)월 (\d+)일 – (?:(\d+)월 )?(\d+)일$/, function (m) { return md(m[1], m[2]) + ' – ' + (m[3] ? md(m[3], m[4]) : ((lang === 'ja' || lang === 'zh') ? m[4] + '日' : (lang === 'en' ? m[4] : md(m[1], m[4])))); }],
    [/^(\d{4})년 (\d+)월$/, function (m) { return (lang === 'ja' || lang === 'zh') ? m[1] + '年' + (+m[2]) + '月' : month(m[2]) + ' ' + m[1]; }],
    [/^(\d{4})년$/, function (m) { return (lang === 'ja' || lang === 'zh') ? m[1] + '年' : m[1]; }],
    [/^(\d+)월$/, function (m) { return month(m[1]); }],
    [/^(오전|오후) (\d+):(\d+)$/, function (m) { return hm(m[1], m[2], m[3]); }],
    [/^(?:(\d+)시간)? ?(?:(\d+)분)?$/, function (m) { if (!m[1] && !m[2]) return null; var h = m[1] || '', n = m[2] || ''; return [(h ? h + ' h' : '') + (h && n ? ' ' : '') + (n ? n + ' min' : ''), (h ? h + '時間' : '') + (n ? n + '分' : ''), (h ? h + '小时' : '') + (n ? n + '分钟' : ''), (h ? h + ' h' : '') + (h && n ? ' ' : '') + (n ? n + ' min' : ''), (h ? h + ' h' : '') + (h && n ? ' ' : '') + (n ? n + ' min' : '')][L]; }],
    [/^(\d+)일$/, function (m) { return [m[1] + (m[1] === '1' ? ' day' : ' days'), m[1] + '日', m[1] + '天', m[1] + (m[1] === '1' ? ' día' : ' días'), m[1] + (m[1] === '1' ? ' jour' : ' jours')][L]; }],
    [/^기록 안 됨 (.+)$/, function (m) { return ['Not logged', '未記録', '未记录', 'Sin registro', 'Non noté'][L] + ' ' + m[1]; }],
    [/^(\d+)칸 한 번에 채우기$/, function (m) { return ['Fill ' + m[1] + ' at once', m[1] + 'マスまとめて埋める', '一次填满' + m[1] + '格', 'Llenar ' + m[1] + ' a la vez', 'Remplir ' + m[1] + ' d\'un coup'][L]; }],
    [/^(\d+)칸 남음$/, function (m) { return [m[1] + ' left', 'のこり' + m[1], '还剩' + m[1] + '格', 'quedan ' + m[1], 'encore ' + m[1]][L]; }],
    [/^빈칸 (\d+)개 채우기$/, function (m) { return ['Fill ' + m[1] + ' empty', '空き' + m[1] + '個をうめる', '填' + m[1] + '个空格', 'Llenar ' + m[1] + ' huecos', 'Remplir ' + m[1] + ' cases'][L]; }],
    [/^다음 질문은 (.+)$/, function (m) { return ['Next question at ', '次の質問は', '下次提问 ', 'Próxima pregunta: ', 'Prochaine question à '][L] + A(m[1]); }],
    [/^다음 기록 (.+)$/, function (m) { return ['Next at ', '次は', '下次 ', 'Siguiente: ', 'Prochaine à '][L] + A(m[1]); }],
    [/^아직 (.+) 중이에요\?$/, function (m) { var a = A(m[1]); return ['Still ' + ing(m[1]) + '?', 'まだ' + a + '中？', '还在' + a + '吗？', '¿Sigues con ' + a + '?', 'Toujours : ' + a + ' ?'][L]; }],
    [/^네, 계속 (.+) 중$/, function (m) { var a = A(m[1]); return ['Yes, still ' + (ING[m[1]] || a), 'はい、' + a + '続行中', '是的，还在' + a, 'Sí, sigo con ' + a, 'Oui, toujours ' + a][L]; }],
    [/^(.+) 중$/, function (m) { var a = A(m[1]); return [(ING[m[1]] ? ING[m[1]][0].toUpperCase() + ING[m[1]].slice(1) : a), a + '中', a + '中', a, a][L]; }],
    [/^(.+) 젤리 채웠어요$/, function (m) { var a = A(m[1]); return [a + ' jelly added', a + 'ゼリーを積みました', '已堆上' + a + '果冻', 'Gelatina de ' + a + ' añadida', 'Gelée ' + a + ' ajoutée'][L]; }],
    [/^(.+) 칸에 채워져요$/, function (m) { return ['Fills ', '', '填入 ', 'Se llena ', 'Remplit '][L] + m[1] + ['', ' をうめます', '', '', ''][L]; }],
    [/^지금 (\d+)시 (\d+)분$/, function (m) { return tr('지금') + ' ' + m[1] + ':' + ('0' + m[2]).slice(-2); }],
    [/^(.+) 중 · (.+)부터$/, function (m) { var a = A(m[1]); return [a + ' · since ', a + '中 · ', a + ' · 从', a + ' · desde las ', a + ' · depuis '][L] + A(m[2]) + ['', 'から', '开始', '', ''][L]; }],
    [/^(.+) 단위$/, function (m) { return ['Every ', '', '每', 'Cada ', 'Toutes les '][L] + tr(m[1]) + ['', 'ごと', '', '', ''][L]; }],
    [/^(.+) · 오늘 마무리$/, function (m) { return A(m[1]) + ' · ' + ["Today's wrap-up", '今日のまとめ', '今日总结', 'Resumen del día', 'Bilan du jour'][L]; }],
    [/^(.+) (\d+(?:\.\d+)?)시간, 잘했어요!$/, function (m) { var a = A(m[1]); return [m[2] + 'h of ' + a + '. Well done!', a + ' ' + m[2] + '時間、よくできました！', a + ' ' + m[2] + '小时，做得好！', a + ': ' + m[2] + ' h. ¡Bien hecho!', a + ' : ' + m[2] + ' h. Bravo !'][L]; }],
    [/^([\s\S]*?) ?(\S+)부터 (\S+)까지 (.+)에 가장 길게 몰입했어요\.$/, function (m) {
      var a = A(m[4]), pre = m[1] ? T(m[1]) + ' ' : '';
      return pre + ['Your longest focus was ' + a + ', ' + m[2] + '–' + m[3] + '.', m[2] + '〜' + m[3] + 'の' + a + 'にいちばん長く集中しました。', m[2] + '到' + m[3] + '专注' + a + '最久。', 'Tu mayor enfoque: ' + a + ', de ' + m[2] + ' a ' + m[3] + '.', 'Votre plus long focus : ' + a + ', de ' + m[2] + ' à ' + m[3] + '.'][L];
    }],
    [/^(.+) (\d+(?:\.\d+)?)시간$/, function (m) { return A(m[1]) + ' ' + m[2] + tr('시간'); }],
    [/^(.+) 보기$/, function (m) { return ['View ', '', '查看', 'Ver ', 'Voir '][L] + tr(m[1]) + ['', 'を見る', '', '', ''][L]; }],
    [/^(.+) 지우기$/, function (m) { return tr('지우기') + ' ' + A(m[1]); }],
    [/^(.+) 친구 끊기$/, function (m) { return ['Unfriend ', m[1] + ' さんとの友だちをやめる', '删除好友 ', 'Quitar a ', 'Retirer '][L] + (L === 1 ? '' : m[1]); }],
    [/^(.+) 응원하기$/, function (m) { return ['Cheer ', m[1] + ' さんを応援', '给' + m[1] + '加油', 'Animar a ', 'Encourager '][L] + (L === 1 || L === 2 ? '' : m[1]); }],
    [/^(.+)님이 응원했어요!$/, function (m) { return [m[1] + ' cheered you on!', m[1] + ' さんが応援してくれました！', m[1] + ' 为你加油了！', '¡' + m[1] + ' te animó!', m[1] + ' vous encourage !'][L]; }],
    [/^(.+)님과 친구가 됐어요$/, function (m) { return ["You're now friends with " + m[1], m[1] + ' さんと友だちになりました', '你和 ' + m[1] + ' 成为好友了', 'Ahora eres amigo de ' + m[1], 'Vous êtes maintenant ami avec ' + m[1]][L]; }],
    [/^(.+)님에게 응원을 보냈어요$/, function (m) { return ['Cheer sent to ' + m[1], m[1] + ' さんに応援を送りました', '已给 ' + m[1] + ' 加油', 'Ánimo enviado a ' + m[1], 'Encouragement envoyé à ' + m[1]][L]; }],
    [/^(.+) 아이디를 불러왔어요$/, function (m) { return ['Restored ID ' + m[1], 'ID ' + m[1] + ' を読み込みました', '已恢复 ID ' + m[1], 'ID ' + m[1] + ' recuperado', 'ID ' + m[1] + ' restauré'][L]; }],
    [/^(.+)님에게 친구 요청을 보냈어요$/, function (m) { return ['Friend request sent to ' + m[1], m[1] + ' さんに友だちリクエストを送りました', '已向 ' + m[1] + ' 发送好友请求', 'Solicitud enviada a ' + m[1], 'Demande envoyée à ' + m[1]][L]; }],
    [/^(.+)님이 친구 요청을 보냈어요$/, function (m) { return [m[1] + ' sent you a friend request', m[1] + ' さんから友だちリクエストが届きました', m[1] + ' 向你发来好友请求', m[1] + ' te envió una solicitud', m[1] + ' vous a envoyé une demande'][L]; }],
    [/^(.+)님과 친구가 됐어요!$/, function (m) { return ["You're now friends with " + m[1] + '!', m[1] + ' さんと友だちになりました！', '你和 ' + m[1] + ' 成为好友了！', '¡Ahora eres amigo de ' + m[1] + '!', 'Vous êtes maintenant ami avec ' + m[1] + ' !'][L]; }],
    [/^(.+) 찔러보기$/, function (m) { return ['Poke ', m[1] + ' さんをつつく', '戳一下 ', 'Tocar a ', 'Pousser '][L] + (L === 1 ? '' : m[1]); }],
    [/^하루젤리 광장에서 같이 해요! 내 아이디는 (.+)예요\. 이 링크는 한 명만, 7일 동안 쓸 수 있어요\.$/, function (m) {
      return ['Join me in the Haru Jelly Plaza! My ID is ' + m[1] + '. This link works for one person, for 7 days.', 'ハルゼリーの広場で一緒にやろう！私のIDは ' + m[1] + ' です。このリンクは1人だけ、7日間使えます。', '来哈鲁果冻广场一起吧！我的 ID 是 ' + m[1] + '。此链接仅限一人、7 天内使用。', '¡Únete a mí en la plaza de Haru Jelly! Mi ID es ' + m[1] + '. Este enlace sirve para una persona, durante 7 días.', 'Rejoins-moi sur la place de Haru Jelly ! Mon ID est ' + m[1] + '. Ce lien fonctionne pour une personne, pendant 7 jours.'][L];
    }],
    [/^초대 링크: ([\s\S]+)$/, function (m) { return ['Invite link: ', '招待リンク：', '邀请链接：', 'Enlace de invitación: ', "Lien d'invitation : "][L] + m[1]; }],
    [/^복구 코드: ([\s\S]+)$/, function (m) { return tr('복구 코드') + ': ' + m[1]; }],
    [/^하루젤리에서 같이 해요! 같은 걸 하고 있으면 내 젤리 옆에서 같이 뛰어요\. 내 아이디: ([\s\S]+)$/, function (m) {
      return ["Join me on Haru Jelly! When we're doing the same thing, your jelly hops next to mine. My ID: ", 'ハルゼリーで一緒にやろう！同じことをしていると、私のゼリーの横で一緒に跳ねるよ。私のID：', '一起来用哈鲁果冻吧！我们做同一件事时，你的果冻会在我的旁边一起蹦跳。我的 ID：', '¡Únete a Haru Jelly! Cuando hacemos lo mismo, tu gelatina salta junto a la mía. Mi ID: ', "Rejoins-moi sur Haru Jelly ! Quand on fait la même chose, ta gelée sautille à côté de la mienne. Mon ID : "][L] + m[1];
    }],
    [/^(\d+)주$/, function (m) { return ['W' + m[1], '第' + m[1] + '週', '第' + m[1] + '周', 'S' + m[1], 'S' + m[1]][L]; }],
    [/^「(.+)」는 아직 광장에 없어요$/, function (m) { return ['"' + m[1] + '" isn\'t in the Plaza yet', '「' + m[1] + '」はまだ広場にいません', '「' + m[1] + '」还不在广场上', '«' + m[1] + '» aún no está en la plaza', '« ' + m[1] + ' » n\'est pas encore sur la place'][L]; }],
    [/^(.+)님을 툭 찔러봤어요$/, function (m) { return ['You poked ' + m[1], m[1] + 'さんをつつきました', '你戳了' + m[1] + '一下', 'Tocaste a ' + m[1], 'Vous avez poussé ' + m[1]][L]; }],
    [/^(.+)님이 툭 찔러봤어요$/, function (m) { return [m[1] + ' poked you', m[1] + 'さんがつつきました', m[1] + '戳了你一下', m[1] + ' te tocó', m[1] + ' vous a poussé'][L]; }],
    [/^받은 날부터 1달 동안 하루젤리를 쓸 수 있어요$/, function () { return ['Use HaruJelly for a month from today', '受け取った日から1か月使えます', '从领取当天起可用一个月', 'Usa HaruJelly un mes desde hoy', "Profitez de HaruJelly un mois dès aujourd'hui"][L]; }],
    [/^(.+)님이 1달 이용권을$/, function (m) { return [m[1] + ' gave you a 1-month Pass', m[1] + 'さんが1か月利用券を', m[1] + '送你1个月会员', m[1] + ' te regaló un Pase de 1 mes', m[1] + ' vous offre un Pass 1 mois'][L]; }],
    [/^(.+)님이 1년 이용권을$/, function (m) { return [m[1] + ' gave you a 1-year Pass', m[1] + 'さんが1年利用券を', m[1] + '送你1年会员', m[1] + ' te regaló un Pase de 1 año', m[1] + ' vous offre un Pass 1 an'][L]; }],
    [/^(.+)님에게 링크를 보내면 바로 받을 수 있어요$/, function (m) { return ['Send ' + m[1] + ' the link to redeem it right away', m[1] + 'さんにリンクを送ればすぐ受け取れます', '把链接发给' + m[1] + '即可马上领取', 'Envía el enlace a ' + m[1] + ' para canjearlo', 'Envoyez le lien à ' + m[1]][L]; }],
    [/^(\S+) 구매하기$/, function (m) { return ['Buy for ' + m[1], m[1] + 'で購入', m[1] + ' 购买', 'Comprar por ' + m[1], 'Acheter pour ' + m[1]][L]; }],
    [/^(.+)님에게 선물 링크를 보내 주세요$/, function (m) { return ['Send ' + m[1] + ' the gift link', m[1] + 'さんにギフトリンクを送ってください', '请把礼物链接发给' + m[1], 'Envía el enlace de regalo a ' + m[1], 'Envoyez le lien cadeau à ' + m[1]][L]; }],
    [/^안 열리면 코드 복사하기 · (\S+)$/, function (m) { return ['If it does not open, copy the code · ' + m[1], '開かないときはコードをコピー · ' + m[1], '打不开时复制礼物码 · ' + m[1], 'Si no se abre, copia el código · ' + m[1], 'Si rien ne s\'ouvre, copiez le code · ' + m[1]][L]; }],
    [/^(\d+)일 무료 체험 시작$/, function (m) { return ['Start ' + m[1] + '-day free trial', m[1] + '日間の無料体験をはじめる', '开始' + m[1] + '天免费试用', 'Empezar prueba de ' + m[1] + ' días', 'Essai gratuit de ' + m[1] + ' jours'][L]; }],
    [/^(\d+)일 무료 체험$/, function (m) { return [m[1] + '-day free trial', m[1] + '日間無料体験', m[1] + '天免费试用', 'Prueba de ' + m[1] + ' días', 'Essai de ' + m[1] + ' jours'][L]; }],
    [/^처음 (\d+)일은 무료예요\.$/, function (m) { return ['The first ' + m[1] + ' days are free.', '最初の' + m[1] + '日間は無料です。', '前' + m[1] + '天免费。', 'Los primeros ' + m[1] + ' días son gratis.', 'Les ' + m[1] + ' premiers jours sont gratuits.'][L]; }],
    [/^(?:(\d+)일 무료 체험이 끝나면 )?(1년|1달)마다 (\S+)이 자동으로 결제돼요\. 체험이나 구독이 끝나기 24시간 전까지 해지하지 않으면 자동으로 이어져요\. 해지는 아이폰 설정 › 내 이름 › 구독에서 언제든 할 수 있어요\.$/, function (m) {
      var y = m[2] === '1년', d = m[1], pr = m[3];
      return [
        (d ? 'After the ' + d + '-day free trial, ' : '') + pr + ' is charged every ' + (y ? 'year' : 'month') + ' automatically. It renews unless you cancel at least 24 hours before the trial or period ends. Cancel anytime in iPhone Settings › your name › Subscriptions.',
        (d ? d + '日間の無料体験のあと、' : '') + (y ? '1年' : '1か月') + 'ごとに' + pr + 'が自動で請求されます。体験や期間が終わる24時間前までに解約しないと自動で更新されます。解約はiPhoneの設定 › 自分の名前 › サブスクリプションからいつでもできます。',
        (d ? d + '天免费试用结束后，' : '') + '每' + (y ? '年' : '月') + '自动扣费' + pr + '。如未在试用或订阅期结束前24小时取消，将自动续订。可随时在 iPhone 设置 › 你的名字 › 订阅 中取消。',
        (d ? 'Tras la prueba gratis de ' + d + ' días, ' : '') + 'se cobran ' + pr + ' cada ' + (y ? 'año' : 'mes') + ' automáticamente. Se renueva salvo que canceles al menos 24 horas antes del fin del periodo. Cancela cuando quieras en Ajustes › tu nombre › Suscripciones.',
        (d ? 'Après l\'essai gratuit de ' + d + ' jours, ' : '') + pr + ' est prélevé chaque ' + (y ? 'année' : 'mois') + ' automatiquement. Renouvellement sauf résiliation au moins 24 h avant la fin. Résiliez à tout moment dans Réglages › votre nom › Abonnements.'][L]; }],
    [/^(\d{4})년 (\d+)월 (\d+)일(까지 하루젤리를 쓸 수 있어요|까지|에 첫 결제가 돼요)$/, function (m) {
      var dt = (lang === 'ja' || lang === 'zh') ? m[1] + '年' + (+m[2]) + '月' + (+m[3]) + '日' : md(m[2], m[3]) + ', ' + m[1];
      var k = m[4] === '까지' ? 0 : m[4] === '에 첫 결제가 돼요' ? 1 : 2;
      return [[ 'Until ' + dt, 'First charge on ' + dt, 'Yours until ' + dt ],[ dt + 'まで', dt + 'に初回のお支払い', dt + 'まで使えます' ],[ '至' + dt, dt + '首次扣费', '可用至' + dt ],[ 'Hasta el ' + dt, 'Primer cobro el ' + dt, 'Tuyo hasta el ' + dt ],[ "Jusqu'au " + dt, 'Premier paiement le ' + dt, "À vous jusqu'au " + dt ]][L][k]; }],
    [/^(사용 중|무료 체험 중) · (\d{4})년 (\d+)월 (\d+)일까지$/, function (m) { var dt = (lang === 'ja' || lang === 'zh') ? m[2] + '年' + (+m[3]) + '月' + (+m[4]) + '日' : md(m[3], m[4]); return tr(m[1] === '사용 중' ? '이용권을 쓰고 있어요' : '무료 체험 중') .replace(/^You're using the Pass$/, 'Active') + ' · ' + [ 'until ' + dt, dt + 'まで', '至' + dt, 'hasta el ' + dt, "jusqu'au " + dt ][L]; }],
    [/^(\d+)일째 선물$/, function (m) { return ['Day ' + m[1] + ' gift', m[1] + '日目のプレゼント', '第' + m[1] + '天的礼物', 'Regalo del día ' + m[1], 'Cadeau du jour ' + m[1]][L]; }],
    [/^「(.+)」는 주로 (새벽|아침|오후|저녁)\((\d+)–(\d+)시\)에 했어요$/, function (m) { var a = A(m[1]), b = {'새벽': 0, '아침': 1, '오후': 2, '저녁': 3}[m[2]], r = m[3] + '–' + m[4];
      return [['early morning', 'morning', 'afternoon', 'evening'][b] , ['未明', '朝', '午後', '夜'][b], ['凌晨', '上午', '下午', '晚上'][b], ['la madrugada', 'la mañana', 'la tarde', 'la noche'][b], ['le petit matin', 'le matin', "l'après-midi", 'le soir'][b]].map(function (w, i) {
        return ['You mostly did ' + a + ' in the ' + w + ' (' + r + 'h)', a + 'はおもに' + w + '（' + r + '時）にしました', a + '主要在' + w + '（' + r + '点）', 'Hiciste ' + a + ' sobre todo por ' + w + ' (' + r + ' h)', 'Vous avez surtout fait ' + a + ' ' + w + ' (' + r + ' h)'][i]; })[L]; }],
    [/^일주일 동안 (.+)을 채웠어요\.$/, function (m) { var d = T(m[1]); return ['You filled ' + d + ' this week.', '1週間で' + d + 'を積みました。', '这一周填满了' + d + '。', 'Llenaste ' + d + ' esta semana.', 'Vous avez rempli ' + d + ' cette semaine.'][L]; }],
    [/^(.+ – .+) · (\d+)일$/, function (m) { return T(m[1]) + ' · ' + T(m[2] + '일'); }],
    [/^(\S+) · (\d+:\d\d–\d+:\d\d)$/, function (m) { return A(m[1]) + ' · ' + m[2]; }],
    [/^(.+) 기록을 지웠어요$/, function (m) { var d = T(m[1]); return ['Deleted ' + d, d + 'の記録を消しました', '已删除' + d + '的记录', 'Borradas ' + d, d + ' effacées'][L]; }],
    [/^(\d+:\d\d–\d+:\d\d) · (\d+)칸$/, function (m) { return m[1] + ' · ' + [m[2] + ' slots', m[2] + 'マス', m[2] + '格', m[2] + ' huecos', m[2] + ' cases'][L]; }],
    // jelly tooltip: "업무 9:00–9:30"
    [/^(\S+) (\d+:\d\d–\d+:\d\d)$/, function (m) { return A(m[1]) + ' ' + m[2]; }]
  ];

  var HANGUL = /[가-힣]/;
  var cache = {};
  function T(s, ctx) {
    if (!s || !HANGUL.test(s)) return s;
    var lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], core = s.trim();
    if (ctx === 'wd' && core === '일') return lead + ['Sun', '日', '周日', 'dom', 'dim'][L] + tail;
    if (ctx === 'tab' && core === '월') return lead + D['달'][L] + tail; // the page strip: 월 is the month page there, not Monday
    var hit = cache[core];
    if (hit === undefined) {
      hit = D[core] ? D[core][L] : null;
      if (hit == null) for (var i = 0; i < P.length; i++) { var m = core.match(P[i][0]); if (m) { hit = P[i][1](m); break; } }
      cache[core] = hit;
    }
    return hit == null ? s : lead + hit + tail;
  }
  window.haruT = function (s) { return T(s); };

  var ATTRS = ['placeholder', 'aria-label', 'title'];
  function ctxOf(el) { return el && el.closest ? (el.closest('.sjl, .mh') ? 'wd' : el.closest('.sdots') ? 'tab' : '') : ''; }
  function doText(n) {
    var p = n.parentNode; if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA') return;
    var v = n.nodeValue; if (!HANGUL.test(v)) return;
    var t = T(v, ctxOf(p)); if (t !== v) n.nodeValue = t;
  }
  function doEl(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v && HANGUL.test(v)) { var t = T(v); if (t !== v) el.setAttribute(ATTRS[i], t); }
    }
    if (el.nodeName === 'OPTION' || el.nodeName === 'TITLE') { /* handled through their text nodes */ }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (root.nodeName === 'SCRIPT' || root.nodeName === 'STYLE') return; doEl(root); }
    var w = document.createTreeWalker(root, 5, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  var mo = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.type === 'childList') for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
      else if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes') doEl(r.target);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  function all() { walk(document.documentElement); document.title = T(document.title); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();

  // text the app copies or shares (friend invite) goes out in the same language
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      var w0 = navigator.clipboard.writeText.bind(navigator.clipboard);
      navigator.clipboard.writeText = function (s) { return w0(String(s).split('\n').map(function (x) { return T(x); }).join('\n')); };
    }
    if (navigator.share) {
      var s0 = navigator.share.bind(navigator);
      navigator.share = function (o) { o = Object.assign({}, o); if (o.text) o.text = T(o.text); if (o.title) o.title = T(o.title); return s0(o); };
    }
  } catch (e) {}
  // notifications the page shows itself (the banner while the app is open)
  try {
    if (window.ServiceWorkerRegistration && ServiceWorkerRegistration.prototype.showNotification) {
      var n0 = ServiceWorkerRegistration.prototype.showNotification;
      ServiceWorkerRegistration.prototype.showNotification = function (title, o) {
        o = Object.assign({}, o || {});
        if (o.body) o.body = T(o.body);
        if (o.actions) o.actions = o.actions.map(function (x) { return Object.assign({}, x, { title: T(x.title) }); });
        return n0.call(this, T(title), o);
      };
    }
  } catch (e) {}
})();
