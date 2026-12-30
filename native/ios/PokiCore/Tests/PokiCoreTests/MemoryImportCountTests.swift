import XCTest
@testable import PokiCore

final class MemoryImportCountTests: XCTestCase {
    func testImportDoesNotReportEvictedNotesAsAdded() throws {
        let destination = SkillStore(url: nil)
        for i in 0..<SkillStore.maxNotes { destination.remember("Locked \(i)", by: "Arqo", locked: true) }
        let source = SkillStore(url: nil)
        source.remember("Cannot fit", by: "Arqo")
        let report = try destination.importData(source.exportData(), by: "Arqo")
        XCTAssertTrue(report.contains("0 notes added"), report)
        XCTAssertNil(destination.note("Cannot fit"))
        XCTAssertEqual(destination.notes.count, SkillStore.maxNotes)
    }

    func testImportReportsOnlyRetainedAdditionsWhenPartOfTheBatchFits() throws {
        let destination = SkillStore(url: nil)
        destination.remember("Owner protected", by: "Arqo", locked: true)
        let source = SkillStore(url: nil)
        for i in 0..<SkillStore.maxNotes { source.remember("Incoming \(i)", by: "Arqo") }
        let report = try destination.importData(source.exportData(), by: "Arqo")
        XCTAssertTrue(report.contains("49 notes added"), report)
        XCTAssertNotNil(destination.note("Owner protected"))
        XCTAssertEqual(destination.notes.count, SkillStore.maxNotes)
    }
}
