import AVFoundation

/// A video's sound plays when the person starts it: on the iPhone even with the ring switch on silent, as the
/// Photos app does. The Mac has no session to set.
enum VideoSound {
    static func prepare() {
        #if os(iOS)
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)
        try? AVAudioSession.sharedInstance().setActive(true)
        #endif
    }
}
