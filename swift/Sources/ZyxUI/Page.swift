import Foundation

// The page format v1 tree (registry/zyx/page/SPEC.md), as Swift values.
// Renderers draw only these. A block that does not decode is kept as its JSON.

/// Any JSON value, so an unknown block is kept whole and can be shown as it is.
public indirect enum JSON: Codable, Equatable, Sendable {
    case null, bool(Bool), number(Double), string(String), array([JSON]), object([String: JSON])

    public init(from decoder: Decoder) throws {
        let c = try decoder.singleValueContainer()
        if c.decodeNil() { self = .null }
        else if let b = try? c.decode(Bool.self) { self = .bool(b) }
        else if let n = try? c.decode(Double.self) { self = .number(n) }
        else if let s = try? c.decode(String.self) { self = .string(s) }
        else if let a = try? c.decode([JSON].self) { self = .array(a) }
        else { self = .object(try c.decode([String: JSON].self)) }
    }

    public func encode(to encoder: Encoder) throws {
        var c = encoder.singleValueContainer()
        switch self {
        case .null: try c.encodeNil()
        case .bool(let b): try c.encode(b)
        case .number(let n): try c.encode(n)
        case .string(let s): try c.encode(s)
        case .array(let a): try c.encode(a)
        case .object(let o): try c.encode(o)
        }
    }

    /// Indented, keys sorted: how an unknown block is shown.
    public var pretty: String {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
        return (try? encoder.encode(self)).flatMap { String(data: $0, encoding: .utf8) } ?? ""
    }
}

public struct Picture: Codable, Equatable, Sendable {
    public let src: String
    public let alt: String?
    public let caption: String?
    /// The picture's size in pixels, upright. dev.zyx.tw fills it in so a renderer reserves the space before the picture loads.
    public let width: Double?
    public let height: Double?

    public init(src: String, alt: String? = nil, caption: String? = nil, width: Double? = nil, height: Double? = nil) {
        self.src = src
        self.alt = alt
        self.caption = caption
        self.width = width
        self.height = height
    }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        src = try c.decode(String.self, forKey: .src)
        alt = try c.decodeIfPresent(String.self, forKey: .alt)
        caption = try c.decodeIfPresent(String.self, forKey: .caption)
        // A size that is not a number only costs the reserved space, never the picture.
        width = try? c.decodeIfPresent(Double.self, forKey: .width)
        height = try? c.decodeIfPresent(Double.self, forKey: .height)
    }

    /// The size when both sides are known and positive.
    public var size: CGSize? {
        guard let width, let height, width > 0, height > 0 else { return nil }
        return CGSize(width: width, height: height)
    }
}

/// A video block: one video, whole, played in place (SPEC, Videos).
public struct Video: Decodable, Equatable, Sendable {
    public let src: String
    public let poster: String?
    public let alt: String?
    public let caption: String?
    /// The video's size in pixels, upright, and its length in seconds. dev.zyx.tw fills them in.
    public let width: Double?
    public let height: Double?
    public let duration: Double?

    public init(src: String, poster: String? = nil, alt: String? = nil, caption: String? = nil,
                width: Double? = nil, height: Double? = nil, duration: Double? = nil) {
        self.src = src
        self.poster = poster
        self.alt = alt
        self.caption = caption
        self.width = width
        self.height = height
        self.duration = duration
    }

    private enum Key: String, CodingKey { case src, poster, alt, caption, width, height, duration }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Key.self)
        src = try c.decode(String.self, forKey: .src)
        poster = try c.decodeIfPresent(String.self, forKey: .poster)
        alt = try c.decodeIfPresent(String.self, forKey: .alt)
        caption = try c.decodeIfPresent(String.self, forKey: .caption)
        // A size or a length that is not a number only costs the reserved space, never the video.
        width = try? c.decodeIfPresent(Double.self, forKey: .width)
        height = try? c.decodeIfPresent(Double.self, forKey: .height)
        duration = try? c.decodeIfPresent(Double.self, forKey: .duration)
    }

    /// The size when both sides are known and positive.
    public var size: CGSize? {
        guard let width, let height, width > 0, height > 0 else { return nil }
        return CGSize(width: width, height: height)
    }
}

/// `level` colors only a dot or a bar; the value is always written too.
public enum Level: String, Codable, Sendable { case low, mid, high }

public struct Stat: Codable, Equatable, Sendable {
    public let label: String
    public let value: String
    public let icon: String?
    public let level: Level?
    public let progress: Double?
}

