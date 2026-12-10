import ImageIO
import SwiftUI
#if os(macOS)
import AppKit
#endif

// One view per block type in the page format. They follow the app's DESIGN.md:
// system text styles, gray fills for content, corners from `Corner`.

/// How a `text` block's Markdown is drawn. The app may pass its own, so a page reads
/// like its chat. The default draws headings, lists, quotes, code and paragraphs,
/// each with inline bold, italic, code and links, as the web does. Pictures never load.
public struct MarkdownRenderer: Sendable {
    let draw: @MainActor @Sendable (String) -> AnyView

    public init(_ draw: @escaping @MainActor @Sendable (String) -> AnyView) { self.draw = draw }

    public static let plain = MarkdownRenderer { md in
        AnyView(MarkdownBlocks(parts: MarkdownPart.parse(md)).frame(maxWidth: .infinity, alignment: .leading))
    }

    static func inline(_ md: String) -> AttributedString {
        (try? AttributedString(markdown: md, options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace)))
            ?? AttributedString(md)
    }
}

/// The blocks of a text block's Markdown, enough to draw it: no nesting.
enum MarkdownPart: Equatable {
    case heading(String)
    case paragraph(String)
    case item(marker: String, text: String)
    case quote(String)
    case code(String)

    static func parse(_ md: String) -> [MarkdownPart] {
        var parts: [MarkdownPart] = []
        var lines: [String] = []
        var code: [String]?
        func flush() {
            let text = lines.joined(separator: "\n").trimmingCharacters(in: .whitespacesAndNewlines)
            if !text.isEmpty { parts.append(.paragraph(text)) }
            lines = []
        }
        for raw in md.split(separator: "\n", omittingEmptySubsequences: false).map(String.init) {
            let line = raw.trimmingCharacters(in: .whitespaces)
            if line.hasPrefix("```") {
                if let open = code {
                    parts.append(.code(open.joined(separator: "\n")))
                    code = nil
                } else {
                    flush()
                    code = []
                }
                continue
            }
            if code != nil { code!.append(raw); continue }
            if line.isEmpty { flush(); continue }
            if let m = line.wholeMatch(of: /#{1,6}\s+(.+)/) {
                flush(); parts.append(.heading(String(m.1)))
            } else if let m = line.wholeMatch(of: /[-*+]\s+(.+)/) {
                flush(); parts.append(.item(marker: "•", text: String(m.1)))
            } else if let m = line.wholeMatch(of: /(\d+)[.)]\s+(.+)/) {
                flush(); parts.append(.item(marker: "\(m.1).", text: String(m.2)))
            } else if let m = line.wholeMatch(of: />\s?(.*)/) {
                flush(); parts.append(.quote(String(m.1)))
            } else {
                lines.append(line)
            }
        }
        if let open = code { parts.append(.code(open.joined(separator: "\n"))) }
        flush()
        return parts
    }
}

struct MarkdownBlocks: View {
    let parts: [MarkdownPart]

    var body: some View {
        VStack(alignment: .leading, spacing: Space.medium) {
            ForEach(Array(parts.enumerated()), id: \.offset) { _, part in
                switch part {
                case .heading(let text):
                    Text(MarkdownRenderer.inline(text)).font(.headline).padding(.top, Space.small)
                case .paragraph(let text):
                    Text(MarkdownRenderer.inline(text))
                case .item(let marker, let text):
                    HStack(alignment: .firstTextBaseline, spacing: Space.small) {
                        Text(marker).monospacedDigit().foregroundStyle(.secondary)
                        Text(MarkdownRenderer.inline(text))
                    }
                case .quote(let text):
                    Text(MarkdownRenderer.inline(text))
                        .foregroundStyle(.secondary)
                        .padding(.leading, Space.medium)
                        .overlay(alignment: .leading) { Rectangle().fill(.separator).frame(width: 1) }
                case .code(let text):
                    ScrollView(.horizontal) {
                        Text(text).font(.footnote.monospaced()).padding(Space.medium)
                    }
                    .background(.fill.tertiary, in: .rect(cornerRadius: Corner.inner))
                }
            }
        }
    }
}

