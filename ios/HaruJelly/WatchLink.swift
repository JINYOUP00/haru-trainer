import Foundation
import WatchConnectivity

/// Receives the jelly picked on the Apple Watch and records it like a notification answer.
final class WatchLink: NSObject, WCSessionDelegate {
    static let shared = WatchLink()

    func start() {
        Notifier.onTheme = { [weak self] in self?.setTheme($0) }
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    private var theme: String?
    /// Tell the watch which design is on, so it can draw 낙서 jellies too.
    func setTheme(_ t: String?) {
        theme = t ?? "B"
        push()
    }
    private func push() {
        guard let theme, WCSession.isSupported(), WCSession.default.activationState == .activated else { return }
        try? WCSession.default.updateApplicationContext(["theme": theme])
    }

    private func take(_ m: [String: Any]) {
        DispatchQueue.main.async { Notifier.shared.fromWatch(m) }
    }

    func session(_ session: WCSession, didReceiveMessage message: [String: Any]) { take(message) }
    func session(_ session: WCSession, didReceiveMessage message: [String: Any], replyHandler: @escaping ([String: Any]) -> Void) {
        take(message)
        replyHandler(["ok": true])
    }
    func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any] = [:]) { take(userInfo) }

    func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        DispatchQueue.main.async { self.push() }
    }
    func sessionDidBecomeInactive(_ session: WCSession) {}
    func sessionDidDeactivate(_ session: WCSession) { WCSession.default.activate() }
}
