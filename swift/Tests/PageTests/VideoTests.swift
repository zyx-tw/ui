import Foundation
import Testing
@testable import ZyxUI

@Test func aVideoBlockDecodes() throws {
    let page = try JSONDecoder().decode(Page.self, from: fixture("article.json"))
    let video = try #require(page.blocks.compactMap { if case .video(let v) = $0 { v } else { nil } }.first)
    #expect(video.src == "walkthrough.mp4")
    #expect(video.poster == "walkthrough.jpg")
    #expect(video.size == CGSize(width: 1280, height: 720))
    #expect(video.duration == 12.5)
}

@Test func aVideoWithoutASourceIsShownAsJSON() throws {
    let block = try JSONDecoder().decode(Block.self, from: Data(#"{"type":"video","poster":"a.jpg"}"#.utf8))
    guard case .unknown = block else { Issue.record("decoded as \(block)"); return }
}

@Test func aVideoPlaysFromThePageOrDevOnly() {
    let page = PageAddress(id: "dance-1210")
    #expect(page.video("result.mp4")?.absoluteString == "https://dev.zyx.tw/dance-1210/result.mp4")
    #expect(page.video("clip.webm")?.absoluteString == "https://dev.zyx.tw/dance-1210/clip.webm")
    #expect(page.video("https://dev.zyx.tw/other/a.mp4")?.absoluteString == "https://dev.zyx.tw/other/a.mp4")
    #expect(page.video("https://evil.example/a.mp4") == nil)
    #expect(page.video("../a.mp4") == nil)
    #expect(page.video("result.mov") == nil)
    // A chat reply has no page: only dev.zyx.tw URLs.
    #expect(PageAddress(id: nil).video("result.mp4") == nil)
}
