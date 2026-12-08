import SwiftUI
import WatchKit
import WatchConnectivity
import UserNotifications

@main
struct HaruJellyWatchApp: App {
    @WKApplicationDelegateAdaptor(WatchDelegate.self) var delegate

    var body: some Scene {
        WindowGroup {
            WatchHome()
        }
        // 「아직 업무 중이에요?」: the long look shows the jelly buttons instead of a list of actions.
        WKNotificationScene(controller: NotificationController.self, category: "ask")
    }
}

final class WatchDelegate: NSObject, WKApplicationDelegate {
    func applicationDidFinishLaunching() { Phone.shared.start() }
}

/// Opening the watch app itself shows the jellies from the latest question.
struct WatchHome: View {
    @State private var ask = Ask.last()
    @State private var sent = false

    var body: some View {
        Group {
            if sent {
                VStack(spacing: 8) {
                    JellyFace(dark: false, ink: Look.doodle ? Look.ink : nil).frame(width: 40, height: 22)
                    Text(L10n.t("recorded"))
                        .font(Look.doodle ? Look.font(20) : .system(size: 16, weight: .bold, design: .rounded))
                        .foregroundColor(Look.doodle ? Look.ink : nil)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(Look.doodle ? Look.paper.ignoresSafeArea(edges: .bottom) : nil)
            } else if let ask {
                JellyGrid(tiles: ask.all) { tile in
                    Phone.shared.send(tile, t: Date().timeIntervalSince1970 * 1000)
                    sent = true
                    DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { sent = false }
                }
            } else {
                Text(L10n.t("noJelly"))
                    .font(Look.doodle ? Look.font(17) : .system(size: 14)).multilineTextAlignment(.center)
                    .foregroundColor(Look.doodle ? Look.ink : .gray)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(Look.doodle ? Look.paper.ignoresSafeArea(edges: .bottom) : nil)
            }
        }
        .onAppear { ask = Ask.last() }
    }
}
