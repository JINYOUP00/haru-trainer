import SwiftUI
import UIKit

/// One jelly button. `same` is the 「계속」 jelly (keep the current activity).
struct Tile: Identifiable, Equatable {
    let c: String
    let s: String
    let hex: String
    var same = false
    var id: String { (same ? "=" : "") + c + "|" + s }

    var label: String { same ? L10n.t("keep") : L10n.act(s) }
    var color: Color { Color(hexString: hex) ?? Color(hex: Tile.cat[c] ?? 0xCDB9A0) }
    var dark: Bool { color.isDark }

    static let cat: [String: UInt32] = ["work": 0x3E4558, "grow": 0xB8C47E, "health": 0x7CC3DA, "rel": 0xF4A47F, "fun": 0xF7CF5C, "life": 0xCDB9A0]
    static let defaults: [Tile] = [
        .init(c: "health", s: "운동", hex: "#7CC3DA"), .init(c: "grow", s: "독서", hex: "#B8C47E"),
        .init(c: "fun", s: "SNS", hex: "#F7CF5C"), .init(c: "life", s: "식사", hex: "#F39A4B"),
        .init(c: "life", s: "집안일", hex: "#CDB9A0"), .init(c: "rel", s: "친구", hex: "#F4A47F"),
        .init(c: "work", s: "업무", hex: "#3E4558"),
    ]
}

/// What a question offers: the current activity (if any) and the other jellies.
struct Ask {
    var cur: Tile?
    var tiles: [Tile]

    var all: [Tile] { (cur.map { [$0] } ?? []) + tiles }

    init(cur: Tile?, tiles: [Tile]) { self.cur = cur; self.tiles = tiles }

    init(userInfo: [AnyHashable: Any]) {
        func tile(_ a: Any?) -> Tile? {
            guard let r = a as? [String], r.count >= 2 else { return nil }
            return Tile(c: r[0], s: r[1], hex: r.count > 2 ? r[2] : "")
        }
        var cur = tile(userInfo["cur"])
        cur?.same = true
        let list = (userInfo["btns"] as? [Any])?.compactMap(tile) ?? []
        self.cur = cur
        self.tiles = list.isEmpty ? Tile.defaults.filter { $0.s != cur?.s } : list
    }

    private static let key = "lastAsk"
    func save() {
        let rows = all.map { [$0.c, $0.s, $0.hex, $0.same ? "1" : ""] }
        UserDefaults.standard.set(rows, forKey: Ask.key)
    }
    static func last() -> Ask? {
        guard let rows = UserDefaults.standard.array(forKey: key) as? [[String]], !rows.isEmpty else { return nil }
        let tiles = rows.filter { $0.count == 4 }.map { Tile(c: $0[0], s: $0[1], hex: $0[2], same: $0[3] == "1") }
        return Ask(cur: tiles.first(where: { $0.same }), tiles: tiles.filter { !$0.same })
    }
}

/// Square jellies, two per row, filling the screen; the rest continue below.
struct JellyGrid: View {
    let tiles: [Tile]
    let onPick: (Tile) -> Void

    var body: some View {
        ScrollView {
            LazyVGrid(columns: [GridItem(.flexible(), spacing: 6), GridItem(.flexible(), spacing: 6)], spacing: 6) {
                ForEach(tiles) { tile in
                    Button { onPick(tile) } label: { JellyTile(tile: tile) }
                        .buttonStyle(Squish())
                }
            }
            .padding(.horizontal, 2)
        }
    }
}

struct JellyTile: View {
    let tile: Tile

    var body: some View {
        let ink = tile.dark ? Color(hex: 0xF4F0E7) : Color(hex: 0x253A30)
        ZStack {
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .fill(LinearGradient(colors: [tile.color.mix(.white, 0.28), tile.color], startPoint: .top, endPoint: .bottom))
            // soft shine on top, like the jellies in the app
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .fill(RadialGradient(colors: [.white.opacity(0.5), .clear], center: UnitPoint(x: 0.32, y: 0.18), startRadius: 0, endRadius: 46))
            // a little shade at the bottom
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .fill(LinearGradient(colors: [.clear, .black.opacity(0.14)], startPoint: UnitPoint(x: 0.5, y: 0.7), endPoint: .bottom))
            VStack(spacing: 5) {
                JellyFace(dark: tile.dark).frame(width: 30, height: 18)
                Text(tile.label)
                    .font(.system(size: 17, weight: .heavy, design: .rounded))
                    .foregroundColor(ink)
                    .lineLimit(1).minimumScaleFactor(0.6)
                    .padding(.horizontal, 4)
            }
        }
        .aspectRatio(1, contentMode: .fit)
        .overlay(
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .stroke(Color(hex: 0xF7CF5C), lineWidth: tile.same ? 2.5 : 0)
        )
    }
}