public struct Source: Codable, Equatable, Sendable {
    public let label: String
    public let url: String?
}

/// A table cell: a number sorts as one and aligns right.
public enum Cell: Codable, Equatable, Sendable {
    case text(String), number(Double)

    public init(from decoder: Decoder) throws {
        let c = try decoder.singleValueContainer()
        if let n = try? c.decode(Double.self) { self = .number(n) } else { self = .text(try c.decode(String.self)) }
    }

    public func encode(to encoder: Encoder) throws {
        var c = encoder.singleValueContainer()
        switch self {
        case .text(let s): try c.encode(s)
        case .number(let n): try c.encode(n)
        }
    }

    public var label: String {
        switch self {
        case .text(let s): s
        case .number(let n): n.rounded() == n && abs(n) < 1e15 ? String(Int64(n)) : String(n)
        }
    }

    public static func < (a: Cell, b: Cell) -> Bool {
        switch (a, b) {
        case (.number(let x), .number(let y)): x < y
        case (.number, .text): true
        case (.text, .number): false
        case (.text(let x), .text(let y)): x.localizedStandardCompare(y) == .orderedAscending
        }
    }
}

public struct Option: Equatable, Sendable {
    public let name: String
    public let image: String?
    public let summary: String?
    public let points: [String]
    public let pick: Bool
}

public enum Block: Decodable, Equatable, Sendable {
    case text(md: String)
    case images([Picture])
    case video(Video)
    case table(columns: [String], rows: [[Cell]], caption: String?)
    case card(title: String, subtitle: String?, value: String?, image: String?, icon: String?, href: String?)
    case stats([Stat])
    case link(url: String, title: String?, site: String?)
    case sources([Source])
    case option(Option)
    /// A button that opens `href`: an https URL or a path on dev.zyx.tw.
    case button(label: String, href: String)
    /// A web page inside the page: a stored file, a path on dev.zyx.tw or an https URL. The app opens it.
    case frame(src: String)
    /// A Diagram v1 picture. The app opens the page on the web to draw it.
    case diagram
    /// A type this renderer does not know, or a known type with bad fields: drawn as its JSON.
    case unknown(JSON)

    private enum Key: String, CodingKey {
        case type, md, items, columns, rows, caption, title, subtitle, value, image, icon, href, url, site, name, summary,
             points, pick, label, src, spec
    }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Key.self)
        do {
            switch try c.decode(String.self, forKey: .type) {
            case "text":
                self = .text(md: try c.decode(String.self, forKey: .md))
            case "images":
                self = .images(try Self.some(c.decode([Picture].self, forKey: .items)))
            case "video":
                self = .video(try Video(from: decoder))
            case "table":
                let columns = try Self.some(c.decode([String].self, forKey: .columns))
                self = .table(columns: columns, rows: try c.decode([[Cell]].self, forKey: .rows),
                              caption: try c.decodeIfPresent(String.self, forKey: .caption))
            case "card":
                self = .card(title: try c.decode(String.self, forKey: .title),
                             subtitle: try c.decodeIfPresent(String.self, forKey: .subtitle),
                             value: try c.decodeIfPresent(String.self, forKey: .value),
                             image: try c.decodeIfPresent(String.self, forKey: .image),
                             icon: try c.decodeIfPresent(String.self, forKey: .icon),
                             href: try c.decodeIfPresent(String.self, forKey: .href))
            case "stats":
                self = .stats(try Self.some(c.decode([Stat].self, forKey: .items)))
            case "link":
                let url = try c.decode(String.self, forKey: .url)
                guard url.hasPrefix("https://") else { throw DecodingError.dataCorruptedError(forKey: .url, in: c, debugDescription: "not https") }
                self = .link(url: url, title: try c.decodeIfPresent(String.self, forKey: .title),
                             site: try c.decodeIfPresent(String.self, forKey: .site))
            case "sources":
                self = .sources(try Self.some(c.decode([Source].self, forKey: .items)))
            case "option":
                self = .option(Option(name: try c.decode(String.self, forKey: .name),
                                      image: try c.decodeIfPresent(String.self, forKey: .image),
                                      summary: try c.decodeIfPresent(String.self, forKey: .summary),
                                      points: try c.decodeIfPresent([String].self, forKey: .points) ?? [],
                                      pick: try c.decodeIfPresent(Bool.self, forKey: .pick) ?? false))
            case "button":
                let href = try c.decode(String.self, forKey: .href)
                guard href.hasPrefix("https://") || href.hasPrefix("/") else { throw DecodingError.dataCorruptedError(forKey: .href, in: c, debugDescription: "not https or a path") }
                self = .button(label: try c.decode(String.self, forKey: .label), href: href)
            case "frame":
                self = .frame(src: try c.decode(String.self, forKey: .src))
            case "diagram":
                _ = try c.decode(JSON.self, forKey: .spec)
                self = .diagram
            default:
                self = .unknown(try JSON(from: decoder))
            }
        } catch {
            self = .unknown(try JSON(from: decoder))
        }
    }

    /// A list the spec says holds at least one item.
    private static func some<T>(_ items: [T]) throws -> [T] {
        guard !items.isEmpty else { throw DecodingError.dataCorrupted(.init(codingPath: [], debugDescription: "empty")) }
        return items
    }
}

