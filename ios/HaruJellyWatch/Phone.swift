import Foundation
import WatchConnectivity

/// Sends the jelly tapped on the watch to the iPhone app, which records it.
final class Phone: NSObject, WCSessionDelegate {
    static let shared = Phone()
    private var waiting: [[String: Any]] = []

    func start() {
        guard WCSession.isSupported(), WCSession.default.delegate == nil else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    func send(_ tile: Tile, t: Double) {
        start()
        let m: [String: Any] = tile.same ? ["t": t, "same": true] : ["t": t, "c": tile.c, "s": tile.s]
        if WCSession.default.activationState == .activated { deliver(m) } else { waiting.append(m) }
    }

    private func deliver(_ m: [String: Any]) {
        let s = WCSession.default
        if s.isReachable {
            // Wakes the iPhone app right away; if that fails, hand it over to be delivered later.
            s.sendMessage(m, replyHandler: { _ in }, errorHandler: { _ in s.transferUserInfo(m) })
        } else {
            s.transferUserInfo(m)
        }
    }

    /// The design was changed on the iPhone ("D" = 낙서).
    func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
        if let theme = applicationContext["theme"] as? String { Look.save(theme) }
    }

    func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        if let theme = session.receivedApplicationContext["theme"] as? String { Look.save(theme) }
        guard activationState == .activated else { return }
        DispatchQueue.main.async {
            let q = self.waiting
            self.waiting = []
            q.forEach(self.deliver)
        }
    }
}
