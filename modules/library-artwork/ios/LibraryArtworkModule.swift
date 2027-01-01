import AVFoundation
import ExpoModulesCore
import Foundation

public class LibraryArtworkModule: Module {
  public func definition() -> ModuleDefinition {
    Name("LibraryArtwork")

    AsyncFunction("getArtworkUriAsync") { (sourceUri: URL) async -> String? in
      guard sourceUri.isFileURL else { return nil }
      let asset = AVURLAsset(url: sourceUri)

      do {
        let metadata = try await asset.load(.commonMetadata)
        for item in metadata where item.identifier == .commonIdentifierArtwork {
          guard let data = try await item.load(.dataValue), !data.isEmpty else {
            continue
          }
          guard data.count <= Self.maxArtworkBytes else { return nil }

          let cacheDirectory = FileManager.default.temporaryDirectory
            .appendingPathComponent("library-artwork-native", isDirectory: true)
          try FileManager.default.createDirectory(
            at: cacheDirectory,
            withIntermediateDirectories: true
          )
          let fileExtension = Self.imageExtension(data)
          let key = Self.cacheKey(sourceUri.absoluteString)
          let destination = cacheDirectory.appendingPathComponent("\(key).\(fileExtension)")
          if !FileManager.default.fileExists(atPath: destination.path) {
            try data.write(to: destination, options: .atomic)
          }
          return destination.absoluteString
        }
      } catch {
        return nil
      }

      return nil
    }
  }

  private static let maxArtworkBytes = 20 * 1024 * 1024

  private static func cacheKey(_ value: String) -> String {
    value.utf8.reduce(into: UInt64(14695981039346656037)) { hash, byte in
      hash = (hash ^ UInt64(byte)) &* 1099511628211
    }.description
  }

  private static func imageExtension(_ data: Data) -> String {
    let bytes = [UInt8](data.prefix(12))
    if bytes.count >= 3 && bytes[0] == 0xff && bytes[1] == 0xd8 && bytes[2] == 0xff {
      return "jpg"
    }
    if bytes.count >= 8 && Array(bytes[0..<4]) == [0x89, 0x50, 0x4e, 0x47] {
      return "png"
    }
    if bytes.count >= 12 &&
      String(bytes: bytes[0..<4], encoding: .ascii) == "RIFF" &&
      String(bytes: bytes[8..<12], encoding: .ascii) == "WEBP" {
      return "webp"
    }
    if bytes.count >= 6 &&
      (String(bytes: bytes[0..<6], encoding: .ascii) == "GIF87a" ||
        String(bytes: bytes[0..<6], encoding: .ascii) == "GIF89a") {
      return "gif"
    }
    return "jpg"
  }
}
