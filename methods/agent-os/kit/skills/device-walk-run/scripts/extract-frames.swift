// Frames and contact sheets from a simulator screen recording, so a transition can be
// judged from still images (no ffmpeg needed — AVFoundation ships with Xcode).
//
// Usage: xcrun swift -suppress-warnings extract-frames.swift <video.mp4> <out-dir>
//          [start-s=0] [end-s=end]
// Reads EVERY decoded frame of the recording in order — nothing is sampled, so a flash one
// frame long is seen — and keeps the first frame, every frame that differs visibly from the
// last kept one, and the final frame. A static stretch before or after the action collapses
// to one frame, so the sheets show the motion itself. "Visibly" is per-pixel: a figure's
// digits changing, a flash of empty content, or a small element nudged a few points all
// count; video-codec noise does not. The result is evidence about the frames the recording
// holds, nothing more.
// A re-run into the same <out-dir> first removes the previous run's frame and sheet PNGs.
// With a window, the first frame's time in its name is the window start (the frame on
// screen then), not the moment it first appeared.
// Writes <out-dir>/frame-<index>-<centiseconds>.png for each kept frame (time order) and
// <out-dir>/contact-sheet-01.png … (12 frames each, 4 per row, left to right, top to
// bottom), and prints one summary line.

import AVFoundation
import CoreGraphics
import CoreVideo
import Foundation
import ImageIO
import UniformTypeIdentifiers

func fail(_ message: String) -> Never {
  FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
  exit(2)
}

func writePNG(_ image: CGImage, to url: URL) {
  guard
    let destination = CGImageDestinationCreateWithURL(
      url as CFURL, UTType.png.identifier as CFString, 1, nil)
  else { fail("cannot write \(url.path)") }
  CGImageDestinationAddImage(destination, image, nil)
  if !CGImageDestinationFinalize(destination) { fail("cannot finalize \(url.path)") }
}

let args = CommandLine.arguments
guard args.count >= 3 else {
  fail("usage: extract-frames.swift <video> <out-dir> [start-s=0] [end-s=end]")
}
let videoURL = URL(fileURLWithPath: args[1])
let outDir = URL(fileURLWithPath: args[2], isDirectory: true)
let start = args.count > 3 ? max(0, Double(args[3]) ?? 0) : 0
let maxFrames = 120  // kept frames; about 2 s of continuous 60 Hz animation
let perSheet = 12
let columns = 4
let signatureDivisor = 6  // 1206×2622 → 201×437
let pixelDelta = 16  // luma steps (of 255) a pixel must move to count — above codec noise
// Share of pixels that must move (~4 of 201×437). Calibrated on a real 1206×2622 walk shot:
// one 13 pt digit changing moves 0.00014, one 17 pt digit 0.00019, a 100×36 pt region
// nudged 8 pt 0.003, a blanked hero figure 0.007; a static recording's codec noise 0.
let changedFraction = 0.00005

guard FileManager.default.fileExists(atPath: videoURL.path) else {
  fail("no video at \(videoURL.path) — was the recording stopped with SIGINT and finalized?")
}
let asset = AVURLAsset(url: videoURL)
let duration = CMTimeGetSeconds(asset.duration)
guard duration.isFinite, duration > 0 else {
  fail("video has no readable duration — the recording was not finalized")
}
let end = min(args.count > 4 ? (Double(args[4]) ?? duration) : duration, duration)
guard start < duration else {
  fail(String(format: "start %.2f s is past the recording's end (%.2f s)", start, duration))
}
guard start < end else {
  fail(String(format: "empty window: start %.2f s is not before end %.2f s", start, end))
}
guard let track = asset.tracks(withMediaType: .video).first else { fail("no video track") }

// Only once the arguments are known good: a re-run (a narrower window after CAPPED) must
// not leave the last run's frames or sheets beside the new ones, so remove this script's
// own outputs, and nothing else.
try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
for name in (try? FileManager.default.contentsOfDirectory(atPath: outDir.path)) ?? []
where (name.hasPrefix("frame-") || name.hasPrefix("contact-sheet-")) && name.hasSuffix(".png") {
  try? FileManager.default.removeItem(at: outDir.appendingPathComponent(name))
}

let reader = try AVAssetReader(asset: asset)
reader.timeRange = CMTimeRange(
  start: CMTime(seconds: start, preferredTimescale: 600),
  end: CMTime(seconds: end, preferredTimescale: 600))
