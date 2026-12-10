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

@Test func canvasFieldsComeThrough() throws {
    let page = try JSONDecoder().decode(Page.self, from: fixture("edges.json"))
    #expect(page.names.map(\.id) == ["goal", "net", "cost", "demo", "open", "b6"])
    #expect(page.names.first?.title == "Goal")
    #expect(page.edges.count == 6 && page.edges[4].to == "/wiselab-net#hex" && page.edges[4].dashed == true)
    #expect(page.blocks[1] == .diagram)
    #expect(page.blocks[3] == .frame(src: "/tui-ideas.html"))
    #expect(page.blocks[4] == .button(label: "Open the full map", href: "/wiselab-net"))
    let address = PageAddress(id: "plan")
    #expect(address.open("/wiselab-net")?.absoluteString == "https://dev.zyx.tw/wiselab-net")
    #expect(address.open("demo.html")?.absoluteString == "https://dev.zyx.tw/plan/demo.html")
    #expect(address.open("//evil.example") == nil)
    #expect(address.open("javascript:x") == nil)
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

@Test func picturesCarryTheirSize() throws {
    let page = try JSONDecoder().decode(Page.self, from: fixture("article.json"))
    let pictures = page.blocks.compactMap { if case .images(let items) = $0 { items } else { nil } }.flatMap { $0 }
    #expect(pictures.first?.size == CGSize(width: 1280, height: 800))
    // A size that is not a number drops the size, never the picture.
    let data = Data(#"{"v":1,"blocks":[{"type":"images","items":[{"src":"a.png","width":"wide","height":0},{"src":"b.png","width":3,"height":2}]}]}"#.utf8)
    let odd = try JSONDecoder().decode(Page.self, from: data)
    guard case .images(let items) = odd.blocks.first else { Issue.record("not images"); return }
    #expect(items[0].size == nil && items[0].src == "a.png")
    #expect(items[1].size == CGSize(width: 3, height: 2))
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