/// The question with a big jelly of the current activity, and 네 / 아니요 right below.
struct YesNo: View {
    let cur: Tile
    let title: String
    let onYes: () -> Void
    let onNo: () -> Void

    var body: some View {
        VStack(spacing: 8) {
            ZStack {
                Ellipse()
                    .fill(RadialGradient(colors: [.white.opacity(0.45), .clear], center: UnitPoint(x: 0.35, y: 0.25), startRadius: 0, endRadius: 40))
                    .background(Ellipse().fill(cur.color))
                JellyFace(dark: cur.dark).frame(width: 24, height: 13).offset(y: -4)
            }
            .frame(width: 70, height: 58)
            Text(title.isEmpty ? L10n.t("ask") : title)
                .font(.system(size: 17, weight: .heavy, design: .rounded))
                .multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.7)
            HStack(spacing: 6) {
                Button(action: onYes) {
                    Text(L10n.t("yes"))
                        .font(.system(size: 18, weight: .heavy, design: .rounded))
                        .foregroundColor(cur.dark ? Color(hex: 0xF4F0E7) : Color(hex: 0x253A30))
                        .frame(maxWidth: .infinity).padding(.vertical, 11)
                        .background(RoundedRectangle(cornerRadius: 18, style: .continuous).fill(cur.color))
                        .overlay(RoundedRectangle(cornerRadius: 18, style: .continuous).stroke(Color(hex: 0xF7CF5C), lineWidth: 2))
                }
                .buttonStyle(Squish())
                Button(action: onNo) {
                    Text(L10n.t("no"))
                        .font(.system(size: 18, weight: .heavy, design: .rounded))
                        .foregroundColor(.white)
                        .frame(maxWidth: .infinity).padding(.vertical, 11)
                        .background(RoundedRectangle(cornerRadius: 18, style: .continuous).fill(Color(white: 0.17)))
                }
                .buttonStyle(Squish())
            }
        }
    }
}

/// Two dot eyes and a small smile.
struct JellyFace: View {
    let dark: Bool
    var body: some View {
        let ink = dark ? Color(hex: 0xF4F0E7) : Color(hex: 0x253A30)
        GeometryReader { g in
            let w = g.size.width, h = g.size.height
            ZStack {
                Capsule().fill(ink).frame(width: w * 0.2, height: h * 0.5).position(x: w * 0.2, y: h * 0.25)
                Capsule().fill(ink).frame(width: w * 0.2, height: h * 0.5).position(x: w * 0.8, y: h * 0.25)
                Path { p in
                    p.move(to: CGPoint(x: w * 0.36, y: h * 0.62))
                    p.addQuadCurve(to: CGPoint(x: w * 0.64, y: h * 0.62), control: CGPoint(x: w * 0.5, y: h * 1.05))
                }
                .stroke(ink, style: StrokeStyle(lineWidth: 2.2, lineCap: .round))
            }
        }
    }
}

/// A jelly squish when pressed.
struct Squish: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(x: configuration.isPressed ? 1.06 : 1, y: configuration.isPressed ? 0.9 : 1)
            .animation(.spring(response: 0.25, dampingFraction: 0.5), value: configuration.isPressed)
    }
}

extension Color {
    init(hex: UInt32) {
        self.init(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255)
    }
    init?(hexString: String) {
        var s = hexString.trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") { s.removeFirst() }
        guard s.count == 6, let v = UInt32(s, radix: 16) else { return nil }
        self.init(hex: v)
    }
    private var rgb: (Double, Double, Double) {
        let u = UIColor(self)
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        u.getRed(&r, green: &g, blue: &b, alpha: &a)
        return (Double(r), Double(g), Double(b))
    }
    /// Dark jellies (like 업무) get light eyes and text.
    var isDark: Bool { let (r, g, b) = rgb; return 0.299 * r + 0.587 * g + 0.114 * b < 0.45 }
    func mix(_ other: Color, _ amount: Double) -> Color {
        let (r1, g1, b1) = rgb, (r2, g2, b2) = other.rgb
        return Color(red: r1 + (r2 - r1) * amount, green: g1 + (g2 - g1) * amount, blue: b1 + (b2 - b1) * amount)
    }
}
