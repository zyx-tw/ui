// swift-tools-version: 6.2
import PackageDescription

// ZyxUI: ui.zyx.tw's components for SwiftUI. The same names and the same page
// format as the web registry, drawn the way each Apple platform draws.
let package = Package(
    name: "ZyxUI",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "ZyxUI", targets: ["ZyxUI"]),
    ],
    targets: [
        .target(name: "ZyxUI", path: "swift/Sources/ZyxUI"),
        // Reads the page fixtures in registry/zyx/page/examples, the same files the web tests read.
        .testTarget(name: "PageTests", dependencies: ["ZyxUI"], path: "swift/Tests/PageTests"),
    ]
)