extension EnvironmentValues {
    @Entry var pageMarkdown: MarkdownRenderer = .plain
    @Entry var pageAddress = PageAddress(id: nil)
}

public extension View {
    /// The Markdown renderer for the `text` blocks below.
    func pageMarkdown(_ renderer: MarkdownRenderer) -> some View { environment(\.pageMarkdown, renderer) }
}

/// One block of a page or a reply.
public struct BlockView: View {
    let block: Block
    @Environment(\.pageMarkdown) private var markdown

    public init(_ block: Block) { self.block = block }

    public var body: some View {
        switch block {
        case .text(let md): TextView(md: md)
        case .images(let items): ImagesView(items: items)
        case .table(let columns, let rows, let caption): TableView(columns: columns, rows: rows, caption: caption)
        case .card(let title, let subtitle, let value, let image, let icon, let href):
            CardView(title: title, subtitle: subtitle, value: value, image: image, icon: icon, href: href)
        case .stats(let items): StatsView(items: items)
        case .link(let url, let title, let site): LinkCard(url: url, title: title, site: site)
        case .sources(let items): SourcesView(items: items)
        case .option(let option): OptionCard(option: option)
        case .button(let label, let href): ButtonBlock(label: label, href: href)
        case .frame(let src): OpenOnWeb(target: src, symbol: "macwindow")
        case .diagram: OpenOnWeb(target: nil, symbol: "point.3.connected.trianglepath.dotted")
        case .unknown(let json): CodeBox(text: json.pretty)
        }
    }
}

/// A picture stored with the page or on dev.zyx.tw; any other address draws its alt text.
/// A `text` block: its Markdown, with a picture alone on its line (`![alt](src)`) drawn whole, as the web draws it,
/// between the words above and below it. The renderer draws the words; a picture inside a line stays its alt text.
struct TextView: View {
    let md: String
    @Environment(\.pageMarkdown) private var markdown

    var body: some View {
        VStack(alignment: .leading, spacing: Space.large) {
            ForEach(Array(Self.parts(md).enumerated()), id: \.offset) { _, part in
                switch part {
                case .words(let words): markdown.draw(words)
                case .picture(let src, let alt): MarkdownPicture(src: src, alt: alt)
                }
            }
        }
    }

    enum Part: Equatable { case words(String), picture(src: String, alt: String) }

    /// The words and the pictures alone on their lines, in order; blank runs of words dropped.
    static func parts(_ md: String) -> [Part] {
        var parts: [Part] = []
        var words: [Substring] = []
        func flush() {
            let joined = words.joined(separator: "\n").trimmingCharacters(in: .whitespacesAndNewlines)
            if !joined.isEmpty { parts.append(.words(joined)) }
            words = []
        }
        var fenced = false
        for line in md.split(separator: "\n", omittingEmptySubsequences: false) {
            if line.trimmingCharacters(in: .whitespaces).hasPrefix("```") { fenced.toggle() }
            if !fenced, let m = line.trimmingCharacters(in: .whitespaces).wholeMatch(of: /!\[(?<alt>[^\]]*)\]\((?<src>[^)\s]+)\)/) {
                flush()
                parts.append(.picture(src: String(m.output.src), alt: String(m.output.alt)))
            } else {
                words.append(line)
            }
        }
        flush()
        return parts
    }
}

/// A picture from a page's Markdown: whole, as wide as the page, in its own proportion, with the picture's corner.
struct MarkdownPicture: View {
    let src: String
    let alt: String

    var body: some View {
        WholeImage(src: src, alt: alt)
    }
}

struct PageImage: View {
    let src: String
    let alt: String?
    var corner = Corner.picture
    /// Width over height of the frame the picture fills and is cut to: a thumbnail, never content (SPEC, Pictures).
    var ratio: CGFloat = 1
    @Environment(\.pageAddress) private var address

