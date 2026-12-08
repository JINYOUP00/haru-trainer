import SwiftUI
import WatchKit
import UserNotifications

/// The long look of 「아직 OO 중이에요?」 on Apple Watch: big square jellies, 2 per row, scroll for the rest.
final class NotificationController: WKUserNotificationHostingController<NotificationBody> {
    private var ask = Ask(cur: nil, tiles: Tile.defaults)
    private var title = ""
    private var t: Double = Date().timeIntervalSince1970 * 1000

    /// The jellies are buttons people can tap right in the notification.
    override class var isInteractive: Bool { true }

    override var body: NotificationBody {
        NotificationBody(ask: ask, title: title) { [weak self] tile in
            guard let self else { return }
            Phone.shared.send(tile, t: self.t)
            self.performDismissAction()
        }
    }

    override func didReceive(_ notification: UNNotification) {
        Phone.shared.start()
        t = notification.date.timeIntervalSince1970 * 1000
        ask = Ask(userInfo: notification.request.content.userInfo)
        // which design the iPhone app is in ("D" = 낙서)
        if let theme = notification.request.content.userInfo["theme"] as? String { Look.save(theme) }
        title = notification.request.content.title
        ask.save()
        // Only the jellies: no system list of action buttons under them.
        notificationActions = []
    }
}

struct NotificationBody: View {
    let ask: Ask
    let title: String
    let onPick: (Tile) -> Void
    @State private var others = false

    var body: some View {
        if let cur = ask.cur, !others {
            // 「아직 업무 중이에요?」 with 네 / 아니요 right under it.
            YesNo(cur: cur, title: title, onYes: { onPick(cur) }, onNo: { withAnimation(.spring(response: 0.3)) { others = true } })
        } else {
            JellyGrid(tiles: ask.tiles, onPick: onPick)
                .padding(Look.doodle ? 6 : 0)
                .background(Look.doodle ? RoundedRectangle(cornerRadius: 16, style: .continuous).fill(Look.paper) : nil)
        }
    }
}
