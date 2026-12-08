package io.github.jinyoup00.harujelly

import java.util.Locale

/**
 * Notification text in the phone's language (same wording as ios/HaruJelly/L10n.swift).
 * Activity names are stored in Korean; defaults are shown translated, names the person typed stay as typed.
 */
object L10n {
    private val langs = listOf("ko", "en", "ja", "zh", "es", "fr")

    /** "ko", "en", "ja", "zh", "es" or "fr". */
    val lang: String
        get() {
            val l = Locale.getDefault().language.lowercase()
            return if (l in langs) l else "en"
        }

    private val idx: Int get() = langs.indexOf(lang)

    private val text = mapOf(
        "ask" to listOf("지금 뭐 해요?", "What are you up to?", "今なにしてる？", "现在在做什么？", "¿Qué haces ahora?", "Tu fais quoi, là ?"),
        "askBody" to listOf("눌러서 바로 골라요", "Tap to pick right away", "タップしてすぐ選べます", "点一下即可选择", "Toca para elegir", "Touchez pour choisir"),
        "contBody" to listOf("그대로면 「네, 계속」만 눌러요", "Same as before? Just tap “Yes, still”", "同じなら「はい、続けてる」を押すだけ", "没变的话点「是的，还在」就好", "¿Lo mismo? Toca «Sí, sigo»", "Pareil ? Touchez « Oui, toujours »"),
        "other" to listOf("다른 거 해요", "Something else", "別のこと", "在做别的", "Otra cosa", "Autre chose"),
        "channel" to listOf("하루젤리 물어보기", "Haru Jelly check-ins", "ハルゼリーの確認", "哈鲁果冻提醒", "Avisos de Haru Jelly", "Rappels Haru Jelly"),
        "channelQuiet" to listOf("조용히 물어보기", "Quiet check-ins", "静かに確認", "静音提醒", "Avisos silenciosos", "Rappels silencieux"),
    )

    private val acts = mapOf(
        "업무" to listOf("업무", "Work", "仕事", "工作", "Trabajo", "Travail"),
        "운동" to listOf("운동", "Exercise", "運動", "运动", "Ejercicio", "Sport"),
        "독서" to listOf("독서", "Reading", "読書", "阅读", "Lectura", "Lecture"),
        "식사" to listOf("식사", "Meal", "食事", "吃饭", "Comida", "Repas"),
        "집안일" to listOf("집안일", "Chores", "家事", "家务", "Tareas", "Ménage"),
        "친구" to listOf("친구", "Friends", "友だち", "朋友", "Amigos", "Amis"),
        "사교" to listOf("사교", "Socializing", "交流", "社交", "Socializar", "Entre amis"),
        "SNS" to listOf("SNS", "Social media", "SNS", "社交媒体", "Redes", "Réseaux"),
    )

    private val ing = mapOf(
        "업무" to "working", "운동" to "exercising", "독서" to "reading", "식사" to "eating", "집안일" to "doing chores",
        "친구" to "with friends", "사교" to "with friends", "SNS" to "on social media", "공부" to "studying", "수면" to "sleeping",
    )

    fun t(key: String): String = text[key]?.get(idx) ?: key

    fun act(name: String): String = acts[name]?.get(idx) ?: name

    /** 「아직 업무 중이에요?」 */
    fun still(act: String): String {
        val a = act(act)
        return when (lang) {
            "en" -> "Still ${ing[act] ?: "on $a"}?"
            "ja" -> "まだ${a}中？"
            "zh" -> "还在${a}吗？"
            "es" -> "¿Sigues con $a?"
            "fr" -> "Toujours : $a ?"
            else -> "아직 $a 중이에요?"
        }
    }

    /** 「네, 계속 업무」 */
    fun same(act: String): String {
        val a = act(act)
        return when (lang) {
            "en" -> "Yes, still ${ing[act] ?: a}"
            "ja" -> "はい、${a}を続ける"
            "zh" -> "是的，还在$a"
            "es" -> "Sí, sigo con $a"
            "fr" -> "Oui, toujours $a"
            else -> "네, 계속 $a"
        }
    }
}