public enum PageLayout: String, Sendable, CaseIterable {
    case article, compare, table, deck, canvas, blank

    /// The app draws these natively; the others open in a web view.
    public var native: Bool { self == .article || self == .compare || self == .table }
}

/// A line from a block to another block, page or path (SPEC.md, Canvas).
public struct Edge: Decodable, Equatable, Sendable {
    public let from: String
    public let to: String
    public let label: String?
    public let dashed: Bool?
}

public struct Page: Decodable, Equatable, Sendable {
    public let v: Int
    public let layout: PageLayout
    public let title: String
    public let deck: String?
    public let src: String?
    public let blocks: [Block]
    /// Each block's `id` (or `b<n>`) and `title`, in the order of `blocks`.
    public let names: [BlockName]
    public let edges: [Edge]
    /// The block id the page names as its start, as written.
    public let entry: String?

    /// The block a reader starts on: the page's `entry` when it names a block, else the first block.
    public var start: String? {
        if let entry, names.contains(where: { $0.id == entry }) { return entry }
        return names.first?.id
    }

    public init(v: Int = 1, layout: PageLayout = .article, title: String = "", deck: String? = nil, src: String? = nil,
                blocks: [Block]) {
        self.v = v
        self.layout = layout
        self.title = title
        self.deck = deck
        self.src = src
        self.blocks = blocks
        names = blocks.indices.map { BlockName(id: "b\($0 + 1)", title: nil) }
        edges = []
        entry = nil
    }

    private enum Key: String, CodingKey { case v, layout, title, deck, src, blocks, edges, entry }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Key.self)
        v = try c.decodeIfPresent(Int.self, forKey: .v) ?? 1
        // A missing or unknown layout is an article.
        layout = (try? c.decodeIfPresent(String.self, forKey: .layout)).flatMap { $0.flatMap(PageLayout.init) } ?? .article
        title = (try? c.decodeIfPresent(String.self, forKey: .title)) ?? ""
        deck = try? c.decodeIfPresent(String.self, forKey: .deck)
        src = try? c.decodeIfPresent(String.self, forKey: .src)
        blocks = try c.decodeIfPresent([Block].self, forKey: .blocks) ?? []
        let raw = (try? c.decodeIfPresent([BlockName.Raw].self, forKey: .blocks)) ?? []
        names = blocks.indices.map { i in
            let r = i < raw.count ? raw[i] : nil
            let id = r?.id.flatMap { $0.wholeMatch(of: /[a-z0-9-]{1,64}/) != nil ? $0 : nil } ?? "b\(i + 1)"
            let title = r?.title.flatMap { $0.trimmingCharacters(in: .whitespaces).isEmpty ? nil : $0 }
            return BlockName(id: id, title: title)
        }
        edges = (try? c.decodeIfPresent([Edge].self, forKey: .edges)) ?? []
        entry = try? c.decodeIfPresent(String.self, forKey: .entry)
    }

    /// The title of the block with this id, for a line that leads to it.
    public func title(of id: String) -> String? {
        names.first { $0.id == id }?.title
    }

    /// A chat reply: the same body without front matter, as an article with no title.
    public static func reply(_ text: String) -> Page {
        let data = (try? JSONEncoder().encode(PageSource.tree(reply: text))) ?? Data()
        return (try? JSONDecoder().decode(Page.self, from: data)) ?? Page(blocks: [.text(md: text)])
    }
}

/// A block's name: its id for edges and links, its title for lists and reading.
public struct BlockName: Equatable, Sendable {
    public let id: String
    public let title: String?