    var body: some View {
        if let url = address.picture(src) {
            // The frame sets the size; the picture fills it and is cut to it, so it never spills out.
            Color.clear
                .aspectRatio(ratio, contentMode: .fit)
                .overlay {
                    AsyncImage(url: url) { phase in
                        if let image = phase.image {
                            image.resizable().scaledToFill()
                        } else if case .failure = phase {
                            // A file that is not there: its alt text, small, in the frame it would have filled.
                            Text(alt ?? "")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                                .padding(Space.medium)
                                .frame(maxWidth: .infinity, maxHeight: .infinity)
                                .background(.fill.quaternary)
                        } else {
                            Rectangle().fill(.fill.tertiary)
                        }
                    }
                }
                .clipShape(.rect(cornerRadius: corner))
            .accessibilityLabel(alt ?? "")
        } else if let alt, !alt.isEmpty {
            Text(alt).font(.footnote).foregroundStyle(.secondary)
        }
    }
}

/// A picture whole (SPEC, Pictures): as wide as its place, as tall as its own proportion, never cut.
/// A known size reserves the space before it loads; an unknown one holds 4:3 until it loads, then settles once.
struct WholeImage: View {
    let src: String
    let alt: String?
    var size: CGSize?
    var corner = Corner.picture
    @Environment(\.pageAddress) private var address
    @State private var loaded: LoadedPicture?
    @State private var failed = false
    /// The height of the scroll view the picture is in, when it is in one.
    @State private var viewport: CGFloat = 0
    @State private var opened = false

    /// A picture taller than this many times its width is scaled down to it.
    static let tallest: CGFloat = 3
    /// The tallest a picture grows: this share of the scroll view's height, so a portrait shows whole on one screen.
    static let screenShare: CGFloat = 0.7

    /// The size a picture of `ratio` (width over height) takes in `width`: its own proportion, never taller than
    /// `cap` or `tallest` times the width, narrower instead of cut.
    static func fit(ratio: CGFloat, width: CGFloat, cap: CGFloat?) -> CGSize {
        let tall = min(cap ?? .infinity, width * tallest)
        let height = width / ratio
        return height <= tall ? CGSize(width: width, height: height) : CGSize(width: tall * ratio, height: tall)
    }

    var body: some View {
        if let url = address.picture(src) {
            let known = loaded?.size ?? size
            let ratio = known.map { $0.width / $0.height } ?? 4 / 3
            PictureFrame(ratio: ratio, cap: viewport > 0 ? viewport * Self.screenShare : nil) {
                if let loaded {
                    Image(decorative: loaded.image, scale: 1)
                        .resizable()
                        .aspectRatio(ratio, contentMode: .fit)
                        .clipShape(.rect(cornerRadius: corner))
                        .contentShape(.rect)
                        .onTapGesture { opened = true }
                } else if failed {
                    Text(alt ?? "")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .padding(Space.medium)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .background(.fill.quaternary, in: .rect(cornerRadius: corner))
                } else {
                    RoundedRectangle(cornerRadius: corner).fill(.fill.tertiary)
                }
            }
            .onGeometryChange(for: CGFloat.self) { $0.bounds(of: .scrollView)?.height ?? 0 } action: { viewport = $0 }
            .task(id: url) {
                failed = false
                loaded = await LoadedPicture.load(url)
                failed = loaded == nil
            }
            .accessibilityElement()
            .accessibilityLabel(alt ?? "")
            .accessibilityAddTraits(loaded == nil ? .isImage : [.isImage, .isButton])
            .accessibilityAction { if loaded != nil { opened = true } }
            #if os(iOS)
            .fullScreenCover(isPresented: $opened) {
                if let loaded { PictureViewer(picture: loaded, alt: alt) }
            }
            #else
            .sheet(isPresented: $opened) {
                if let loaded { PictureViewer(picture: loaded, alt: alt) }
            }
            #endif
        } else if let alt, !alt.isEmpty {
            Text(alt).font(.footnote).foregroundStyle(.secondary)
        }
    }
}

