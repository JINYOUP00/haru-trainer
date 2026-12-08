import SwiftUI
import WebKit

/// The 하루젤리 web app, with a bridge so the app can schedule notifications and receive answers.
struct WebContainer: UIViewRepresentable {
    static let url = URL(string: "https://jinyoup00.github.io/haru-trainer/")!

    func makeCoordinator() -> Bridge { Bridge() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.add(context.coordinator, name: "haru")
        // tell the web screen which language the app runs in (i18n.js reads it)
        config.userContentController.addUserScript(WKUserScript(source: "window.HARU_LANG='\(L10n.lang)';", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // app version for 설정 › 버전 정보, e.g. "1.1 (5)"
        let info = Bundle.main.infoDictionary
        let short = info?["CFBundleShortVersionString"] as? String ?? ""
        let build = info?["CFBundleVersion"] as? String ?? ""
        let appVer = build.isEmpty ? short : short + " (" + build + ")"
        config.userContentController.addUserScript(WKUserScript(source: "window.HARU_APPVER='\(appVer)';", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // this build has camera permission + image sharing: the web shows 「인증하기」
        config.userContentController.addUserScript(WKUserScript(source: "window.HARU_CAM=1;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // this build plays 집중 소리 itself, so it keeps going with the screen locked
        config.userContentController.addUserScript(WKUserScript(source: "window.HARU_NOISE=1;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController.addUserScript(WKUserScript(source: "window.HARU_HAPTIC=1;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // this build sends Apple's signed purchase record for gifts and opens gift links (harujelly://gift?code=…)
        config.userContentController.addUserScript(WKUserScript(source: "window.HARU_GIFT=1;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // TestFlight (and Xcode) builds only: lets the web show the paid/free test switch in settings
        if Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt" {
            config.userContentController.addUserScript(WKUserScript(source: "window.HARU_TF=true;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        config.websiteDataStore = .default()
        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.984, green: 0.969, blue: 0.937, alpha: 1)
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        // the app screen never zooms (pinch or double tap)
        web.scrollView.minimumZoomScale = 1
        web.scrollView.maximumZoomScale = 1
        web.scrollView.pinchGestureRecognizer?.isEnabled = false
        web.navigationDelegate = context.coordinator
        context.coordinator.web = web
        let bridge = context.coordinator
        Task { @MainActor in Store.shared.send = { [weak bridge] msg in bridge?.toStore(msg) } }
        web.load(URLRequest(url: WebContainer.url, cachePolicy: .reloadRevalidatingCacheData))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

final class Bridge: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
    weak var web: WKWebView?

    override init() {
        super.init()
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(flush), name: Notifier.didQueue, object: nil)
        nc.addObserver(self, selector: #selector(flush), name: UIApplication.didBecomeActiveNotification, object: nil)
        nc.addObserver(self, selector: #selector(openAsk), name: Notifier.openAsk, object: nil)
        nc.addObserver(self, selector: #selector(openIfPending), name: UIApplication.didBecomeActiveNotification, object: nil)
        nc.addObserver(self, selector: #selector(noiseStopped), name: Noise.didStop, object: nil)
        nc.addObserver(self, selector: #selector(notifState), name: Notifier.authChanged, object: nil)
        nc.addObserver(self, selector: #selector(checkNotif), name: UIApplication.didBecomeActiveNotification, object: nil)
        nc.addObserver(self, selector: #selector(giftIfPending), name: Bridge.giftLink, object: nil)
        nc.addObserver(self, selector: #selector(giftIfPending), name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "ready":
            flush()
            Task { @MainActor in Store.shared.handle(["op": "status"]) }
            if Notifier.shared.pendingOpen { openAsk() }
            giftIfPending()
            giftHintOnce()
            notifState()
            checkNotif()
        case "schedule":
            guard let data = try? JSONSerialization.data(withJSONObject: body),
                  let plan = try? JSONDecoder().decode(Notifier.Plan.self, from: data) else { return }
            Notifier.shared.apply(plan)
        case "store":
            Task { @MainActor in Store.shared.handle(body) }
        case "shareImage":
            // 인증 사진: share sheet (Instagram, save to Photos, ...)
            if let b64 = body["data"] as? String, let data = Data(base64Encoded: b64), let img = UIImage(data: data) {
                DispatchQueue.main.async { self.share(img) }
            }
        case "noise":
            Noise.shared.handle(body)
        case "haptic":
            // long-press on a jelly and each 30-min part picked while dragging
            let style: UIImpactFeedbackGenerator.FeedbackStyle = (body["style"] as? String) == "light" ? .light : .medium
            DispatchQueue.main.async { UIImpactFeedbackGenerator(style: style).impactOccurred() }
        case "giftPaste":
            // the person tapped 「선물 받기」: read the copied gift link (iOS asks to allow the paste)
            let code = Bridge.giftCode(in: UIPasteboard.general.string ?? "") ?? ""
            web?.evaluateJavaScript("window.haruGift && window.haruGift('\(code)', true)", completionHandler: nil)
        case "openSettings":
            // 「알림이 꺼져 있어요」: straight to 하루젤리's notification switch in the phone's settings
            let raw: String
            if #available(iOS 16.0, *) { raw = UIApplication.openNotificationSettingsURLString } else { raw = UIApplication.openSettingsURLString }
            if let url = URL(string: raw) { DispatchQueue.main.async { UIApplication.shared.open(url) } }
        case "asked":
            // answered inside the app: clear that question from the notification list
            Notifier.shared.clearDelivered()
        default:
            break
        }
    }

    func share(_ img: UIImage) {
        guard let web = web, var top = web.window?.rootViewController else { return }
        while let p = top.presentedViewController { top = p }
        let vc = UIActivityViewController(activityItems: [img], applicationActivities: nil)
        vc.popoverPresentationController?.sourceView = web
        top.present(vc, animated: true)
    }

    /// Store answers (prices, purchase result, 이용권 status) go to window.haruStore.on(...)
    func toStore(_ msg: [String: Any]) {
        guard let web = web, let data = try? JSONSerialization.data(withJSONObject: msg),
              let json = String(data: data, encoding: .utf8) else { return }
        web.evaluateJavaScript("window.haruStore && window.haruStore.on(\(json))", completionHandler: nil)
    }

    /// Hand answers picked on the notification (or the Watch) to the web app.
    @objc func flush() {
        guard let web = web else { return }
        let q = Notifier.shared.queue()
        guard !q.isEmpty, let data = try? JSONSerialization.data(withJSONObject: q),
              let json = String(data: data, encoding: .utf8) else { return }
        web.evaluateJavaScript("window.haruNative ? window.haruNative.apply(\(json)) : -1") { result, error in
            if error == nil, let n = result as? Int, n >= 0 { Notifier.shared.clearQueue() }
        }
    }

    /// The app faded the focus sound out by itself (2 hours, or another jelly picked): turn the button off.
    @objc func noiseStopped() {
        web?.evaluateJavaScript("window.haruNoise && window.haruNoise.stopped()", completionHandler: nil)
    }

    /// Notifications allowed or switched off: the web screen shows 「알림이 꺼져 있어요」 when they are off.
    @objc func notifState() {
        let s = Notifier.shared.auth
        guard !s.isEmpty else { return }
        web?.evaluateJavaScript("window.haruNotifState && window.haruNotifState('\(s)')", completionHandler: nil)
    }

    /// Coming back from the phone's settings, the switch may have changed.
    @objc func checkNotif() { Notifier.shared.checkAuth() }

    /// A tap on the banner can arrive before the page is visible; try again once the app is in front.
    @objc func openIfPending() {
        if Notifier.shared.pendingOpen { openAsk() }
    }

    @objc func openAsk() {
        guard let web = web else { return }
        web.evaluateJavaScript("window.haruNative ? (document.dispatchEvent(new CustomEvent('haru-ask')), 1) : -1") { result, _ in
            if let n = result as? Int, n == 1 { Notifier.shared.pendingOpen = false }
        }
    }

    // A gift link (harujelly://gift?code=ABCD2345) opened the app: show that gift on the web screen.
    static let giftLink = Notification.Name("haru.giftLink")
    static var pendingGift: String?

    static func open(_ url: URL) {
        guard url.scheme == "harujelly", url.host == "gift",
              let raw = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first(where: { $0.name == "code" })?.value else { return }
        let code = raw.uppercased().filter { ($0 >= "A" && $0 <= "Z") || ($0 >= "0" && $0 <= "9") }
        guard code.count == 8 else { return }
        pendingGift = code
        NotificationCenter.default.post(name: giftLink, object: nil)
    }

    /// A gift link looks like https://…/g/ABCD2345, …?gift=ABCD2345 or harujelly://gift?code=ABCD2345.
    static func giftCode(in text: String) -> String? {
        let t = text.uppercased()
        for mark in ["/G/", "GIFT=", "CODE="] {
            guard let r = t.range(of: mark) else { continue }
            let code = String(t[r.upperBound...].prefix { ($0 >= "A" && $0 <= "Z") || ($0 >= "0" && $0 <= "9") })
            if code.count == 8 { return code }
        }
        return nil
    }

    /// First open after install: someone who came from a gift link has that link copied on the phone.
    /// Looking only at "is there a web address copied" does not read it and shows no iOS prompt,
    /// so people who just downloaded the app never see anything.
    func giftHintOnce() {
        let key = "haru.giftHintDone"
        guard !UserDefaults.standard.bool(forKey: key) else { return }
        UserDefaults.standard.set(true, forKey: key)
        guard Bridge.pendingGift == nil else { return }
        UIPasteboard.general.detectPatterns(for: [.probableWebURL]) { [weak self] result in
            guard case .success(let found) = result, found.contains(.probableWebURL) else { return }
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
                self?.web?.evaluateJavaScript("window.haruGiftHint && window.haruGiftHint()", completionHandler: nil)
            }
        }
    }

    /// The link can arrive before the page is ready; keep the code until the page has taken it.
    @objc func giftIfPending() {
        guard let web = web, let code = Bridge.pendingGift else { return }
        web.evaluateJavaScript("window.haruGift ? (window.haruGift('\(code)'), 1) : -1") { result, _ in
            if let n = result as? Int, n == 1, Bridge.pendingGift == code { Bridge.pendingGift = nil }
        }
    }

    // Links to other sites open in Safari.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = action.request.url, url.host != WebContainer.url.host, action.navigationType == .linkActivated {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
        } else {
            decisionHandler(.allow)
        }
    }
}
