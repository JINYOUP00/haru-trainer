import Foundation
import UserNotifications

/// Schedules 「지금 뭐 해요?」 / 「아직 OO 중이에요?」 as local notifications with action buttons.
/// iPhone notifications with actions also show those buttons on Apple Watch.
final class Notifier {
    static let shared = Notifier()
    static let didQueue = Notification.Name("haruDidQueue")
    /// Another activity was picked (notification / Watch): the focus sound fades out.
    static let pickedOther = Notification.Name("haruPickedOther")
    static let openAsk = Notification.Name("haruOpenAsk")

    struct Btn: Codable, Equatable { let c: String; let s: String }
    struct Plan: Codable {
        var on: Bool
        var date: String?
        var until: Int?
        var every: Int
        var bed: Int
        var wake: Int
        var ask: Bool
        var act: String?
        var cur: Btn?
        var buttons: [Btn]
        /// Every button the person has, most used first (for the Apple Watch list).
        var all: [Btn]?
        /// Button name → "#RRGGBB", including colors the person picked.
        var colors: [String: String]?
        /// 「조용히 알림 보내기」: no sound or vibration.
        var quiet: Bool?
        /// The design picked in settings ("D" = 낙서); the Apple Watch draws its jellies to match.
        var theme: String?
    }

    private let center = UNUserNotificationCenter.current()
    /// Shared with the notification extension (expanded banner), so a pick there reaches the app.
    static let group = "group.io.github.jinyoup00.harujelly"
    private let defaults = UserDefaults(suiteName: Notifier.group) ?? .standard
    private let ids = (0..<64).map { "ask-\($0)" }
    var pendingOpen = false
    /// Set by the iPhone app (WatchLink) to pass the design on to the watch. The notification extension leaves it empty.
    static var onTheme: ((String?) -> Void)?

    func clearDelivered() { center.removeDeliveredNotifications(withIdentifiers: ids) }

    // MARK: plan from the web app
    /// Each new plan replaces the one before it; a slower, older one must not add its reminders afterwards.
    private var generation = 0
    /// "ok" or "denied" (notifications switched off for 하루젤리 in the phone's settings).
    private(set) var auth = ""
    static let authChanged = Notification.Name("haruAuthChanged")

    /// Must be called on the main thread. `done` runs once every reminder has been handed to iOS
    /// (so an answer picked while the app is closed isn't cut off halfway through).
    func apply(_ plan: Plan, done: (() -> Void)? = nil) {
        if let data = try? JSONEncoder().encode(plan) { defaults.set(data, forKey: "plan") }
        Notifier.onTheme?(plan.theme)
        registerCategory(plan)
        generation += 1
        let gen = generation
        center.removePendingNotificationRequests(withIdentifiers: ids)
        // a question already answered in the app shouldn't stay in the notification list
        center.removeDeliveredNotifications(withIdentifiers: ids)
        guard plan.on, plan.ask, let until = plan.until else { checkAuth(); done?(); return }
        // The first time, iOS asks 「알림을 허용할까요?」. Reminders added before the answer are thrown away,
        // so they are added only after it.
        center.requestAuthorization(options: [.alert, .sound, .badge]) { [weak self] granted, _ in
            DispatchQueue.main.async {
                guard let self = self else { done?(); return }
                self.setAuth(granted ? "ok" : "denied")
                guard granted, gen == self.generation else { done?(); return }
                self.schedule(plan, until: until, done: done)
            }
        }
    }