/// Lays its content out at `WholeImage.fit` of the width it is offered, leading, so a capped picture is narrower,
/// never cut.
struct PictureFrame: Layout {
    let ratio: CGFloat
    let cap: CGFloat?

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width.flatMap { $0.isFinite ? $0 : nil } ?? Control.photoWidth
        return WholeImage.fit(ratio: ratio, width: width, cap: cap)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for view in subviews { view.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size)) }
    }
}

/// A picture on its own, whole, on black: the full screen on the iPhone, a sheet as large as the screen allows on
/// the Mac. A tap, the close button or Escape closes it.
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
        #if os(macOS)
        .frame(width: Self.mac(picture.size).width, height: Self.mac(picture.size).height)
        #endif
    }

    #if os(macOS)
    /// The picture's own size in points, scaled down to fit 90% of the screen.
    static func mac(_ pixels: CGSize) -> CGSize {
        let screen = NSScreen.main?.visibleFrame.size ?? CGSize(width: 1440, height: 900)
        let scale = NSScreen.main?.backingScaleFactor ?? 2
        let size = CGSize(width: pixels.width / scale, height: pixels.height / scale)
        let room = min(1, screen.width * 0.9 / size.width, screen.height * 0.9 / size.height)
        return CGSize(width: size.width * room, height: size.height * room)
    }
    #endif
}

/// A decoded picture, upright (its EXIF orientation applied), and its size in pixels.
struct LoadedPicture: @unchecked Sendable, Equatable {
    let image: CGImage
    var size: CGSize { CGSize(width: image.width, height: image.height) }

    static func == (a: Self, b: Self) -> Bool { a.image === b.image }

    /// The longest side kept in memory: sharp at 3x on the widest block.
    static let longest = 2400
    nonisolated(unsafe) private static let cache: NSCache<NSURL, CGImage> = {
        let cache = NSCache<NSURL, CGImage>()
        cache.countLimit = 64
        return cache
    }()

    static func load(_ url: URL) async -> LoadedPicture? {
        if let image = cache.object(forKey: url as NSURL) { return LoadedPicture(image: image) }
        guard let (data, response) = try? await URLSession.shared.data(from: url),
              (response as? HTTPURLResponse)?.statusCode ?? 200 < 400,
              let source = CGImageSourceCreateWithData(data as CFData, nil) else { return nil }
        let options: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceShouldCacheImmediately: true,
            kCGImageSourceThumbnailMaxPixelSize: longest,
        ]
        guard let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary) else { return nil }
        cache.setObject(image, forKey: url as NSURL)
        return LoadedPicture(image: image)
    }
}

/// 1 picture takes the width; 2 to 4 go 2 to a row. A row aligns at the top, each picture its own height, its caption under it.
struct ImagesView: View {
    let items: [Picture]

    var body: some View {
        let column = GridItem(.flexible(), spacing: Space.small, alignment: .topLeading)
        LazyVGrid(columns: Array(repeating: column, count: items.count == 1 ? 1 : 2), alignment: .leading, spacing: Space.medium) {
            ForEach(Array(items.enumerated()), id: \.offset) { _, item in
                VStack(alignment: .leading, spacing: Space.tight) {
                    WholeImage(src: item.src, alt: item.alt, size: item.size)
                    if let caption = item.caption {
                        Text(caption).font(.footnote).foregroundStyle(.secondary)
                    }
                }
            }
        }
    }
}

/// A table: numbers align right. With `sortable`, a tap on a header sorts by it.
struct TableView: View {
    let columns: [String]
    let rows: [[Cell]]
    let caption: String?
    var sortable = false
    @State private var sort: (column: Int, up: Bool)?

    private var sorted: [[Cell]] {
        guard let sort else { return rows }
        return rows.sorted { a, b in
            let x = sort.column < a.count ? a[sort.column] : .text("")
            let y = sort.column < b.count ? b[sort.column] : .text("")
            return sort.up ? x < y : y < x
        }
    }

    /// A cell longer than this, in characters, is prose and wraps (as on the web).
    static let prose = 16

