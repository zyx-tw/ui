import Foundation
import Testing
@testable import ZyxUI

@Test func aPictureAloneOnItsLineIsDrawn() {
    let md = "左邊是改之前。\n\n## 首頁\n\n![首頁](/zyx-work-tabs-1210/home.png)\n\n## 側欄"
    #expect(TextView.parts(md) == [
        .words("左邊是改之前。\n\n## 首頁"),
        .picture(src: "/zyx-work-tabs-1210/home.png", alt: "首頁"),
        .words("## 側欄"),
    ])
}

@Test func aPictureInALineOrInCodeStaysWords() {
    #expect(TextView.parts("see ![a](a.png) here") == [.words("see ![a](a.png) here")])
    #expect(TextView.parts("```\n![a](a.png)\n```") == [.words("```\n![a](a.png)\n```")])
}

@Test func aPagesPathOnTheSiteIsAPicture() {
    let address = PageAddress(id: "other")
    #expect(address.picture("/zyx-work-tabs-1210/home.png")?.absoluteString == "https://dev.zyx.tw/zyx-work-tabs-1210/home.png")
    #expect(address.picture("/../etc/passwd.png") == nil)
}
