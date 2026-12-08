// Lifts the subject out of a photo with macOS's own Vision framework (the same
// "lift subject" as Photos), crops to it, and adds a cream die-cut sticker
// border. No downloads, runs on this Mac.
//
//   swift scripts/bag-cutout.swift <in.jpg|heic|png|webp> <out.png> [border px at 1024]
import AppKit
import CoreImage
import CoreImage.CIFilterBuiltins
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count >= 3 else {
  FileHandle.standardError.write("usage: bag-cutout <in> <out.png> [border]\n".data(using: .utf8)!)
  exit(2)
}
let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let borderAt1024 = args.count > 3 ? Double(args[3]) ?? 14 : 14

guard let source = CIImage(contentsOf: inURL, options: [.applyOrientationProperty: true]) else {
  FileHandle.standardError.write("can't read \(inURL.path)\n".data(using: .utf8)!)
  exit(1)
}
let ctx = CIContext()

// 1. the subject mask
let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: source)
do { try handler.perform([request]) } catch {
  FileHandle.standardError.write("vision failed: \(error)\n".data(using: .utf8)!)
  exit(1)
}
guard let obs = request.results?.first, !obs.allInstances.isEmpty else {
  FileHandle.standardError.write("no subject found in \(inURL.lastPathComponent)\n".data(using: .utf8)!)
  exit(3)
}
let maskBuffer = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler)
var mask = CIImage(cvPixelBuffer: maskBuffer)

// 2. crop to the subject (plus room for the border)
let extent = source.extent
let maxSide = max(extent.width, extent.height)
let border = borderAt1024 * maxSide / 1024
// subject bounds from the mask
let bounds: CGRect = {
  guard let cg = ctx.createCGImage(mask, from: mask.extent) else { return extent }
  let w = cg.width, h = cg.height
  var data = [UInt8](repeating: 0, count: w * h)
  let gray = CGColorSpaceCreateDeviceGray()
  let bctx = CGContext(data: &data, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w, space: gray, bitmapInfo: 0)!
  bctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
  var minX = w, minY = h, maxX = 0, maxY = 0
  for y in 0..<h { for x in 0..<w where data[y * w + x] > 40 {
    minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y)
  } }
  if maxX <= minX { return extent }
  // bitmap rows count from the top; Core Image counts from the bottom
  return CGRect(x: minX, y: h - 1 - maxY, width: maxX - minX + 1, height: maxY - minY + 1)
}()
let crop = bounds.insetBy(dx: -border * 2, dy: -border * 2)

// 3. subject over a cream sticker silhouette (the mask grown by `border`)
let cutout = source.applyingFilter("CIBlendWithMask", parameters: [
  kCIInputBackgroundImageKey: CIImage.empty(),
  kCIInputMaskImageKey: mask,
])
let grown = mask.clampedToExtent()
  .applyingFilter("CIMorphologyMaximum", parameters: [kCIInputRadiusKey: border])
  .applyingGaussianBlur(sigma: border * 0.12)
  .cropped(to: extent)
mask = grown
let cream = CIImage(color: CIColor(red: 0.984, green: 0.969, blue: 0.918)).cropped(to: extent)
let sticker = cream.applyingFilter("CIBlendWithMask", parameters: [
  kCIInputBackgroundImageKey: CIImage.empty(),
  kCIInputMaskImageKey: grown,
])
let composed = cutout.composited(over: sticker).cropped(to: crop)
let moved = composed.transformed(by: CGAffineTransform(translationX: -crop.minX, y: -crop.minY))

guard let srgb = CGColorSpace(name: CGColorSpace.sRGB) else { exit(1) }
try ctx.writePNGRepresentation(of: moved, to: outURL, format: .RGBA8, colorSpace: srgb)
print("\(outURL.lastPathComponent) \(Int(crop.width))x\(Int(crop.height))")