    private func numeric(_ column: Int) -> Bool {
        rows.contains { column < $0.count && { if case .number = $0[column] { true } else { false } }($0) }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: Space.small) {
            ScrollView(.horizontal) {
                Grid(alignment: .leading, horizontalSpacing: Space.large, verticalSpacing: Space.small) {
                    GridRow {
                        ForEach(columns.indices, id: \.self) { i in
                            header(i).gridColumnAlignment(numeric(i) ? .trailing : .leading)
                        }
                    }
                    Divider()
                    ForEach(Array(sorted.enumerated()), id: \.offset) { _, row in
                        GridRow {
                            ForEach(columns.indices, id: \.self) { i in
                                let label = i < row.count ? row[i].label : ""
                                // A short cell stays on one line; prose wraps at a readable width.
                                if label.count > Self.prose {
                                    Text(label).monospacedDigit().fixedSize(horizontal: false, vertical: true)
                                        .modifier(CappedWidth(cap: 280))
                                } else {
                                    Text(label).monospacedDigit().fixedSize()
                                }
                            }
                        }
                    }
                }
                .padding(Space.large)
            }
            .scrollIndicators(.hidden)
            .background(.fill.tertiary, in: .rect(cornerRadius: Corner.bubble))
            if let caption {
                Text(caption).font(.footnote).foregroundStyle(.secondary)
            }
        }
    }

    @ViewBuilder private func header(_ i: Int) -> some View {
        let label = Text(columns[i]).font(.subheadline.weight(.semibold)).foregroundStyle(.secondary)
        if sortable {
            Button {
                withAnimation(.snappy) {
                    sort = sort?.column == i ? (i, !(sort!.up)) : (i, true)
                }
            } label: {
                HStack(spacing: Space.hairline) {
                    label
                    if sort?.column == i {
                        Image(systemName: sort!.up ? "chevron.up" : "chevron.down").font(.caption2)
                    }
                }
            }
            .buttonStyle(.plain)
        } else {
            label
        }
    }
}

/// As wide as its content, up to `cap`; wider content wraps. A horizontal scroll view
/// offers no width, so a plain `Text` there would be one long line.
struct CappedWidth: ViewModifier {
    let cap: CGFloat
    func body(content: Content) -> some View { CappedLayout(cap: cap) { content } }
}

struct CappedLayout: Layout {
    let cap: CGFloat

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard let view = subviews.first else { return .zero }
        let width = min(view.sizeThatFits(.unspecified).width, cap)
        return view.sizeThatFits(ProposedViewSize(width: width, height: nil))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        guard let view = subviews.first else { return }
        view.place(at: bounds.origin, proposal: ProposedViewSize(width: bounds.width, height: nil))
    }
}

struct CardView: View {
    let title: String
    let subtitle: String?
    let value: String?
    let image: String?
    let icon: String?
    let href: String?

    var body: some View {
        let row = HStack(spacing: Space.medium) {
            if let image {
                PageImage(src: image, alt: nil, corner: Corner.inner, ratio: 1)
                    .frame(width: Control.field, height: Control.field)
            } else if let symbol = PageIcon.symbol(icon) {
                Image(systemName: symbol).font(.title3).frame(width: Control.field, height: Control.field)
            }
            VStack(alignment: .leading, spacing: Space.hairline) {
                Text(title).font(.body.weight(.semibold))
                if let subtitle { Text(subtitle).font(.subheadline).foregroundStyle(.secondary) }
            }
            Spacer(minLength: Space.small)
            if let value { Text(value).font(.body.weight(.semibold)).monospacedDigit() }
        }
        .padding(Space.large)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.fill.tertiary, in: .rect(cornerRadius: Corner.bubble))
        .foregroundStyle(.primary)

        if let href, href.hasPrefix("https://"), let url = URL(string: href) {
            Link(destination: url) { row }.buttonStyle(.plain)
        } else {
            row
        }
    }
}

struct StatsView: View {
    let items: [Stat]

