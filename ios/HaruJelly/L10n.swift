import Foundation

/// Notification text in the phone's language. The web screen does the same through i18n.js.
/// Activity names are stored in Korean (업무, 운동 …); defaults are shown translated, names the user typed stay as typed.
enum L10n {
    /// "ko", "en", "ja", "zh", "es" or "fr" — the first of the phone's languages that the app supports.
    static let lang: String = {
        #if os(watchOS)
        let l = (Locale.preferredLanguages.first ?? "ko").lowercased()
        #else
        let l = (Bundle.main.preferredLocalizations.first ?? "ko").lowercased()
        #endif
        let two = String(l.prefix(2))
        return ["ko", "en", "ja", "zh", "es", "fr"].contains(two) ? two : "en"
    }()

    private static let idx: Int = ["ko", "en", "ja", "zh", "es", "fr"].firstIndex(of: lang) ?? 1

    private static let text: [String: [String]] = [
        //            ko                              en                                   ja                                 zh                       es                               fr
        "ask":      ["지금 뭐 해요?", "What are you up to?", "今なにしてる？", "现在在做什么？", "¿Qué haces ahora?", "Tu fais quoi, là ?"],
        "askBody":  ["길게 눌러서 바로 골라요", "Press and hold to pick right away", "長押ししてすぐ選べます", "长按即可直接选择", "Mantén pulsado para elegir", "Appui long pour choisir"],
        "contBody": ["그대로면 「네, 계속」만 눌러요", "Same as before? Just tap “Yes, still”", "同じなら「はい、続けてる」を押すだけ", "没变的话点「是的，还在」就好", "¿Lo mismo? Toca «Sí, sigo»", "Pareil ? Touchez « Oui, toujours »"],
        "other":    ["다른 거 해요", "Something else", "別のこと", "在做别的", "Otra cosa", "Autre chose"],
        "elseLbl":  ["다른 걸 하고 있어요", "I'm doing something else", "別のことをしてる", "在做别的事", "Estoy con otra cosa", "Je fais autre chose"],
        "skip":     ["이번 시간 건너뛰기", "Skip this one", "今回はスキップ", "这次跳过", "Saltar esta vez", "Passer cette fois"],
        "later":    ["10분 뒤에 다시", "Ask again in 10 min", "10分後にもう一度", "10分钟后再问", "En 10 min otra vez", "Dans 10 min"],
        "inApp":    ["앱에서", "In app", "アプリで", "在应用中", "En la app", "Dans l'app"],
        "keep":     ["계속", "Still", "続ける", "继续", "Sigo", "Toujours"],
        "yes":      ["네", "Yes", "はい", "是", "Sí", "Oui"],
        "no":       ["아니요", "No", "いいえ", "不是", "No", "Non"],
        "recorded": ["기록했어요", "Saved", "記録しました", "已记录", "Guardado", "Noté"],
        "noJelly":  ["아이폰에서 하루를 켜면\n여기에 젤리가 나와요", "Start your day on iPhone\nand jellies show up here", "iPhoneで一日を始めると\nここにゼリーが出ます", "在iPhone上开始今天\n果冻就会出现在这里", "Empieza el día en el iPhone\ny aquí verás las gelatinas", "Lancez la journée sur l'iPhone\net les gelées apparaissent ici"],
        "filled":   ["젤리 채웠어요", "Jelly filled", "ゼリーを埋めました", "果冻已填好", "Gelatina lista", "Gelée ajoutée"],
    ]

    private static let acts: [String: [String]] = [
        "업무": ["업무", "Work", "仕事", "工作", "Trabajo", "Travail"],
        "운동": ["운동", "Exercise", "運動", "运动", "Ejercicio", "Sport"],
        "독서": ["독서", "Reading", "読書", "阅读", "Lectura", "Lecture"],
        "식사": ["식사", "Meal", "食事", "吃饭", "Comida", "Repas"],
        "집안일": ["집안일", "Chores", "家事", "家务", "Tareas", "Ménage"],
        "친구": ["친구", "Friends", "友だち", "朋友", "Amigos", "Amis"],
        "사교": ["사교", "Socializing", "交流", "社交", "Socializar", "Entre amis"],
        "SNS": ["SNS", "Social media", "SNS", "社交媒体", "Redes", "Réseaux"],
    ]

    static func t(_ key: String) -> String { text[key]?[idx] ?? key }

    static func act(_ name: String) -> String { acts[name]?[idx] ?? name }

    /// English reads better with a verb: "Still working?" rather than "Still on Work?"
    private static let ing: [String: String] = [
        "업무": "working", "운동": "exercising", "독서": "reading", "식사": "eating", "집안일": "doing chores",
        "친구": "with friends", "사교": "with friends", "SNS": "on social media", "공부": "studying", "수면": "sleeping",
    ]

    /// 「아직 업무 중이에요?」
    static func still(_ act: String) -> String {
        let a = L10n.act(act)
        switch lang {
        case "en": return "Still \(ing[act] ?? "on \(a)")?"
        case "ja": return "まだ\(a)中？"
        case "zh": return "还在\(a)吗？"
        case "es": return "¿Sigues con \(a)?"
        case "fr": return "Toujours : \(a) ?"
        default: return "아직 \(a) 중이에요?"
        }
    }

    /// 「네, 계속 업무」
    static func same(_ act: String) -> String {
        let a = L10n.act(act)
        switch lang {
        case "en": return "Yes, still \(ing[act] ?? a)"
        case "ja": return "はい、\(a)を続ける"
        case "zh": return "是的，还在\(a)"
        case "es": return "Sí, sigo con \(a)"
        case "fr": return "Oui, toujours \(a)"
        default: return "네, 계속 \(a)"
        }
    }
}
