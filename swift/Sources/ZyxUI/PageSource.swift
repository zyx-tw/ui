import Foundation

/// The converter for a chat reply: Markdown with `kilo` blocks to the tree,
/// by the same rules as registry/zyx/page/parse.ts. It never fails on a body.
public enum PageSource {
    /// `{ "v": 1, "blocks": [...] }`, the tree of a chat reply.
    public static func tree(reply text: String) -> JSON {
        let lines = text.replacingOccurrences(of: "\r\n", with: "\n").split(separator: "\n", omittingEmptySubsequences: false)
        return .object(["v": .number(1), "blocks": .array(blocks(lines))])
    }

    static func blocks(_ lines: [Substring]) -> [JSON] {
        var out: [JSON] = []
        var text: [Substring] = []
        var i = 0
        func flush() {
            while let first = text.first, first.trimmingCharacters(in: .whitespaces).isEmpty { text.removeFirst() }
            while let last = text.last, last.trimmingCharacters(in: .whitespaces).isEmpty { text.removeLast() }
            if !text.isEmpty { out.append(.object(["type": .string("text"), "md": .string(text.joined(separator: "\n"))])) }
            text = []
        }
        while i < lines.count {
            let line = lines[i]
            if isKiloOpen(line) {
                var content: [Substring] = []
                i += 1
                while i < lines.count && !closes(lines[i], "`", 3) { content.append(lines[i]); i += 1 }
                i += 1
                flush()
                out.append(block(content.joined(separator: "\n")))
                continue
            }
            // Other fenced code is kept whole, so a kilo fence shown inside it stays text.
            if let (char, count) = fenceOpen(line) {
                text.append(line)
                i += 1
                while i < lines.count && !closes(lines[i], char, count) { text.append(lines[i]); i += 1 }
                if i < lines.count { text.append(lines[i]); i += 1 }
                continue
            }
            text.append(line)
            i += 1
        }
        flush()
        return out
    }

    /// A kilo block is a JSON object with a string type; anything else is shown as a json code fence.
    static func block(_ json: String) -> JSON {
        if let value = try? JSONDecoder().decode(JSON.self, from: Data(json.utf8)),
           case .object(let object) = value, case .string = object["type"] { return value }
        return .object(["type": .string("text"), "md": .string("```json\n" + json + "\n```")])
    }

    static func indent(_ line: Substring) -> (Int, Substring) {
        let rest = line.drop(while: { $0 == " " })
        return (line.count - rest.count, rest)
    }

    static func isKiloOpen(_ line: Substring) -> Bool {
        let (spaces, rest) = indent(line)
        return spaces <= 3 && rest.hasPrefix("```kilo") && rest.dropFirst(7).allSatisfy { $0 == " " || $0 == "\t" }
    }

    static func fenceOpen(_ line: Substring) -> (Character, Int)? {
        let (spaces, rest) = indent(line)
        guard spaces <= 3, let first = rest.first, first == "`" || first == "~" else { return nil }
        let count = rest.prefix(while: { $0 == first }).count
        return count >= 3 ? (first, count) : nil
    }

    static func closes(_ line: Substring, _ char: Character, _ count: Int) -> Bool {
        let (spaces, rest) = indent(line)
        guard spaces <= 3, rest.first == char else { return false }
        let run = rest.prefix(while: { $0 == char })
        return run.count >= count && rest.dropFirst(run.count).allSatisfy { $0 == " " || $0 == "\t" }
    }
}