    var body: some View {
        VStack(spacing: 0) {
            ForEach(Array(items.enumerated()), id: \.offset) { index, item in
                if index > 0 { Divider() }
                // Label and value share a line when they fit; else the value goes under
                // the label, so neither is squeezed to a sliver.
                ViewThatFits(in: .horizontal) {
                    HStack(spacing: Space.small) {
                        label(item).fixedSize()
                        Spacer(minLength: Space.small)
                        value(item).fixedSize()
                    }
                    VStack(alignment: .leading, spacing: Space.hairline) {
                        label(item)
                        HStack { Spacer(minLength: 0); value(item) }
                    }
                }
                .padding(.vertical, Space.medium)
            }
        }
        .padding(.horizontal, Space.large)
        .background(.fill.tertiary, in: .rect(cornerRadius: Corner.bubble))
    }

    private func label(_ item: Stat) -> some View {
        HStack(spacing: Space.small) {
            if let symbol = PageIcon.symbol(item.icon) {
                Image(systemName: symbol).foregroundStyle(.secondary).frame(width: Control.icon)
            }
            Text(item.label)
        }
    }

    private func value(_ item: Stat) -> some View {
        HStack(spacing: Space.small) {
            if let progress = item.progress {
                ProgressView(value: min(max(progress, 0), 1))
                    .tint(item.level.map(Color.data) ?? .secondary)
                    .frame(width: 64)
            } else if let level = item.level {
                Circle().fill(Color.data(level)).frame(width: Space.small, height: Space.small)
            }
            Text(item.value).font(.body.weight(.semibold)).monospacedDigit()
        }
    }
}

struct LinkCard: View {
    let url: String
    let title: String?
    let site: String?

    var body: some View {
        if let link = URL(string: url) {
            Link(destination: link) {
                HStack(spacing: Space.medium) {
                    Image(systemName: "link").foregroundStyle(.secondary).frame(width: Control.icon)
                    VStack(alignment: .leading, spacing: Space.hairline) {
                        Text(title ?? link.host() ?? url).font(.body.weight(.semibold)).lineLimit(2)
                        Text(site ?? link.host() ?? "").font(.subheadline).foregroundStyle(.secondary)
                    }
                    Spacer(minLength: 0)
                }
                .padding(Space.large)
                .background(.fill.tertiary, in: .rect(cornerRadius: Corner.bubble))
                .foregroundStyle(.primary)
            }
            .buttonStyle(.plain)
        }
    }
}

struct SourcesView: View {
    let items: [Source]

    var body: some View {
        Flow(spacing: Space.small) {
            ForEach(Array(items.enumerated()), id: \.offset) { _, item in
                let tag = Text(item.label)
                    .font(.footnote)
                    .padding(.horizontal, Space.small)
                    .padding(.vertical, Space.tight)
                    .background(.fill.tertiary, in: .capsule)
                if let url = item.url.flatMap(URL.init(string:)), item.url?.hasPrefix("https://") == true {
                    Link(destination: url) { tag }.buttonStyle(.plain).foregroundStyle(.secondary)
                } else {
                    tag.foregroundStyle(.secondary)
                }
            }
        }
    }
}

/// One choice of a comparison. The pick carries a mark and a heavier outline.
struct OptionCard: View {
    let option: Option

    var body: some View {
        VStack(alignment: .leading, spacing: Space.medium) {
            if let image = option.image {
                WholeImage(src: image, alt: option.name, corner: Corner.inner)
            }
            HStack(alignment: .firstTextBaseline) {
                Text(option.name).font(.title3.weight(.semibold))
                Spacer(minLength: Space.small)
                if option.pick {
                    Label("推薦", systemImage: "checkmark")
                        .font(.footnote.weight(.semibold))
                        .padding(.horizontal, Space.small)
                        .padding(.vertical, Space.tight)
                        .background(.fill.secondary, in: .capsule)
                }
            }
            if let summary = option.summary {
                Text(summary).foregroundStyle(.secondary)
            }
            if !option.points.isEmpty {
                VStack(alignment: .leading, spacing: Space.tight) {
                    ForEach(Array(option.points.enumerated()), id: \.offset) { _, point in
                        Label(point, systemImage: "circle.fill")
                            .labelStyle(PointStyle())
                    }
                }
            }
        }
        .padding(Space.card)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(.fill.tertiary, in: .rect(cornerRadius: Corner.card))
        .overlay {
            if option.pick {
                RoundedRectangle(cornerRadius: Corner.card).strokeBorder(.primary.opacity(0.5), lineWidth: 1.5)
            }
        }
    }
}

