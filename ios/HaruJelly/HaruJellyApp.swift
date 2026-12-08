import SwiftUI
import UserNotifications

@main
struct HaruJellyApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    var body: some Scene {
        WindowGroup {
            WebContainer()
                .background(Color(red: 0.984, green: 0.969, blue: 0.937))
                .ignoresSafeArea(edges: .bottom)
                .onOpenURL { Bridge.open($0) }
        }
    }
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        Notifier.shared.registerSavedCategory()
        WatchLink.shared.start()
        return true
    }

    // While the app is open, the question shows only inside the app (no banner on top of it,
    // so answering there doesn't leave a second banner behind).
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        Notifier.shared.pendingOpen = true
        DispatchQueue.main.async { NotificationCenter.default.post(name: Notifier.openAsk, object: nil) }
        completionHandler([])
    }

    // A tap on 「네, 계속」, an activity, or the notification itself (also from Apple Watch).
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                didReceive response: UNNotificationResponse,
                                withCompletionHandler completionHandler: @escaping () -> Void) {
        // iOS may put the app back to sleep right after this is called, so wait until the next reminders are set.
        DispatchQueue.main.async { Notifier.shared.handle(response) { completionHandler() } }
    }
}
