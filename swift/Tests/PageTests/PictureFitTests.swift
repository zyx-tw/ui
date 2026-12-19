import SwiftUI
import Testing
@testable import ZyxUI

/// A picture in a card keeps its own proportion and is never cut: a portrait is capped in height and narrower, a
/// panorama takes the width and is short.
@MainActor
struct PictureFitTests {
    /// The width a chat card gets on an iPhone, and 70% of an iPhone's scroll view.
    static let width: CGFloat = 350
    static let cap: CGFloat = 0.7 * 760

    @Test func aPortraitIsCappedAndNarrowerNotCut() {
        // The 1080x1920 frame of the Christmas tree.
        let size = WholeImage.fit(ratio: 1080 / 1920, width: Self.width, cap: Self.cap)
        #expect(size.height == Self.cap)
        #expect(abs(size.width / size.height - 1080 / 1920) < 0.001)
        #expect(size.width < Self.width)
    }

    @Test func aPanoramaTakesTheWidthAndIsShort() {
        let size = WholeImage.fit(ratio: 4000 / 1000, width: Self.width, cap: Self.cap)
        #expect(size == CGSize(width: Self.width, height: Self.width / 4))
    }

    @Test func withNoScrollViewTheCapIsThreeWidths() {
        let size = WholeImage.fit(ratio: 1 / 10, width: 100, cap: nil)
        #expect(size == CGSize(width: 30, height: 300))
    }

    /// The frame the layout gives, rendered: the picture's proportion, never the card's.
    @Test(arguments: [(CGFloat(1080), CGFloat(1920)), (4000, 1000)])
    func theFrameHasThePicturesProportion(pixels: (CGFloat, CGFloat)) throws {
        let ratio = pixels.0 / pixels.1
        let view = PictureFrame(ratio: ratio, cap: Self.cap) { Color.red }
        let renderer = ImageRenderer(content: view)
        renderer.proposedSize = ProposedViewSize(width: Self.width, height: nil)
        renderer.scale = 1
        let image = try #require(renderer.cgImage)
        // The bitmap rounds each side up to a whole pixel.
        let fit = WholeImage.fit(ratio: ratio, width: Self.width, cap: Self.cap)
        #expect(abs(CGFloat(image.width) - fit.width) < 1, "drawn \(image.width)x\(image.height) for \(pixels)")
        #expect(abs(CGFloat(image.height) - fit.height) < 1, "drawn \(image.width)x\(image.height) for \(pixels)")
    }

    /// SPEC, Pictures 3: half its pixels, so it stays sharp; an old 1x capture keeps its own size, up to 390.
    @Test(arguments: [(CGFloat(2560), CGFloat(1280)), (1170, 585), (780, 390), (390, 390), (300, 300), (600, 390)])
    func aPictureShowsNoWiderThanHalfItsPixels(pixels: CGFloat, widest: CGFloat) {
        #expect(WholeImage.widest(pixels: pixels) == widest)
    }

    /// The frame of an `images` picture, offered more than it may take, is its widest and keeps its proportion.
    @Test func aCappedFrameIsNarrowerThanItsCell() throws {
        let view = PictureFrame(ratio: 2, cap: nil, widest: WholeImage.widest(pixels: 600)) { Color.red }
        let renderer = ImageRenderer(content: view)
        renderer.proposedSize = ProposedViewSize(width: 1000, height: nil)
        renderer.scale = 1
        let image = try #require(renderer.cgImage)
        #expect(image.width == 390)
        #expect(image.height == 195)
    }
}
