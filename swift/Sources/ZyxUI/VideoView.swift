import AVFoundation
import AVKit
import SwiftUI

/// How the app saves a video, set once at its top: Photos on the iPhone, Downloads on the Mac. ZyxUI never touches
/// the photo library itself, so an app that does not set it asks for no permission and shows no save button.
public struct SaveVideo: Sendable {
    /// The button's words, for VoiceOver and the tooltip, such as "Save to Photos".
    public let label: String
    /// Saves the file at `url`, a dev.zyx.tw address, and throws when it could not.
    public let run: @Sendable (URL) async throws -> Void
    /// Which files it takes: Photos takes an MP4, not a WebM.
    public let takes: @Sendable (URL) -> Bool

    public init(label: String, takes: @escaping @Sendable (URL) -> Bool = { _ in true },
                run: @escaping @Sendable (URL) async throws -> Void) {
        self.label = label
        self.takes = takes
        self.run = run
    }
}

extension EnvironmentValues {
    /// The app's way to save a video; nil shows no save button.
    @Entry public var saveVideo: SaveVideo?
}

/// A video block (SPEC, Videos): whole, in its own proportion under the pictures' height cap, its first frame or
/// poster with a play button until a tap starts it in place, with sound. The player exists only once it plays, so a
/// conversation full of videos costs only their first frames.
struct VideoView: View {
    let video: Video
    @Environment(\.pageAddress) private var address
    @Environment(\.saveVideo) private var saveVideo
    @State private var still: LoadedPicture?
    @State private var player: AVPlayer?
    @State private var viewport: CGFloat = 0
    /// The width the video takes: a capped portrait is narrower than the block, and its caption row follows it.
    @State private var shown: CGFloat?

    var body: some View {
        if let url = address.video(video.src) {
            VStack(alignment: .leading, spacing: Space.tight) {
                let ratio = (still?.size ?? video.size).map { $0.width / $0.height } ?? 16 / 9
                PictureFrame(ratio: ratio, cap: viewport > 0 ? viewport * WholeImage.screenShare : nil) {
                    ZStack {
                        if let player {
                            VideoPlayer(player: player)
                        } else {
                            if let still {
                                Image(decorative: still.image, scale: 1).resizable().aspectRatio(ratio, contentMode: .fit)
                            } else {
                                Rectangle().fill(.fill.tertiary)
                            }
                            Button("Play", systemImage: "play.fill") { play(url) }
                                .labelStyle(.iconOnly)
                                .font(.title2)
                                .buttonStyle(.glass)
                                .buttonBorderShape(.circle)
                                .controlSize(.large)
                        }
                    }
                    .clipShape(.rect(cornerRadius: Corner.picture))
                }
                .onGeometryChange(for: CGFloat.self) { $0.bounds(of: .scrollView)?.height ?? 0 } action: { viewport = $0 }
                .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { shown = $0 }
                .accessibilityElement(children: .contain)
                .accessibilityLabel(video.alt ?? "")
                HStack(alignment: .firstTextBaseline, spacing: Space.small) {
                    if let caption = video.caption {
                        Text(caption).font(.footnote).foregroundStyle(.secondary)
                    }
                    Spacer(minLength: 0)
                    if let saveVideo, saveVideo.takes(url) { SaveVideoButton(url: url, save: saveVideo) }
                }
                .frame(width: shown)
            }
            .task(id: url) { still = await first(url) }
            .onDisappear { player?.pause() }
        } else if let alt = video.alt, !alt.isEmpty {
            Text(alt).font(.footnote).foregroundStyle(.secondary)
        }
    }

    /// Starts the video in place, with its sound even when the phone is set to silent.
    private func play(_ url: URL) {
        VideoSound.prepare()
        let player = AVPlayer(url: url)
        self.player = player
        player.play()
    }

    /// The poster, or else the video's first frame, upright; its size is the video's proportion.
    private func first(_ url: URL) async -> LoadedPicture? {
        if let poster = video.poster, let posterURL = address.picture(poster) {
            return await LoadedPicture.load(posterURL)
        }
        let generator = AVAssetImageGenerator(asset: AVURLAsset(url: url))
        generator.appliesPreferredTrackTransform = true
        let side = CGFloat(LoadedPicture.longest)
        generator.maximumSize = CGSize(width: side, height: side)
        guard let (image, _) = try? await generator.image(at: .zero) else { return nil }
        return LoadedPicture(image: image, pixels: CGSize(width: image.width, height: image.height))
    }
}

/// Saves a video with the app's `SaveVideo`, and says how it went: a check when saved, a mark when it failed.
struct SaveVideoButton: View {
    let url: URL
    let save: SaveVideo
    @State private var state = Progress.ready

    enum Progress { case ready, saving, saved, failed }

    var body: some View {
        Button(save.label, systemImage: symbol) {
            state = .saving
            Task {
                do {
                    try await save.run(url)
                    state = .saved
                } catch {
                    state = .failed
                }
            }
        }
        .labelStyle(.iconOnly)
        .buttonStyle(.borderless)
        .disabled(state == .saving || state == .saved)
        .help(save.label)
        .accessibilityValue(state == .saved ? "Saved" : state == .failed ? "Failed" : "")
    }

    private var symbol: String {
        switch state {
        case .ready, .saving: "square.and.arrow.down"
        case .saved: "checkmark"
        case .failed: "exclamationmark.triangle"
        }
    }
}
