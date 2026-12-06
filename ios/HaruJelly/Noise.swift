import AVFoundation
import UIKit

/// 마음 리셋 sounds made on the phone (no sound files): 1 min 852 Hz tone, 5 min 40 Hz pulse, 10 min 12 Hz alpha beat
/// (plus older brown / pink / white noise kinds). Plays on with the screen locked (UIBackgroundModes audio),
/// mixes with other apps' sound, fades in, and slowly fades away at the end by itself.
final class Noise {
    static let shared = Noise()
    /// Told when the app stopped the sound by itself, so the button on the web screen turns off.
    static let didStop = Notification.Name("haruNoiseDidStop")

    private let engine = AVAudioEngine()
    private var node: AVAudioSourceNode?
    private var kind = "brown"
    private var target: Float = 0
    private var fadeTimer: Timer?
    private var limitTimer: Timer?
    private(set) var isOn = false

    // generator state, shared with the audio thread through a pointer (no Swift exclusivity checks)
    private let g: UnsafeMutablePointer<Gen> = {
        let p = UnsafeMutablePointer<Gen>.allocate(capacity: 1)
        p.initialize(to: Gen())
        return p
    }()

    private init() {
        let nc = NotificationCenter.default
        // a phone call etc. stops the engine: start again afterwards if the sound is still on
        nc.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] n in
            guard let self = self, self.isOn,
                  let raw = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                  AVAudioSession.InterruptionType(rawValue: raw) == .ended else { return }
            try? AVAudioSession.sharedInstance().setActive(true)
            try? self.engine.start()
        }
    }

    private struct Gen {
        var kind = 0 // 0 brown, 1 pink, 2 white
        var b0: Float = 0, b1: Float = 0, b2: Float = 0, b3: Float = 0, b4: Float = 0, b5: Float = 0, b6: Float = 0, last: Float = 0
        var gain: Float = 0       // current (smoothed)
        var want: Float = 0       // where gain is heading
        var step: Float = 0.00001 // change per sample
        var hpA: Float = 0.9845, hx: Float = 0, hy: Float = 0 // 120 Hz high-pass
        var seed: UInt32 = 2463534242
        var h2Prev: Float = 0
        var ph: Float = 0, phInc: Float = 852 / 48000
        var aL: Float = 0, aR: Float = 0, aM: Float = 0, aLi: Float = 220 / 48000, aRi: Float = 232 / 48000, aMi: Float = 12 / 48000
        var cph: Float = 0, cInc: Float = 400 / 48000, pph: Float = 0, pInc: Float = 40 / 48000
        var h2A: Float = 0.79, h2x1: Float = 0, h2y1: Float = 0, h2y2: Float = 0 // 2 kHz high-pass, twice (high sound)
        /// 12 Hz alpha: 220 Hz left / 232 Hz right (12 Hz beat with earphones) + a gentle 12 Hz swell for the speaker
        mutating func nextStereo() -> (Float, Float) {
            aL += aLi; if aL > 1 { aL -= 1 }
            aR += aRi; if aR > 1 { aR -= 1 }
            aM += aMi; if aM > 1 { aM -= 1 }
            let sw = 0.8 + 0.2 * sinf(2 * Float.pi * aM)
            if gain < want { gain = min(want, gain + step) } else if gain > want { gain = max(want, gain - step) }
            return (sinf(2 * Float.pi * aL) * sw * gain, sinf(2 * Float.pi * aR) * sw * gain)
        }
        mutating func next() -> Float {
            // fast random (no system calls on the audio thread)
            seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5
            let w = Float(seed) / Float(UInt32.max) * 2 - 1
            var x: Float
            switch kind {
            case 5:
                // 40 Hz pulse ("두두두두"): a 400 Hz tone switched on and off 40 times a second
                cph += cInc; if cph > 1 { cph -= 1 }
                pph += pInc; if pph > 1 { pph -= 1 }
                let e: Float = pph < 0.5 ? powf(sinf(Float.pi * pph / 0.5), 2) : 0
                let t = sinf(2 * Float.pi * cph) * e
                if gain < want { gain = min(want, gain + step) } else if gain > want { gain = max(want, gain - step) }
                return t * gain
            case 4:
                // soft pure 852 Hz tone (마음 리셋)
                ph += phInc; if ph > 1 { ph -= 1 }
                let t = sinf(2 * Float.pi * ph)
                if gain < want { gain = min(want, gain + step) } else if gain > want { gain = max(want, gain - step) }
                return t * gain
            case 3:
                // bright high-frequency hiss: white noise with everything under ~2 kHz cut away
                h2y1 = h2A * (h2y1 + w - h2x1); let prev = h2y2
                h2y2 = h2A * (h2y2 + h2y1 - h2Prev); h2Prev = h2y1; h2x1 = w
                _ = prev
                x = h2y2 * 0.48
                if gain < want { gain = min(want, gain + step) } else if gain > want { gain = max(want, gain - step) }
                return max(-1, min(1, x * gain))
            case 2:
                x = w
            case 1:
                b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759
                b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856
                b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898
                x = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926
            default:
                last = (last + 0.02 * w) / 1.02; x = last
            }
            // cut the deepest rumble (phone speakers can't play it), then even out loudness
            hy = hpA * (hy + x - hx); hx = x
            x = hy * (kind == 0 ? 4.7 : kind == 1 ? 0.152 : 0.35)
            if gain < want { gain = min(want, gain + step) } else if gain > want { gain = max(want, gain - step) }
            return max(-1, min(1, x * gain))
        }
    }

    private static let trim: [String: Float] = ["brown": 1, "pink": 0.8, "white": 0.55, "high": 0.8 / 1.1, "tone": 1, "gamma": 1, "alpha": 1]
    private static let limit: TimeInterval = 2 * 3600
    private static var rate: Float { let r = AVAudioSession.sharedInstance().sampleRate; return Float(r > 0 ? r : 44100) }

    /// From the web screen: ["on": true, "kind": "brown", "vol": 0.3] or ["on": false, "slow": true]
    func handle(_ body: [String: Any]) {
        let on = body["on"] as? Bool ?? false
        DispatchQueue.main.async {
            if on {
                let k = body["kind"] as? String ?? "brown"
                let v = (body["vol"] as? NSNumber)?.floatValue ?? 0.5
                let secs = (body["secs"] as? NSNumber)?.doubleValue
                let endFade = (body["endFade"] as? NSNumber)?.doubleValue ?? 0
                self.play(kind: k, vol: v, secs: secs, endFade: endFade)
            } else {
                let fade = (body["fade"] as? NSNumber)?.floatValue
                self.stop(slow: body["slow"] as? Bool ?? false, fade: fade)
            }
        }
    }

    private func level(_ vol: Float) -> Float {
        if kind == "tone" { return pow(max(0, min(1, vol)), 1.5) * 0.18 }
        if kind == "alpha" { return pow(max(0, min(1, vol)), 1.5) * 0.35 }
        if kind == "gamma" { return pow(max(0, min(1, vol)), 1.5) * 0.4 }
        return pow(max(0, min(1, vol)), 1.4) * (Noise.trim[kind] ?? 1) * 1.1
    }

    private func play(kind k: String, vol: Float, secs: Double? = nil, endFade: Double = 0) {
        let wasOn = isOn
        kind = Noise.trim[k] != nil ? k : "brown"
        target = level(vol)
        let kindIndex = ["brown": 0, "pink": 1, "white": 2, "high": 3, "tone": 4, "gamma": 5, "alpha": 6][kind] ?? 0
        if !wasOn {
            do {
                try AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
                try AVAudioSession.sharedInstance().setActive(true)
            } catch { return }
            let sr = Noise.rate
            let rc = 1 / (2 * Float.pi * 120)
            g.pointee.hpA = rc / (rc + 1 / sr)
            let rc2 = 1 / (2 * Float.pi * 2000)
            g.pointee.h2A = rc2 / (rc2 + 1 / sr)
            g.pointee.phInc = 852 / sr
            g.pointee.cInc = 400 / sr
            g.pointee.pInc = 40 / sr
            g.pointee.aLi = 220 / sr; g.pointee.aRi = 232 / sr; g.pointee.aMi = 12 / sr
            if node == nil {
                let n = AVAudioSourceNode { [unowned self] _, _, frameCount, abl -> OSStatus in
                    let bufs = UnsafeMutableAudioBufferListPointer(abl)
                    let stereo = self.g.pointee.kind == 6 && bufs.count > 1
                    for f in 0..<Int(frameCount) {
                        if stereo {
                            let (l, r) = self.g.pointee.nextStereo()
                            bufs[0].mData?.assumingMemoryBound(to: Float.self)[f] = l
                            bufs[1].mData?.assumingMemoryBound(to: Float.self)[f] = r
                        } else {
                            let s = self.g.pointee.next()
                            for b in bufs { b.mData?.assumingMemoryBound(to: Float.self)[f] = s }
                        }
                    }
                    return noErr
                }
                let fmt = AVAudioFormat(standardFormatWithSampleRate: Double(sr), channels: 2)
                engine.attach(n)
                engine.connect(n, to: engine.mainMixerNode, format: fmt)
                node = n
            }
            if !engine.isRunning { g.pointee.gain = 0 }
            g.pointee.kind = kindIndex
            g.pointee.want = target
            g.pointee.step = target / (sr * 3) // 3 s fade-in
            do { try engine.start() } catch { return }
            isOn = true
            limitTimer?.invalidate()
            // a timed sound (마음 리셋 60 s) ends a little after the screen's own fade; otherwise the 2-hour limit
            // a timed sound (마음 리셋) slowly fades away over its last endFade seconds, even with the screen locked
            let at = secs.map { max(1, $0 - endFade) } ?? Noise.limit
            let fade = Float(secs == nil ? 6 : max(1, endFade))
            limitTimer = Timer.scheduledTimer(withTimeInterval: at, repeats: false) { [weak self] _ in self?.autoStop(fade: fade, tell: secs == nil) }
        } else if g.pointee.kind != kindIndex {
            let sr = Noise.rate
            // switch sound: dip down, change, come back
            g.pointee.want = 0; g.pointee.step = max(g.pointee.gain, 0.0001) / (sr * 0.3)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { [weak self] in
                guard let self = self, self.isOn else { return }
                self.g.pointee.kind = kindIndex; self.g.pointee.want = self.target; self.g.pointee.step = max(self.target, 0.0001) / (sr * 0.6)
            }
        } else {
            let sr = Noise.rate
            g.pointee.want = target; g.pointee.step = max(abs(target - g.pointee.gain), 0.0001) / (sr * 0.15)
        }
    }

    private func stop(slow: Bool, fade: Float? = nil) {
        guard isOn else { return }
        isOn = false
        limitTimer?.invalidate()
        let sr = Noise.rate
        let secs: Float = fade ?? (slow ? 6 : 0.8)
        g.pointee.want = 0; g.pointee.step = max(g.pointee.gain, 0.0001) / (sr * secs)
        fadeTimer?.invalidate()
        fadeTimer = Timer.scheduledTimer(withTimeInterval: TimeInterval(secs) + 0.2, repeats: false) { [weak self] _ in
            guard let self = self, !self.isOn else { return }
            self.engine.pause()
            try? AVAudioSession.sharedInstance().setActive(false, options: [.notifyOthersOnDeactivation])
        }
    }

    /// 2 hours, or another jelly picked from the notification / Watch: fade out and tell the web screen.
    func autoStop(fade: Float = 6, tell: Bool = true) {
        DispatchQueue.main.async {
            guard self.isOn else { return }
            self.stop(slow: true, fade: fade)
            // a timed sound ends together with the screen's countdown, so only tell the screen otherwise
            if tell { NotificationCenter.default.post(name: Noise.didStop, object: nil) }
        }
    }
}
