// Render an SVG to an exact-size sRGB PNG with macOS AppKit. Usage: swift scripts/svg2png.swift in.svg out.png WIDTH HEIGHT
import AppKit
let a = CommandLine.arguments
_ = NSApplication.shared
let img = NSImage(contentsOf: URL(fileURLWithPath: a[1]))!
let w = Int(a[3])!, h = Int(a[4])!
var r = NSRect(x: 0, y: 0, width: w, height: h)
let cg = img.cgImage(forProposedRect: &r, context: nil, hints: nil)!
let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
ctx.interpolationQuality = .high
ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[2]))
