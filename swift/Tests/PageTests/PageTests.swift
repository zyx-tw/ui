import Foundation
import Testing
@testable import ZyxUI

/// The fixtures every converter and renderer of the format must pass.
let examples = URL(fileURLWithPath: #filePath)
    .deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
    .appending(path: "registry/zyx/page/examples")

func fixture(_ name: String) throws -> Data { try Data(contentsOf: examples.appending(path: name)) }

func names(_ suffix: String) throws -> [String] {
    try FileManager.default.contentsOfDirectory(atPath: examples.path).filter { $0.hasSuffix(suffix) }.sorted()
}

@Test func everyExampleDecodes() throws {
    let all = try names(".json")
    #expect(all.count >= 8)
    for name in all {
        let page = try JSONDecoder().decode(Page.self, from: fixture(name))
        #expect(page.v == 1, "\(name)")
        // The examples hold one deliberately unknown block, in reply-edges, and no other.
        let unknown = page.blocks.filter { if case .unknown = $0 { true } else { false } }.count
        #expect(unknown == (name == "reply-edges.json" ? 1 : 0), "\(name): \(unknown) unknown")
    }
}

@Test func layoutsComeThrough() throws {
    for layout in PageLayout.allCases {
        let page = try JSONDecoder().decode(Page.self, from: fixture("\(layout.rawValue).json"))
        #expect(page.layout == layout)
    }
}

@Test func replyConverterMatchesTheWeb() throws {
    for name in try names(".md").filter({ $0.hasPrefix("reply") }) {
        let source = try String(contentsOf: examples.appending(path: name), encoding: .utf8)
        let expected = try JSONDecoder().decode(JSON.self, from: fixture(name.replacingOccurrences(of: ".md", with: ".json")))
        #expect(PageSource.tree(reply: source) == expected, "\(name)")
    }
}

@Test func badBlocksAreKept() throws {
    let data = Data(#"{"v":1,"blocks":[{"type":"card"},{"type":"link","url":"javascript:x"},{"type":"stats","items":[]},{"type":"x","a":1}]}"#.utf8)
    let page = try JSONDecoder().decode(Page.self, from: data)
    #expect(page.blocks.count == 4)
    #expect(page.blocks.allSatisfy { if case .unknown = $0 { true } else { false } })
    #expect(page.layout == .article && page.title == "")
}

@Test func picturesStayOnDevZyxTw() {
    let page = PageAddress(id: "router-1207")
    #expect(page.picture("ax3000.jpg")?.absoluteString == "https://dev.zyx.tw/router-1207/ax3000.jpg")
    #expect(page.picture("https://dev.zyx.tw/a/b.png")?.absoluteString == "https://dev.zyx.tw/a/b.png")
    #expect(page.picture("https://evil.example/x.png") == nil)
    #expect(page.picture("../x.png") == nil)
    #expect(PageAddress(id: nil).picture("ax3000.jpg") == nil)
    #expect(page.file("viewer.html")?.absoluteString == "https://dev.zyx.tw/router-1207/viewer.html")
}

@Test func pageLinksInAReply() {
    let text = "看這頁 https://dev.zyx.tw/router-1207 ，還有 https://dev.zyx.tw/a.html 與 https://dev.zyx.tw/router-1207 和 https://dev.zyx.tw/x/y.png"
    #expect(PageAddress.ids(in: text) == ["router-1207"])
}

@Test func cellsSortAndRead() {
    #expect(Cell.number(3) < Cell.number(10))
    #expect(Cell.text("a2") < Cell.text("a10"))
    #expect(Cell.number(2490).label == "2490")
    #expect(Cell.number(2.5).label == "2.5")
}
