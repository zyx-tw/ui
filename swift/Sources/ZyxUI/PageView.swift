import SwiftUI
import WebKit

/// A page in the format v1, drawn natively when its layout allows
/// (`article`, `compare`, `table`) and in a web view otherwise.
public struct PageView: View {
    let page: Page
    let address: PageAddress

    public init(_ page: Page, id: String?) {
        self.page = page
        address = PageAddress(id: id)
    }

    public var body: some View {
        Group {
            if page.layout.native {
                ScrollViewReader { reader in
                ScrollView {
                    VStack(alignment: .leading, spacing: Space.section) {
                        ForEach(Array(groups.enumerated()), id: \.offset) { _, group in
                            switch group {
                            case .one(let index, let block):
                                VStack(alignment: .leading, spacing: Space.small) {
                                    if let title = page.names[index].title {
                                        Text(title).font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
                                    }
                                    BlockView(block).frame(maxWidth: .infinity, alignment: .leading)
                                    EdgesOut(page: page, from: page.names[index].id)
                                }
                                .id(page.names[index].id)
                            case .options(let options): OptionsRow(options: options)
                            case .table(let columns, let rows, let caption):
                                TableView(columns: columns, rows: rows, caption: caption, sortable: true)
                            }
                        }
                    }
                    // The same margin as the large title above.
                    .padding(.horizontal, Space.large)
                    .padding(.bottom, Space.wide)
                }
                // The page opens on its entry block, as the web does.
                .onAppear {
                    if let start = page.start, start != page.names.first?.id { reader.scrollTo(start, anchor: .top) }
                }
                }
            } else if let web = address.web {
                WebView(url: web)
            }
        }
        .environment(\.pageAddress, address)
        .navigationTitle(page.title)
    }

    private enum Part { case one(Int, Block), options([Option]), table([String], [[Cell]], String?) }

    /// Consecutive options form one row; the table of a table page is sortable.
    private var groups: [Part] {
        var out: [Part] = []
        for (index, block) in page.blocks.enumerated() {
            switch block {
            case .option(let option):
                if case .options(let row) = out.last { out[out.count - 1] = .options(row + [option]) } else { out.append(.options([option])) }
            case .table(let columns, let rows, let caption) where page.layout == .table:
                out.append(.table(columns, rows, caption))
            default:
                out.append(.one(index, block))
            }
        }
        return out
    }
}

/// The lines that leave a block, as small tags under it: the list form of the canvas.
/// A line to another page or path opens it on the web.
struct EdgesOut: View {
    let page: Page
    let from: String
    @Environment(\.pageAddress) private var address

    var body: some View {
        let edges = page.edges.filter { $0.from == from }
        if !edges.isEmpty {
            Flow(spacing: Space.small) {
                ForEach(Array(edges.enumerated()), id: \.offset) { _, edge in
                    let local = !edge.to.hasPrefix("/")
                    let name = local ? (page.title(of: edge.to) ?? edge.to) : edge.to
                    let tag = Text("→ " + (edge.label.map { "\($0): " } ?? "") + name)
                        .font(.footnote)
                        .padding(.horizontal, Space.small)
                        .padding(.vertical, Space.tight)
                        .background(.fill.tertiary, in: .capsule)
                        .foregroundStyle(.secondary)
                    if !local, let url = address.open(edge.to.split(separator: "#").first.map(String.init) ?? edge.to) {
                        Link(destination: url) { tag }.buttonStyle(.plain)
                    } else {
                        tag
                    }
                }
            }
        }
    }
}

/// The options of a comparison side by side: one per screen on a phone, swiped sideways.
struct OptionsRow: View {
    let options: [Option]
    @Environment(\.horizontalSizeClass) private var size

    var body: some View {
        let count = size == .regular ? min(options.count, 3) : 1
        ScrollView(.horizontal) {
            HStack(alignment: .top, spacing: Space.medium) {
                ForEach(Array(options.enumerated()), id: \.offset) { _, option in
                    OptionCard(option: option)
                        .containerRelativeFrame(.horizontal, count: count, spacing: Space.medium)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.viewAligned)
        .scrollIndicators(.hidden)
        .scrollClipDisabled()
    }
}

/// A page fetched from dev.zyx.tw by its id: the tree from `/<id>.json`.
public struct PageScreen: View {
    let id: String
    @State private var state: Loading = .loading

    enum Loading { case loading, page(Page), failed(String) }

    public init(id: String) { self.id = id }

    public var body: some View {
        Group {
            switch state {
            case .loading:
                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity)
            case .page(let page):
                PageView(page, id: id)
            case .failed(let reason):
                ContentUnavailableView {
                    Label("打不開這頁", systemImage: "exclamationmark.triangle")
                } description: {
                    Text(reason)
                } actions: {
                    Button("再試一次") { Task { await load() } }.buttonStyle(.glass)
                }
            }
        }
        .task(id: id) { await load() }
        .refreshable { await load() }
    }

    private func load() async {
        guard let url = PageAddress(id: id).tree else { return }
        do {
            let (data, response) = try await URLSession.shared.data(from: url)
            let status = (response as? HTTPURLResponse)?.statusCode ?? 0
            guard status == 200 else {
                state = .failed(status == 404 ? "dev.zyx.tw 沒有這頁。" : "dev.zyx.tw 回了 \(status)。")
                return
            }
            let page = try JSONDecoder().decode(Page.self, from: data)
            withAnimation(.snappy) { state = .page(page) }
        } catch {
            state = .failed(error.localizedDescription)
        }
    }
}
