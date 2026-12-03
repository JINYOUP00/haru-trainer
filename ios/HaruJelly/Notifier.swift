import Foundation
import UserNotifications

/// Schedules 「지금 뭐 해요?」 / 「아직 OO 중이에요?」 as local notifications with action buttons.
/// iPhone notifications with actions also show those buttons on Apple Watch.
final class Notifier {
    static let shared = Notifier()
    static let didQueue = Notification.Name("haruDidQueue")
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
    }

    private let center = UNUserNotificationCenter.current()
    /// Shared with the notification extension (expanded banner), so a pick there reaches the app.
    static let group = "group.io.github.jinyoup00.harujelly"
    private let defaults = UserDefaults(suiteName: Notifier.group) ?? .standard
    private let ids = (0..<64).map { "ask-\($0)" }
    var pendingOpen = false

    // MARK: plan from the web app
    func apply(_ plan: Plan) {
        if let data = try? JSONEncoder().encode(plan) { defaults.set(data, forKey: "plan") }
        registerCategory(plan)
        center.removePendingNotificationRequests(withIdentifiers: ids)
        guard plan.on, plan.ask, let until = plan.until else { return }
        center.requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in }

        let now = Date()
        let day0 = Calendar.current.startOfDay(for: now)
        let step = max(30, plan.every)
        let minutesNow = Int(now.timeIntervalSince(day0) / 60)
        var minute = (minutesNow / step + 1) * step
        var n = 0
        let title = plan.act.map { L10n.still($0) } ?? L10n.t("ask")
        let body = plan.act == nil ? L10n.t("askBody") : L10n.t("contBody")
        while minute < until * 30 && n < ids.count {
            let slot = minute / 30
            if !inSleep(slot, plan) {
                let content = UNMutableNotificationContent()
                content.title = title
                content.body = body
                content.sound = .default
                content.categoryIdentifier = "ask"
                content.threadIdentifier = "ask"
                let fire = day0.addingTimeInterval(TimeInterval(minute * 60))
                let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(1, fire.timeIntervalSince(now)), repeats: false)
                center.add(UNNotificationRequest(identifier: ids[n], content: content, trigger: trigger))
                n += 1
            }
            minute += step
        }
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
    func handle(_ response: UNNotificationResponse) {
        let id = response.actionIdentifier
        let t = response.notification.date.timeIntervalSince1970 * 1000
        if id == "same" {
            keepSame(t: t)
        } else if id.hasPrefix("act|") {
            let parts = id.split(separator: "|", maxSplits: 2).map(String.init)
            guard parts.count == 3 else { return }
            pick(Btn(c: parts[1], s: parts[2]), t: t)
        } else {
            // 「다른 거 해요」 or a plain tap: open the app on the question.
            pendingOpen = true
            DispatchQueue.main.async { NotificationCenter.default.post(name: Notifier.openAsk, object: nil) }
        }
    }

    /// 「네, 계속」 from the notification or the expanded banner.
    func keepSame(t: Double) { enqueue(["t": t, "same": true]) }

    /// An activity picked on the notification, the Watch or the expanded banner.
    func pick(_ chosen: Btn, t: Double) {
        enqueue(["t": t, "c": chosen.c, "s": chosen.s])
        // Keep the next questions right even if the app stays closed.
        if var p = savedPlan() {
            var rest = p.buttons.filter { $0 != chosen }
            if let old = p.cur, old != chosen { rest.insert(old, at: 0) }
            p.cur = chosen
            p.act = Notifier.statusName(chosen.s)
            p.buttons = Array(rest.prefix(6))
            apply(p)
        }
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
