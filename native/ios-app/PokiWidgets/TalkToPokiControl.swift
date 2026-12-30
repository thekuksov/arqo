import AppIntents
import SwiftUI
import WidgetKit

/// Keep the existing control kind so installed controls follow the shared voice action.
struct TalkToPokiControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "PokiTalk") {
            ControlWidgetButton(action: TalkHereIntent()) {
                Label(String(localized: "Arqo Voice", table: "Entry"), systemImage: "waveform.circle")
            }
        }
        .displayName(LocalizedStringResource("Arqo Voice", table: "Entry"))
        .description(LocalizedStringResource("Start or end a voice conversation with Arqo.", table: "Entry"))
    }
}
