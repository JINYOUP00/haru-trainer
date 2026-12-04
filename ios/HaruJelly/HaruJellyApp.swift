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

    // Show the question as a banner even while the app is open.
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        // and open the question sheet in the app at the same moment
        Notifier.shared.pendingOpen = true
        DispatchQueue.main.async { NotificationCenter.default.post(name: Notifier.openAsk, object: nil) }
        completionHandler([.banner, .list, .sound])
    }

    // A tap on 「네, 계속」, an activity, or the notification itself (also from Apple Watch).
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                didReceive response: UNNotificationResponse,
                                withCompletionHandler completionHandler: @escaping () -> Void) {
        Notifier.shared.handle(response)
        completionHandler()
    }
}