private struct PointStyle: LabelStyle {
    func makeBody(configuration: Configuration) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: Space.small) {
            configuration.icon.font(.system(size: 5)).foregroundStyle(.secondary).alignmentGuide(.firstTextBaseline) { $0[VerticalAlignment.center] + 4 }
            configuration.title
        }
    }
}

/// A block this renderer does not know: its JSON, never dropped.
struct CodeBox: View {
    let text: String

    var body: some View {
        ScrollView(.horizontal) {
            Text(text).font(.footnote.monospaced()).padding(Space.medium)
        }
        .scrollIndicators(.hidden)
        .background(.fill.tertiary, in: .rect(cornerRadius: Corner.inner))
    }
}

/// Tags that wrap to the next line.
struct Flow: Layout {
    var spacing: CGFloat

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let rows = arrange(width: proposal.width ?? .infinity, subviews: subviews)
        let width = rows.map { $0.width }.max() ?? 0
        let height = rows.map { $0.height }.reduce(0, +) + spacing * CGFloat(max(rows.count - 1, 0))
        return CGSize(width: proposal.width ?? width, height: height)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var y = bounds.minY
        for row in arrange(width: bounds.width, subviews: subviews) {
            var x = bounds.minX
            for index in row.items {
                let size = subviews[index].sizeThatFits(.unspecified)
                subviews[index].place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(size))
                x += size.width + spacing
            }
            y += row.height + spacing
        }
    }

    private func arrange(width: CGFloat, subviews: Subviews) -> [(items: [Int], width: CGFloat, height: CGFloat)] {
        var rows: [(items: [Int], width: CGFloat, height: CGFloat)] = []
        var current: (items: [Int], width: CGFloat, height: CGFloat) = ([], 0, 0)
        for index in subviews.indices {
            let size = subviews[index].sizeThatFits(.unspecified)
            let next = current.items.isEmpty ? size.width : current.width + spacing + size.width
            if next > width, !current.items.isEmpty {
                rows.append(current)
                current = ([index], size.width, size.height)
            } else {
                current = (current.items + [index], next, max(current.height, size.height))
            }
        }
        if !current.items.isEmpty { rows.append(current) }
        return rows
    }
}


/// A `button` block: a button that opens its `href`. Plain glass, since a
/// page may hold several and none is its one main action.
struct ButtonBlock: View {
    let label: String
    let href: String
    @Environment(\.pageAddress) private var address

    var body: some View {
        if let url = address.open(href) {
            Link(destination: url) { Text(label).font(.body.weight(.semibold)) }
                .buttonStyle(.glass)
        }
    }
}

/// A block the app does not draw itself (`frame`, `diagram`): a row that opens it on the web.
struct OpenOnWeb: View {
    /// What to open; nil opens the page itself.
    let target: String?
    let symbol: String
    @Environment(\.pageAddress) private var address

    private var url: URL? {
        if let target { address.open(target) } else { address.web }
    }

    var body: some View {
        if let url {
            Link(destination: url) {
                HStack(spacing: Space.medium) {
                    Image(systemName: symbol).foregroundStyle(.secondary).frame(width: Control.icon)
                    Text(url.host() == "dev.zyx.tw" ? url.path() : (url.host() ?? url.absoluteString))
                        .font(.body).lineLimit(1)
                    Spacer(minLength: 0)
                    Image(systemName: "arrow.up.right").foregroundStyle(.secondary)
                }
                .padding(Space.large)
                .background(.fill.tertiary, in: .rect(cornerRadius: Corner.bubble))
                .foregroundStyle(.primary)
            }
            .buttonStyle(.plain)
        }
    }
}
