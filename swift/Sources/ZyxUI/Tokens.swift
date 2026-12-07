import SwiftUI

// The look every service shares, so the apps read as one. A screen takes its
// spaces, corners and controls from here and does not write its own numbers.
// Moved from zyx-tw/app's Design/Design.swift; the names stay.

/// Spaces, from the gap between two lines to the gap between two blocks.
/// Every gap on a screen is one of these, so a screen never writes its own number.
public enum Space {
    /// A badge's text from its edge.
    public static let hairline: CGFloat = 2
    /// A line and the line under it.
    public static let tight: CGFloat = 4
    /// Items side by side.
    public static let small: CGFloat = 8
    /// Groups inside a card.
    public static let medium: CGFloat = 12
    /// Paragraphs, and text from the edge of a bubble.
    public static let large: CGFloat = 16
    /// A floating card from the screen's edge, the same at the sides and the bottom.
    public static let edge: CGFloat = 20
    /// Content from a card's edge.
    public static let card: CGFloat = 20
    /// Blocks apart.
    public static let section: CGFloat = 24
    /// Large empty margins, as around a sign-in button or a sent message's far side.
    public static let wide: CGFloat = 32
}

/// Corners, from small things inside a card to the card itself.
public enum Corner {
    /// Code, a chosen row, a small file.
    public static let inner: CGFloat = 12
    /// Photos.
    public static let picture: CGFloat = 16
    /// A sent message, a notice.
    public static let bubble: CGFloat = 20
    /// A floating glass card.
    public static let card: CGFloat = 28
}

/// Sizes of controls.
public enum Control {
    /// The icon inside a round button.
    public static let icon: CGFloat = 24
    /// A one-line field or chip in a capsule.
    public static let field: CGFloat = 40
    /// The widest and the tallest a photo in a chat bubble grows.
    public static let photoWidth: CGFloat = 240
    public static let photoHeight: CGFloat = 320
}

extension Shape where Self == ConcentricRectangle {
    /// A floating card: its corners follow the screen's, never smaller than `Corner.card`.
    public static var card: ConcentricRectangle {
        ConcentricRectangle(corners: .concentric(minimum: .fixed(Corner.card)), isUniform: true)
    }
}

public extension View {
    /// A floating glass card.
    func glassCard() -> some View {
        glassEffect(.regular, in: .card)
    }

    /// Glass in a rounded rectangle with a fixed corner, such as a choice (`Corner.inner`) or a card
    /// inside a scroll view (`Corner.card`), where the concentric card shape has no screen edge to follow.
    func glass(corner: CGFloat, interactive: Bool = false) -> some View {
        glassEffect(interactive ? .regular.interactive() : .regular, in: .rect(cornerRadius: corner))
    }

    /// One row of a list: a rounded block on the grouped background, as wide as the list.
    func rowCard() -> some View {
        padding(Space.card)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.groupedRow, in: .rect(cornerRadius: Corner.card))
            .contentShape(.rect(cornerRadius: Corner.card))
    }

    /// The round icon button: glass, or filled for the main action or an action that is on.
    func roundButton(filled: Bool = false) -> some View {
        buttonStyle(GlassButtonStyle(filled: filled)).buttonBorderShape(.circle)
    }
}

/// Glass, or filled glass. One style, so a filled and a plain button can swap without moving.
public struct GlassButtonStyle: PrimitiveButtonStyle {
    public var filled = false

    public init(filled: Bool = false) { self.filled = filled }

    public func makeBody(configuration: Configuration) -> some View {
        if filled {
            Button(role: configuration.role, action: configuration.trigger) { configuration.label }
                .buttonStyle(.glassProminent)
        } else {
            // The symbol in the primary color, as the navigation bar draws its own buttons.
            Button(role: configuration.role, action: configuration.trigger) { configuration.label }
                .buttonStyle(.glass)
                .tint(.primary)
        }
    }
}

/// A round button that holds one symbol.
public struct RoundButton: View {
    let systemImage: String
    let label: String
    var filled = false
    let action: () -> Void

    public init(systemImage: String, label: String, filled: Bool = false, action: @escaping () -> Void) {
        self.systemImage = systemImage
        self.label = label
        self.filled = filled
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            Image(systemName: systemImage)
                .font(.body.weight(.semibold))
                .frame(width: Control.icon, height: Control.icon)
        }
        .roundButton(filled: filled)
        .accessibilityLabel(label)
    }
}

extension Color {
    /// A row on the grouped background.
    static var groupedRow: Color {
        #if canImport(UIKit)
        Color(uiColor: .secondarySystemBackground)
        #else
        Color(nsColor: .controlBackgroundColor)
        #endif
    }

    /// The data hues: they color only a mark whose color is the value, never chrome.
    public static func data(_ level: Level) -> Color {
        switch level {
        case .low: .green
        case .mid: .orange
        case .high: .red
        }
    }
}
