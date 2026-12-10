import Foundation
import Testing
@testable import ZyxUI

@Test func aPageStartsOnItsEntry() throws {
    let report = try JSONDecoder().decode(Page.self, from: fixture("report.json"))
    #expect(report.entry == "summary" && report.start == "summary")
    // Without an entry, or with one that names no block, the first block.
    let plain = try JSONDecoder().decode(Page.self, from: fixture("edges.json"))
    #expect(plain.start == "goal")
    let wrong = try JSONDecoder().decode(Page.self, from: Data(#"{"v":1,"entry":"nope","blocks":[{"type":"text","md":"a"}]}"#.utf8))
    #expect(wrong.start == "b1")
}

@Test func markdownBlocksKeepInlineMarks() {
    let md = "## Plan\n\nBuy the **AX3000** at `-60 dBm`.\nSee [it](https://example.com).\n\n- one *thing*\n2. two\n> said\n\n```\ncode **raw**\n```"
    #expect(MarkdownPart.parse(md) == [
        .heading("Plan"),
        .paragraph("Buy the **AX3000** at `-60 dBm`.\nSee [it](https://example.com)."),
        .item(marker: "•", text: "one *thing*"),
        .item(marker: "2.", text: "two"),
        .quote("said"),
        .code("code **raw**"),
    ])
    // Inline marks become runs with their own presentation.
    let bold = MarkdownRenderer.inline("a **b**")
    #expect(bold.runs.contains { $0.inlinePresentationIntent == .stronglyEmphasized })
    let link = MarkdownRenderer.inline("[it](https://example.com)")
    #expect(link.runs.contains { $0.link?.absoluteString == "https://example.com" })
}
