# App Store listing text for each language. Run: python3 appstore/make_metadata.py
# Writes appstore/metadata/<locale>/<field>.txt (fastlane deliver layout) and checks Apple's length limits.
import os, json
BASE = 'https://jinyoup00.github.io/haru-trainer/'
M = {
 'ko': dict(
  name='하루젤리',
  subtitle='하루를 기록하는 가장 간단한 방법',
  promotional_text='흩어지는 시간을 젤리로 모아주는 앱. 오늘은 어떤 젤리가 쌓일까요?',
  keywords='시간기록,하루기록,타임트래커,일상기록,시간관리,습관,루틴,집중,기분,다이어리,애플워치,자기관리,플래너',
  description='''흩어지는 시간을 젤리로 모아주는 앱, 하루젤리.

「오늘은 제대로 보내고 싶다」 싶은 날, 하루젤리를 켜 보세요. 정한 간격마다 「지금 뭐 해요?」 하고 살짝 물어보고, 답한 시간은 말랑한 젤리가 되어 차곡차곡 쌓여요. 정확한 분 단위 기록 대신, 오늘을 무엇으로 채웠는지 한눈에 보여 줘요.

■ 알림에서 바로 답하기
· 같은 일을 하고 있다면 「네, 계속」 한 번이면 끝
· 자주 하는 활동이 알림 버튼으로 떠요
· 애플워치에서도 바로 답할 수 있어요

■ 젤리로 쌓이는 하루
· 1시간은 네모 젤리, 30분은 반쪽 젤리
· 같은 활동은 하나로 뭉쳐서 쌓여요
· 하루, 주, 달, 년으로 넘겨 보며 내 시간을 돌아봐요

■ 하루를 마치면 따뜻한 결산
· 채운 시간, 가장 많이 한 일, 가장 길게 몰입한 시간
· 잘한 점을 먼저 짚어 주는 한마디

■ 나에게 맞게
· 30분, 1시간, 2시간 단위로 묻는 간격 선택
· 잠자는 시간에는 조용히
· 나만의 활동 버튼 만들기, 기분 젤리

■ 젤리친구
같은 일을 하고 있는 친구의 젤리가 내 젤리 옆에서 같이 뛰어요. 응원도 보낼 수 있어요.

■ 내 기록은 내 휴대폰에
하루 기록은 휴대폰에만 저장돼요. 광고와 추적이 없어요.

하루를 기록하는 가장 간단한 방법, 하루젤리.''',
  release_notes='하루젤리의 첫 버전이에요. 오늘은 어떤 젤리가 쌓일까요?'),
 'en-US': dict(
  name='Haru Jelly',
  subtitle='The simplest way to log a day',
  promotional_text='Gather your scattered hours into jelly. What will stack up today?',
  keywords='time tracker,day log,timesheet,hourly,routine,habit,focus,mood,journal,diary,planner,watch,check in',
  description='''Haru Jelly gathers your scattered hours into jelly.

On days you really want to make count, turn on Haru Jelly. At the interval you pick, it gently asks “What are you up to?”, and every answer becomes a soft jelly that stacks up. Instead of minute-by-minute logs, you see at a glance what filled your day.

■ Answer right from the notification
· Still doing the same thing? Just tap “Yes, still”
· Your most-used activities show up as buttons
· Answer on Apple Watch, too

■ A day that stacks up in jelly
· One hour is a square jelly, 30 minutes is half
· The same activity melts into one jelly
· Flip through day, week, month and year

■ A warm wrap-up at the end of the day
· Time filled, what you did most, your longest focus
· A kind word that starts with what went well

■ Made to fit you
· Ask every 30 minutes, 1 hour or 2 hours
· Quiet while you sleep
· Make your own activity buttons, add a mood to any jelly

■ Jelly Friends
When a friend is doing the same thing as you, their jelly hops right next to yours. Send them a cheer.

■ Your day stays on your phone
Your records are stored only on your device. No ads, no tracking.

Haru Jelly: the simplest way to log a day.''',
  release_notes='The very first Haru Jelly. What will stack up today?'),
 'ja': dict(
  name='ハルゼリー',
  subtitle='一日を記録するいちばん簡単な方法',
  promotional_text='散らばる時間をゼリーに集めるアプリ。今日はどんなゼリーが積もるかな？',
  keywords='時間記録,タイムトラッカー,ライフログ,日記,習慣,ルーティン,集中,気分,手帳,アップルウォッチ,自己管理,記録',
  description='''散らばる時間をゼリーに集めるアプリ、ハルゼリー。

「今日はしっかり過ごしたい」と思う日に、ハルゼリーをオンにしてみてください。決めた間隔で「今なにしてる？」とそっと聞き、答えた時間はぷるんとしたゼリーになって積もっていきます。分単位の細かい記録ではなく、一日を何で満たしたかがひと目でわかります。

■ 通知からすぐ答える
・同じことを続けているなら「はい、続けてる」を押すだけ
・よくする活動が通知のボタンに出てきます
・Apple Watchからも答えられます

■ ゼリーで積もる一日
・1時間は四角いゼリー、30分は半分のゼリー
・同じ活動はひとつにまとまって積もります
・日・週・月・年でふり返れます

■ 一日の終わりにあたたかいまとめ
・満たした時間、いちばん多かったこと、最長の集中
・よかったところから伝えるひとこと

■ 自分に合わせて
・質問の間隔は30分・1時間・2時間から
・寝ている時間は静かに
・自分だけの活動ボタン、気分ゼリー

■ ゼリー友だち
同じことをしている友だちのゼリーが、あなたのゼリーの横で一緒に跳ねます。応援も送れます。

■ 記録はあなたのスマホに
一日の記録はスマホにだけ保存されます。広告もトラッキングもありません。

一日を記録するいちばん簡単な方法、ハルゼリー。''',
  release_notes='ハルゼリーの最初のバージョンです。今日はどんなゼリーが積もるかな？'),
 'zh-Hans': dict(
  name='哈鲁果冻',
  subtitle='记录一天最简单的方式',
  promotional_text='把零散的时间收集成果冻。今天会堆起什么样的果冻呢？',
  keywords='时间记录,时间管理,打卡,日记,习惯,自律,专注,心情,手账,计划,手表,生活记录',
  description='''把零散的时间收集成果冻——哈鲁果冻。

在想认真过好的日子里，打开哈鲁果冻吧。它会按你设定的间隔轻声问「现在在做什么？」，每次回答都会变成一颗软软的果冻慢慢堆起来。不用精确到分钟，一眼就能看到今天被什么填满。

■ 在通知里直接回答
· 还在做同一件事？点一下「是的，还在」就好
· 常做的活动会出现在通知按钮里
· 在 Apple Watch 上也能回答

■ 用果冻堆起的一天
· 1 小时是方形果冻，30 分钟是半块
· 同样的活动会融成一整块
· 按天、周、月、年翻看回顾

■ 一天结束时温暖的总结
· 填满的时间、做得最多的事、最长专注
· 先说你做得好的地方

■ 按你的节奏
· 提问间隔可选 30 分钟、1 小时、2 小时
· 睡觉时保持安静
· 自定义活动按钮、心情果冻

■ 果冻好友
朋友在做和你一样的事时，他的果冻会在你的果冻旁一起蹦跳。还可以互相加油。

■ 记录只在你的手机里
每日记录只保存在手机上。没有广告，没有追踪。

记录一天最简单的方式，哈鲁果冻。''',
  release_notes='哈鲁果冻的第一个版本。今天会堆起什么样的果冻呢？'),
 'es-ES': dict(
  name='Haru Jelly',
  subtitle='Registra tu día sin esfuerzo',
  promotional_text='Reúne tus horas dispersas en gelatinas. ¿Qué se apilará hoy?',
  keywords='registro de tiempo,diario,rutina,hábitos,enfoque,ánimo,agenda,planificador,reloj,productividad',
  description='''Haru Jelly reúne tus horas dispersas en gelatinas.

Los días que quieres aprovechar de verdad, activa Haru Jelly. En el intervalo que elijas te pregunta con suavidad «¿Qué haces ahora?», y cada respuesta se convierte en una gelatina blandita que se va apilando. En lugar de registrar cada minuto, ves de un vistazo con qué llenaste tu día.

■ Responde desde la notificación
· ¿Sigues con lo mismo? Toca «Sí, sigo» y listo
· Tus actividades más usadas aparecen como botones
· También puedes responder desde el Apple Watch

■ Un día que se apila en gelatinas
· Una hora es una gelatina cuadrada; 30 minutos, media
· La misma actividad se funde en una sola gelatina
· Repasa por día, semana, mes y año

■ Un resumen cálido al final del día
· Tiempo lleno, lo que más hiciste y tu mayor enfoque
· Unas palabras que empiezan por lo que salió bien

■ A tu medida
· Pregunta cada 30 minutos, 1 hora o 2 horas
· Silencio mientras duermes
· Crea tus propios botones y añade tu estado de ánimo

■ Amigos gelatina
Cuando un amigo hace lo mismo que tú, su gelatina salta junto a la tuya. Envíale ánimos.

■ Tu día se queda en tu teléfono
Tus registros se guardan solo en tu dispositivo. Sin anuncios ni rastreo.

Haru Jelly: la forma más sencilla de registrar tu día.''',
  release_notes='La primera versión de Haru Jelly. ¿Qué se apilará hoy?'),
 'fr-FR': dict(
  name='Haru Jelly',
  subtitle='Votre journée, tout simplement',
  promotional_text="Rassemblez vos heures éparpillées en gelées. Qu'est-ce qui va s'empiler aujourd'hui ?",
  keywords='suivi du temps,journal,routine,habitudes,concentration,humeur,agenda,planner,montre,productivité',
  description='''Haru Jelly rassemble vos heures éparpillées en gelées.

Les jours où vous voulez vraiment en profiter, activez Haru Jelly. À l'intervalle choisi, l'app vous demande doucement « Tu fais quoi, là ? » et chaque réponse devient une gelée moelleuse qui s'empile. Au lieu de tout noter à la minute près, vous voyez d'un coup d'œil ce qui a rempli votre journée.

■ Répondez depuis la notification
· Toujours la même chose ? Touchez « Oui, toujours », c'est tout
· Vos activités habituelles apparaissent en boutons
· Répondez aussi depuis l'Apple Watch

■ Une journée qui s'empile en gelées
· Une heure, c'est une gelée carrée ; 30 minutes, une demie
· La même activité se fond en une seule gelée
· Parcourez jour, semaine, mois et année

■ Un bilan bienveillant en fin de journée
· Temps rempli, activité principale, plus long focus
· Un mot qui commence par ce qui s'est bien passé

■ À votre rythme
· Une question toutes les 30 min, 1 h ou 2 h
· Silence pendant votre sommeil
· Vos propres boutons d'activité et l'humeur du moment

■ Amis gelée
Quand un ami fait la même chose que vous, sa gelée sautille à côté de la vôtre. Envoyez-lui un encouragement.

■ Votre journée reste sur votre téléphone
Vos données sont stockées uniquement sur votre appareil. Ni publicité, ni pistage.

Haru Jelly : votre journée, tout simplement.''',
  release_notes="La toute première version de Haru Jelly. Qu'est-ce qui va s'empiler aujourd'hui ?"),
}
LIMITS = dict(name=30, subtitle=30, promotional_text=170, keywords=100, description=4000, release_notes=4000)
LANG = {'ko': 'ko', 'en-US': 'en', 'ja': 'ja', 'zh-Hans': 'zh', 'es-ES': 'es', 'fr-FR': 'fr'}
here = os.path.dirname(os.path.abspath(__file__))
ok = True
for loc, f in M.items():
    d = os.path.join(here, 'metadata', loc); os.makedirs(d, exist_ok=True)
    f = dict(f, privacy_url=f'{BASE}privacy.html?lang={LANG[loc]}', support_url=f'{BASE}support.html?lang={LANG[loc]}', marketing_url=BASE)
    for k, v in f.items():
        open(os.path.join(d, k + '.txt'), 'w').write(v + '\n')
        if k in LIMITS and len(v) > LIMITS[k]: ok = False; print('TOO LONG', loc, k, len(v), '>', LIMITS[k])
    if k == 'keywords' and len(f['keywords'].encode()) > 100: pass
    print(loc, {k: len(f[k]) for k in LIMITS})
print('all within limits' if ok else 'fix the lines above')
