import SwiftUI

/// Settings › Models › Voice: how to start Arqo Voice with a spoken phrase. iOS does the listening
/// (Vocal Shortcuts or Siri), so Arqo itself never keeps the microphone on to wait for a phrase.
struct WakePhraseSection: View {
    var body: some View {
        Section {
            step(1, Text("Open Settings › Accessibility › Vocal Shortcuts.", tableName: "Entry"))
            step(2, Text("Tap Set Up Vocal Shortcuts or Add Action, then choose Arqo Voice.", tableName: "Entry"))
            step(3, Text("Type “Hey Arqo”, or any phrase you like, and say it three times.", tableName: "Entry"))
        } header: {
            Group { Text("Your Own Phrase", tableName: "Entry") }
                .settingsHeader()
        } footer: {
            Group { Text("Say the phrase and Arqo starts listening. The iPhone waits for the phrase, not Arqo. If the iPhone is locked, unlock it first. Pick a phrase you don’t say by accident.", tableName: "Entry") }
                .settingsFooter()
        }
        Section {
            Label {
                Text("“Hey Siri, talk to Arqo”", tableName: "Entry")
            } icon: {
                Image(systemName: "waveform.circle")
            }
        } header: {
            Group { Text("With Siri", tableName: "Entry") }
                .settingsHeader()
        } footer: {
            Group { Text("Nothing to set up if Siri is on.", tableName: "Entry") }
                .settingsFooter()
        }
    }

    private func step(_ number: Int, _ words: Text) -> some View {
        Label { words } icon: { Image(systemName: "\(number).circle.fill") }
    }
}
