import UIKit
import SwiftUI
import UserNotifications
import UserNotificationsUI

/// Expanded banner (press and hold the notification): pick what you're doing without opening the app.
/// On Apple Watch the same choices come from the notification's action buttons (see Notifier.registerCategory).
final class NotificationViewController: UIViewController, UNNotificationContentExtension {
    private var host: UIHostingController<AskPanel>?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .clear
    }

    func didReceive(_ notification: UNNotification) {
        // The panel has its own buttons, so hide the plain action list on iPhone (the Watch keeps it).
        if #available(iOS 12.0, *) { extensionContext?.notificationActions = [] }
        let plan = Notifier.shared.currentPlan()
        let panel = AskPanel(title: notification.request.content.title, plan: plan, onDone: { [weak self] in self?.finish() },
                             onSame: { [weak self] in Notifier.shared.keepSame(t: Self.now()); self?.filled() },
                             onPick: { [weak self] b in Notifier.shared.pick(b, t: Self.now()); self?.filled() },
                             onLater: { [weak self] in self?.later(notification) },
                             onOpen: { [weak self] in self?.openApp() })
        let h = UIHostingController(rootView: panel)
        h.view.backgroundColor = .clear
        addChild(h); view.addSubview(h.view); h.didMove(toParent: self)
        h.view.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([h.view.leadingAnchor.constraint(equalTo: view.leadingAnchor), h.view.trailingAnchor.constraint(equalTo: view.trailingAnchor),
                                     h.view.topAnchor.constraint(equalTo: view.topAnchor), h.view.bottomAnchor.constraint(equalTo: view.bottomAnchor)])
        host = h
        let size = h.sizeThatFits(in: CGSize(width: view.bounds.width > 0 ? view.bounds.width : 360, height: 1000))
        preferredContentSize = CGSize(width: size.width, height: size.height)
    }

    private static func now() -> Double { Date().timeIntervalSince1970 * 1000 }

    private func filled() {
        host?.rootView.done = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) { [weak self] in self?.finish() }
    }

    private func finish() {
        if #available(iOS 12.0, *) { extensionContext?.dismissNotificationContentExtension() }
    }

    private func later(_ n: UNNotification) {
        let c = (n.request.content.mutableCopy() as? UNMutableNotificationContent) ?? UNMutableNotificationContent()
        let req = UNNotificationRequest(identifier: "ask-later", content: c, trigger: UNTimeIntervalNotificationTrigger(timeInterval: 600, repeats: false))
        UNUserNotificationCenter.current().add(req)
        finish()
    }

    private func openApp() {
        if #available(iOS 12.0, *) { extensionContext?.performNotificationDefaultAction() }
    }
}

// MARK: - the panel (same look as the app's 「아직 OO 중이에요?」 sheet)

struct AskPanel: View {
    let title: String
    let plan: Notifier.Plan?
    let onDone: () -> Void
    let onSame: () -> Void
    let onPick: (Notifier.Btn) -> Void
    let onLater: () -> Void
    let onOpen: () -> Void
    var done = false

    private let ink = Color(hex: 0x253A30)
    private let cols = Array(repeating: GridItem(.flexible(), spacing: 6), count: 4)

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            if done {
                HStack { Spacer(); Text(L10n.t("filled")).font(.system(size: 20, weight: .bold, design: .rounded)).foregroundColor(ink); Spacer() }
                    .padding(.vertical, 40)
            } else {
                Text(title).font(.system(size: 22, weight: .bold, design: .rounded)).foregroundColor(ink)
                    .frame(maxWidth: .infinity, alignment: .center).padding(.top, 4)
                if let act = plan?.act, let cur = plan?.cur {
                    Button(action: onSame) {
                        HStack(spacing: 8) {
                            RoundedRectangle(cornerRadius: 4).fill(Jelly.color(cur)).frame(width: 13, height: 13)
                            Text(L10n.same(act)).font(.system(size: 16, weight: .bold, design: .rounded))
                        }
                        .frame(maxWidth: .infinity).padding(.vertical, 13)
                        .background(RoundedRectangle(cornerRadius: 16).fill(Color(hex: 0xF7CF5C)))
                        .foregroundColor(ink)
                    }.buttonStyle(.plain)
                    Text(L10n.t("elseLbl")).font(.system(size: 12, weight: .bold)).foregroundColor(Color(hex: 0x7D857F))
                }
                LazyVGrid(columns: cols, spacing: 6) {
                    ForEach(chips, id: \.s) { b in
                        Button(action: { onPick(b) }) { JellyChip(label: L10n.act(b.s), color: Jelly.color(b)) }.buttonStyle(.plain)
                    }
                    Button(action: onOpen) {
                        Text(L10n.t("inApp")).font(.system(size: 13, weight: .bold, design: .rounded)).foregroundColor(Color(hex: 0x7D857F))
                            .frame(maxWidth: .infinity, minHeight: 40)
                            .overlay(RoundedRectangle(cornerRadius: 13).stroke(Color(hex: 0xE3DCCD), lineWidth: 1.5))
                    }.buttonStyle(.plain)
                }
                HStack(spacing: 16) {
                    Spacer()
                    Button(L10n.t("skip"), action: onDone)
                    Button(L10n.t("later"), action: onLater)
                }
                .font(.system(size: 12)).foregroundColor(Color(hex: 0x7D857F)).buttonStyle(.plain)
            }
        }
        .padding(14)
        .background(Color(hex: 0xFFFDF7))
    }

    /// The current activity is the big 「네, 계속」 button, so the chips show the others.
    private var chips: [Notifier.Btn] {
        let all = plan?.buttons ?? Jelly.defaults
        return Array(all.filter { $0 != plan?.cur }.prefix(7))
    }
}

struct JellyChip: View {
    let label: String
    let color: Color
    var body: some View {
        Text(label).font(.system(size: 13, weight: .bold, design: .rounded)).lineLimit(1).minimumScaleFactor(0.7)
            .foregroundColor(Jelly.isDark(color) ? Color(hex: 0xF8EEE8) : Color(hex: 0x253A30))
            .frame(maxWidth: .infinity, minHeight: 40)
            .background(
                RoundedRectangle(cornerRadius: 13).fill(color)
                    .overlay(RoundedRectangle(cornerRadius: 13).fill(LinearGradient(colors: [.white.opacity(0.35), .clear, .black.opacity(0.12)], startPoint: .top, endPoint: .bottom)))
            )
    }
}

enum Jelly {
    // same colors as the app (app.js JC / ACOL)
    static let cat: [String: UInt32] = ["work": 0x1F2640, "grow": 0xB8C47E, "health": 0x7CC3DA, "rel": 0xF4A47F, "fun": 0xF7CF5C, "life": 0xCDB9A0]
    static let act: [String: UInt32] = ["식사": 0xF39A4B]
    static let defaults: [Notifier.Btn] = [.init(c: "health", s: "운동"), .init(c: "grow", s: "독서"), .init(c: "fun", s: "SNS"), .init(c: "life", s: "식사"),
                                          .init(c: "life", s: "집안일"), .init(c: "rel", s: "친구"), .init(c: "work", s: "업무")]
    static func color(_ b: Notifier.Btn) -> Color { Color(hex: act[b.s] ?? cat[b.c] ?? 0xCDB9A0) }
    static func isDark(_ c: Color) -> Bool { c == Color(hex: 0x1F2640) }
}

extension Color {
    init(hex: UInt32) {
        self.init(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255)
    }
}
