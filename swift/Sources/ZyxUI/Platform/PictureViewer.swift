import SwiftUI
#if os(macOS)
import AppKit
#endif

extension View {
    /// Shows `picture` alone when `isPresented`: full screen on the iPhone, a sheet as large as the screen allows on
    /// the Mac.
    @ViewBuilder
    func pictureViewer(isPresented: Binding<Bool>, picture: LoadedPicture?, alt: String?) -> some View {
        #if os(iOS)
        fullScreenCover(isPresented: isPresented) {
            if let picture { PictureViewer(picture: picture, alt: alt) }
        }
        #else
        sheet(isPresented: isPresented) {
            if let picture {
                let size = PictureViewer.sheet(picture.size)
                PictureViewer(picture: picture, alt: alt).frame(width: size.width, height: size.height)
            }
        }
        #endif
    }
}

/// A picture on its own, whole, on black. A tap, the close button or Escape closes it.
struct PictureViewer: View {
    let picture: LoadedPicture
    let alt: String?
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        ZStack(alignment: .topTrailing) {
            Color.black.ignoresSafeArea()
            Image(decorative: picture.image, scale: 1)
                .resizable()
                .aspectRatio(contentMode: .fit)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .accessibilityLabel(alt ?? "")
                .accessibilityAddTraits(.isImage)
            Button("Close", systemImage: "xmark") { dismiss() }
                .labelStyle(.iconOnly)
                .buttonStyle(.glass)
                .buttonBorderShape(.circle)
                .keyboardShortcut(.cancelAction)
                .padding(Space.medium)
        }
        .contentShape(.rect)
        .onTapGesture { dismiss() }
    }

    #if os(macOS)
    /// The share of the screen the Mac's sheet may take.
    static let screenShare: CGFloat = 0.9

    /// The picture's own size in points, scaled down to fit `screenShare` of the screen.
    static func sheet(_ pixels: CGSize) -> CGSize {
        let screen = NSScreen.main?.visibleFrame.size ?? CGSize(width: 1440, height: 900)
        let scale = NSScreen.main?.backingScaleFactor ?? 2
        let size = CGSize(width: pixels.width / scale, height: pixels.height / scale)
        let room = min(1, screen.width * screenShare / size.width, screen.height * screenShare / size.height)
        return CGSize(width: size.width * room, height: size.height * room)
    }
    #endif
}