    private func schedule(_ plan: Plan, until: Int, done: (() -> Void)?) {
        let now = Date()
        let day0 = Calendar.current.startOfDay(for: now)
        let step = max(30, plan.every)
        let minutesNow = Int(now.timeIntervalSince(day0) / 60)
        var minute = (minutesNow / step + 1) * step
        var n = 0
        let title = plan.act.map { L10n.still($0) } ?? L10n.t("ask")
        let body = plan.act == nil ? L10n.t("askBody") : L10n.t("contBody")
        let group = DispatchGroup()
        while minute < until * 30 && n < ids.count {
            let slot = minute / 30
            if !inSleep(slot, plan) {
                let content = UNMutableNotificationContent()
                content.title = title
                content.body = body
                content.sound = plan.quiet == true ? nil : .default
                content.categoryIdentifier = "ask"
                content.threadIdentifier = "ask"
                content.userInfo = watchInfo(plan)
                let fire = day0.addingTimeInterval(TimeInterval(minute * 60))
                let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(1, fire.timeIntervalSince(now)), repeats: false)
                group.enter()
                center.add(UNNotificationRequest(identifier: ids[n], content: content, trigger: trigger)) { _ in group.leave() }
                n += 1
            }
            minute += step
        }
        group.notify(queue: .main) { done?() }
    }

    /// Looks up whether notifications are allowed and tells the web screen when that changed.
    func checkAuth() {
        center.getNotificationSettings { [weak self] settings in
            let s: String
            switch settings.authorizationStatus {
            case .denied: s = "denied"
            case .notDetermined: s = ""
            default: s = "ok"
            }
            DispatchQueue.main.async { self?.setAuth(s) }
        }
    }

    private func setAuth(_ s: String) {
        guard s != auth else { return }
        auth = s
        NotificationCenter.default.post(name: Notifier.authChanged, object: nil)
    }

    /// What the Apple Watch needs to draw its jelly buttons: the current activity and the rest, with colors.
    private func watchInfo(_ plan: Plan) -> [String: Any] {
        func row(_ b: Btn) -> [String] { [b.c, b.s, plan.colors?[b.s] ?? ""] }
        var info: [String: Any] = [:]
        if let cur = plan.cur { info["cur"] = row(cur) }
        let list = (plan.all ?? plan.buttons).filter { $0 != plan.cur }
        info["btns"] = list.prefix(16).map(row)
        info["theme"] = plan.theme ?? "B"
        return info
    }

    func registerSavedCategory() { if let p = savedPlan() { registerCategory(p) } }

    private func savedPlan() -> Plan? {
        guard let data = defaults.data(forKey: "plan") else { return nil }
        return try? JSONDecoder().decode(Plan.self, from: data)
    }

    private func registerCategory(_ plan: Plan) {
        var actions: [UNNotificationAction] = []
        if let act = plan.act { actions.append(UNNotificationAction(identifier: "same", title: L10n.same(act), options: [])) }
        for b in plan.buttons.prefix(6) { actions.append(UNNotificationAction(identifier: "act|\(b.c)|\(b.s)", title: L10n.act(b.s), options: [])) }
        actions.append(UNNotificationAction(identifier: "open", title: L10n.t("other"), options: [.foreground]))
        center.setNotificationCategories([UNNotificationCategory(identifier: "ask", actions: actions, intentIdentifiers: [], options: [])])
    }

    private func inSleep(_ i: Int, _ p: Plan) -> Bool {
        let b = p.bed, w = p.wake
        if b == w { return false }
        return b > w ? (i >= b || i < w) : (i >= b && i < w)
    }

    // MARK: answers from the notification
    func handle(_ response: UNNotificationResponse, done: @escaping () -> Void) {
        let id = response.actionIdentifier
        let t = response.notification.date.timeIntervalSince1970 * 1000
        if id == "same" {
            keepSame(t: t)
            done()
        } else if id.hasPrefix("act|") {
            let parts = id.split(separator: "|", maxSplits: 2).map(String.init)
            guard parts.count == 3 else { done(); return }
            pick(Btn(c: parts[1], s: parts[2]), t: t, done: done)
        } else {
            // 「다른 거 해요」 or a plain tap: open the app on the question.
            pendingOpen = true
            DispatchQueue.main.async { NotificationCenter.default.post(name: Notifier.openAsk, object: nil) }
            done()
        }
    }

    /// 「네, 계속」 from the notification or the expanded banner.
    func keepSame(t: Double) { enqueue(["t": t, "same": true]) }

    /// An activity picked on the notification, the Watch or the expanded banner.
    func pick(_ chosen: Btn, t: Double, done: (() -> Void)? = nil) {
        enqueue(["t": t, "c": chosen.c, "s": chosen.s])
        // Keep the next questions right even if the app stays closed.
        guard var p = savedPlan() else { done?(); return }
        var rest = p.buttons.filter { $0 != chosen }
        if let old = p.cur, old != chosen {
            rest.insert(old, at: 0)
            DispatchQueue.main.async { NotificationCenter.default.post(name: Notifier.pickedOther, object: nil) }
        }
        p.cur = chosen
        p.act = Notifier.statusName(chosen.s)
        p.buttons = Array(rest.prefix(6))
        apply(p, done: done)
    }

    /// A jelly tapped on the Apple Watch notification: ["t": ms, "same": true] or ["t": ms, "c": …, "s": …].
    func fromWatch(_ m: [String: Any]) {
        let t = (m["t"] as? Double) ?? Date().timeIntervalSince1970 * 1000
        if m["same"] as? Bool == true { keepSame(t: t) }
        else if let c = m["c"] as? String, let s = m["s"] as? String { pick(Btn(c: c, s: s), t: t) }
    }

    func currentPlan() -> Plan? { savedPlan() }

    static func statusName(_ s: String) -> String { ["친구": "사교"][s] ?? s }

    private func enqueue(_ item: [String: Any]) {
        var q = queue()
        q.append(item)
        if let data = try? JSONSerialization.data(withJSONObject: q) { defaults.set(data, forKey: "queue") }
        DispatchQueue.main.async { NotificationCenter.default.post(name: Notifier.didQueue, object: nil) }
    }

    func queue() -> [[String: Any]] {
        guard let data = defaults.data(forKey: "queue"),
              let q = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] else { return [] }
        return q
    }

    func clearQueue() { defaults.removeObject(forKey: "queue") }
}
