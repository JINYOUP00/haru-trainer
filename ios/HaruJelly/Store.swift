import Foundation
import StoreKit
import UIKit

/// 하루젤리 이용권: monthly / yearly subscription (the app itself gives 7 free days first)
/// and one-month / one-year gift passes (one-time purchases bought for a friend: register them in
/// App Store Connect as Consumable, outside the 「하루젤리 이용권」 subscription group).
/// The web screen asks for prices, buys, restores, and gets told whether 이용권 is active.
@MainActor
final class Store {
    static let shared = Store()
    static let monthly = "io.github.jinyoup00.harujelly.plus.monthly"
    static let yearly = "io.github.jinyoup00.harujelly.plus.yearly"
    static let giftYear = "io.github.jinyoup00.harujelly.gift.year"
    static let giftMonth = "io.github.jinyoup00.harujelly.gift.month"
    static let all = [monthly, yearly, giftYear, giftMonth]

    /// Sends a JSON message to the web screen (set by Bridge).
    var send: (([String: Any]) -> Void)?
    private var products: [String: Product] = [:]
    private var updates: Task<Void, Never>?

    private init() {
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let t) = result { await t.finish() }
                await self?.pushStatus()
            }
        }
    }

    func handle(_ body: [String: Any]) {
        let op = body["op"] as? String ?? ""
        Task {
            switch op {
            case "products": await loadProducts()
            case "status": await pushStatus()
            case "buy": if let id = body["id"] as? String { await buy(id) }
            case "restore":
                try? await AppStore.sync()
                await pushStatus()
            case "manage":
                if let scene = UIApplication.shared.connectedScenes.first as? UIWindowScene {
                    try? await AppStore.showManageSubscriptions(in: scene)
                }
                await pushStatus()
            default: break
            }
        }
    }

    private func loadProducts() async {
        guard let list = try? await Product.products(for: Store.all) else {
            send?(["event": "products", "ok": false]); return
        }
        var out: [[String: Any]] = []
        for p in list {
            products[p.id] = p
            var o: [String: Any] = ["id": p.id, "price": p.displayPrice, "name": p.displayName]
            // the web screen offers a gift only when its product is a one-time purchase, never a subscription
            o["kind"] = p.type == .autoRenewable ? "sub" : "once"
            if let sub = p.subscription {
                o["unit"] = sub.subscriptionPeriod.unit == .year ? "year" : "month"
                if let intro = sub.introductoryOffer, intro.paymentMode == .freeTrial {
                    o["trialDays"] = intro.period.unit == .day ? intro.period.value : intro.period.value * 7
                    o["trialOk"] = await sub.isEligibleForIntroOffer
                }
            }
            out.append(o)
        }
        send?(["event": "products", "ok": true, "list": out])
    }

    private func buy(_ id: String) async {
        if products[id] == nil, let found = try? await Product.products(for: [id]) {
            for p in found { products[p.id] = p }
        }
        guard let p = products[id] else { send?(["event": "buy", "id": id, "ok": false, "error": "noproduct"]); return }
        do {
            switch try await p.purchase() {
            case .success(let result):
                guard case .verified(let t) = result else {
                    send?(["event": "buy", "id": id, "ok": false, "error": "verify"]); return
                }
                await t.finish()
                // a gift pass comes back with Apple's signed purchase record: the server checks it
                // before it makes the gift link, so a link can only come from a real purchase
                send?(["event": "buy", "id": id, "ok": true, "tx": String(t.id), "jws": result.jwsRepresentation])
                await pushStatus()
            case .userCancelled:
                send?(["event": "buy", "id": id, "ok": false, "error": "cancel"])
            case .pending:
                send?(["event": "buy", "id": id, "ok": false, "error": "pending"])
            @unknown default:
                send?(["event": "buy", "id": id, "ok": false, "error": "unknown"])
            }
        } catch {
            send?(["event": "buy", "id": id, "ok": false, "error": "fail"])
        }
    }

    /// Tells the web screen whether 이용권 is on, until when, and whether it is still the free trial.
    func pushStatus() async {
        var best: Transaction?
        for await result in Transaction.currentEntitlements {
            guard case .verified(let t) = result, t.revocationDate == nil,
                  t.productID == Store.monthly || t.productID == Store.yearly else { continue }
            if best == nil || (t.expirationDate ?? .distantPast) > (best?.expirationDate ?? .distantPast) { best = t }
        }
        var o: [String: Any] = ["event": "status", "plus": best != nil]
        if let t = best {
            o["product"] = t.productID
            if let e = t.expirationDate { o["until"] = Int(e.timeIntervalSince1970 * 1000) }
            if #available(iOS 17.2, *) { o["trial"] = t.offer?.paymentMode == .freeTrial }
            else { o["trial"] = t.offerType == .introductory }
        }
        send?(o)
    }
}