    struct Raw: Decodable {
        let id: String?
        let title: String?
        private enum Key: String, CodingKey { case id, title }
        init(from decoder: Decoder) throws {
            let c = try decoder.container(keyedBy: Key.self)
            id = try? c.decodeIfPresent(String.self, forKey: .id)
            title = try? c.decodeIfPresent(String.self, forKey: .title)
        }
    }
}

/// Where a page's pictures and files live on dev.zyx.tw.
public struct PageAddress: Sendable, Equatable {
    public static let site = URL(string: "https://dev.zyx.tw")!

    /// The page's id, or nil for a chat reply.
    public let id: String?

    public init(id: String?) { self.id = id }

    /// The page on the web, `https://dev.zyx.tw/<id>`.
    public var web: URL? { id.map { Self.site.appending(path: $0) } }

    /// The tree the app draws, `https://dev.zyx.tw/<id>.json`.
    public var tree: URL? { id.map { Self.site.appending(path: "\($0).json") } }

    /// A picture's address: a file stored with the page, or an `https://dev.zyx.tw/` URL. Anything else is nil.
    public func picture(_ src: String) -> URL? {
        if src.hasPrefix("https://dev.zyx.tw/") { return URL(string: src) }
        // A path on dev.zyx.tw, as a page's Markdown writes its pictures: `/<page>/<file>`.
        if src.wholeMatch(of: /\/[a-z0-9-]+\/[a-z0-9-]+\.(png|jpg|jpeg|webp|gif|svg)/) != nil {
            return Self.site.appending(path: String(src.dropFirst()))
        }
        guard let id, src.wholeMatch(of: /[a-z0-9-]+\.(png|jpg|jpeg|webp|gif|svg)/) != nil else { return nil }
        return Self.site.appending(path: id).appending(path: src)
    }

    /// Where a video's `src` points: a dev.zyx.tw URL, or an MP4 or WebM stored with the page. Nil draws its alt text.
    public func video(_ src: String) -> URL? {
        if src.hasPrefix("https://dev.zyx.tw/") { return URL(string: src) }
        guard let id, src.wholeMatch(of: /[a-z0-9-]+\.(mp4|webm)/) != nil else { return nil }
        return Self.site.appending(path: id).appending(path: src)
    }

    /// A page's own HTML file (`src` of canvas and blank).
    public func file(_ name: String) -> URL? {
        guard let id, name.wholeMatch(of: /[a-z0-9-]+\.html/) != nil else { return nil }
        return Self.site.appending(path: id).appending(path: name)
    }

    /// Where a button's `href` or a frame's `src` goes: an https URL, a path on dev.zyx.tw, or a file stored with the page.
    public func open(_ target: String) -> URL? {
        if target.hasPrefix("https://") { return URL(string: target) }
        if target.hasPrefix("/"), !target.hasPrefix("//") { return URL(string: Self.site.absoluteString + target) }
        return file(target)
    }

    /// The id in a link to a page, such as `https://dev.zyx.tw/router-compare-1207`.
    public static func id(in url: URL) -> String? {
        guard url.scheme == "https", url.host() == "dev.zyx.tw" else { return nil }
        let parts = url.path().split(separator: "/")
        guard parts.count == 1, let id = parts.first.map(String.init),
              id.wholeMatch(of: /[a-z0-9-]{1,64}/) != nil else { return nil }
        return id
    }

    /// Every page linked in a text, in order, each once.
    public static func ids(in text: String) -> [String] {
        var seen: [String] = []
        for match in text.matches(of: /https:\/\/dev\.zyx\.tw\/[a-z0-9-]{1,64}(?![a-z0-9.\/-])/) {
            if let url = URL(string: String(match.output)), let id = id(in: url), !seen.contains(id) { seen.append(id) }
        }
        return seen
    }
}

/// The SF Symbol for each icon name in the spec. An unknown name draws nothing.
public enum PageIcon {
    public static func symbol(_ name: String?) -> String? {
        switch name {
        case "sun": "sun.max"
        case "cloud": "cloud"
        case "rain": "cloud.rain"
        case "wind": "wind"
        case "check": "checkmark"
        case "cross": "xmark"
        case "alert": "exclamationmark.triangle"
        case "clock": "clock"
        case "key": "key"
        case "link": "link"
        case "file": "doc"
        case "cart": "cart"
        case "package": "shippingbox"
        case "chart": "chart.bar"
        default: nil
        }
    }
}