let output = AVAssetReaderTrackOutput(
  track: track,
  outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
output.alwaysCopiesSampleData = false
reader.add(output)
guard reader.startReading() else {
  fail("cannot read the video: \(reader.error?.localizedDescription ?? "unknown error")")
}

/// The frame as a CGImage (BGRA, premultiplied first, little-endian — what the reader emits).
func image(from sample: CMSampleBuffer) -> CGImage? {
  guard let buffer = CMSampleBufferGetImageBuffer(sample) else { return nil }
  CVPixelBufferLockBaseAddress(buffer, .readOnly)
  defer { CVPixelBufferUnlockBaseAddress(buffer, .readOnly) }
  guard
    let context = CGContext(
      data: CVPixelBufferGetBaseAddress(buffer), width: CVPixelBufferGetWidth(buffer),
      height: CVPixelBufferGetHeight(buffer), bitsPerComponent: 8,
      bytesPerRow: CVPixelBufferGetBytesPerRow(buffer), space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue
        | CGBitmapInfo.byteOrder32Little.rawValue)
  else { return nil }
  return context.makeImage()  // copies the pixels, so the buffer may be released
}

func scaled(_ image: CGImage, by divisor: Int) -> CGImage? {
  let width = max(1, image.width / divisor)
  let height = max(1, image.height / divisor)
  guard
    let context = CGContext(
      data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
      space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
  else { return nil }
  context.interpolationQuality = .medium
  context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
  return context.makeImage()
}

/// A luma thumbnail at 1/6 scale — fine enough that a changed digit or an 8 pt nudge moves
/// dozens of pixels.
func signature(_ image: CGImage) -> [UInt8] {
  let width = max(1, image.width / signatureDivisor)
  let height = max(1, image.height / signatureDivisor)
  var pixels = [UInt8](repeating: 0, count: width * height)
  pixels.withUnsafeMutableBytes { buffer in
    guard
      let context = CGContext(
        data: buffer.baseAddress, width: width, height: height, bitsPerComponent: 8,
        bytesPerRow: width, space: CGColorSpaceCreateDeviceGray(),
        bitmapInfo: CGImageAlphaInfo.none.rawValue)
    else { return }
    context.interpolationQuality = .medium
    context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
  }
  return pixels
}

/// Share of pixels whose luma moved by more than `pixelDelta`.
func changed(_ a: [UInt8], _ b: [UInt8]) -> Double {
  guard a.count == b.count, !a.isEmpty else { return 1 }
  var moved = 0
  for index in a.indices where abs(Int(a[index]) - Int(b[index])) > pixelDelta { moved += 1 }
  return Double(moved) / Double(a.count)
}

var cells: [CGImage] = []  // quarter-scale copies of the kept frames, for the sheets
var keptSignature: [UInt8]? = nil
var pending: (image: CGImage, time: Double)? = nil  // the latest unkept frame, for the end state
var decoded = 0
var capped = false
var fullWidth = 0
var fullHeight = 0

func keep(_ frame: CGImage, at time: Double, signature known: [UInt8]? = nil) {
  writePNG(
    frame,
    to: outDir.appendingPathComponent(
      String(format: "frame-%03d-%05d.png", cells.count, Int((time * 100).rounded()))))
  if let cell = scaled(frame, by: 4) { cells.append(cell) }
  keptSignature = known ?? signature(frame)
}

while let sample = output.copyNextSampleBuffer() {
  guard let frame = image(from: sample) else { continue }
  decoded += 1
  fullWidth = frame.width
  fullHeight = frame.height
  let time = CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(sample))
  if capped {
    pending = (frame, time)  // past the cap: keep reading so the end state is still kept
    continue
  }
  let current = signature(frame)
  if let previous = keptSignature, changed(previous, current) < changedFraction {
    pending = (frame, time)
    continue
  }
  if cells.count >= maxFrames - 1 {  // the last slot is reserved for the end state
    capped = true
    pending = (frame, time)
    continue
  }
  keep(frame, at: time, signature: current)
  pending = nil
}
if reader.status == .failed {
  fail("reading stopped: \(reader.error?.localizedDescription ?? "unknown error")")
}
if let last = pending { keep(last.image, at: last.time) }
guard let first = cells.first else { fail("no frames decoded between \(start)s and \(end)s") }

let cellWidth = first.width
let cellHeight = first.height
let gap = 6
var sheets = 0
for sheetStart in stride(from: 0, to: cells.count, by: perSheet) {
  let batch = Array(cells[sheetStart..<min(sheetStart + perSheet, cells.count)])
  let rows = (batch.count + columns - 1) / columns
  let sheetWidth = columns * cellWidth + (columns + 1) * gap
  let sheetHeight = rows * cellHeight + (rows + 1) * gap
  guard
    let context = CGContext(
      data: nil, width: sheetWidth, height: sheetHeight, bitsPerComponent: 8, bytesPerRow: 0,
      space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
  else { fail("cannot allocate a contact sheet") }
  context.setFillColor(CGColor(red: 1, green: 0, blue: 1, alpha: 1))  // magenta gutters
  context.fill(CGRect(x: 0, y: 0, width: sheetWidth, height: sheetHeight))
  for (index, cell) in batch.enumerated() {
    let column = index % columns
    let row = index / columns
    let x = gap + column * (cellWidth + gap)
    let y = sheetHeight - (row + 1) * (cellHeight + gap)  // CoreGraphics origin is bottom-left
    context.draw(cell, in: CGRect(x: x, y: y, width: cellWidth, height: cellHeight))
  }
  guard let sheet = context.makeImage() else { fail("cannot render a contact sheet") }
  sheets += 1
  writePNG(sheet, to: outDir.appendingPathComponent(String(format: "contact-sheet-%02d.png", sheets)))
}

let note =
  capped
  ? " (CAPPED: changes after the \(maxFrames - 1)th kept frame are not shown, only the final frame — narrow start/end)"
  : ""
print(
  String(
    format:
      "frames: %d kept of %d decoded (every recorded frame read; the recorder writes a frame per display update it captures), %.2f–%.2f s of %.2f s, %dx%d%@ · %d contact sheet(s), %d frames each, time order",
    cells.count, decoded, start, end, duration, fullWidth, fullHeight, note, sheets, perSheet))
