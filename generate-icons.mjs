import sharp from "sharp";
import { mkdirSync, writeFileSync } from "fs";

// Simple clock icon: dark circle with green clock hands
function createClockSvg(size) {
  const center = size / 2;
  const r = size * 0.42;
  const strokeW = Math.max(2, size * 0.06);
  const handW = Math.max(1.5, size * 0.045);
  // Hour hand (pointing ~10 o'clock position)
  const hLen = r * 0.5;
  const hAngle = -60 * (Math.PI / 180);
  const hx = center + hLen * Math.sin(hAngle);
  const hy = center - hLen * Math.cos(hAngle);
  // Minute hand (pointing ~2 o'clock position)
  const mLen = r * 0.72;
  const mAngle = 60 * (Math.PI / 180);
  const mx = center + mLen * Math.sin(mAngle);
  const my = center - mLen * Math.cos(mAngle);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" rx="${size * 0.18}" fill="#0c0c14"/>
    <circle cx="${center}" cy="${center}" r="${r}" fill="none" stroke="#00ffa2" stroke-width="${strokeW}"/>
    <line x1="${center}" y1="${center}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#00ffa2" stroke-width="${handW * 1.4}" stroke-linecap="round"/>
    <line x1="${center}" y1="${center}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#00ffa2" stroke-width="${handW}" stroke-linecap="round"/>
    <circle cx="${center}" cy="${center}" r="${size * 0.03}" fill="#00ffa2"/>
  </svg>`;
}

const iconsDir = "src-tauri/icons";

// Generate various sizes
const sizes = [32, 128, 256, 512];
for (const size of sizes) {
  const svg = createClockSvg(size);
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  writeFileSync(`${iconsDir}/${size}x${size}.png`, buf);
  console.log(`Created ${size}x${size}.png`);
}

// icon.png (512)
const svg512 = createClockSvg(512);
const png512 = await sharp(Buffer.from(svg512)).png().toBuffer();
writeFileSync(`${iconsDir}/icon.png`, png512);
console.log("Created icon.png");

// icon.ico (256x256 PNG inside ICO container)
const svg256 = createClockSvg(256);
const png256 = await sharp(Buffer.from(svg256)).png().toBuffer();

// Minimal ICO: single 256x256 PNG entry
function createIco(pngBuffer) {
  // ICO header: 6 bytes
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: ICO
  header.writeUInt16LE(1, 4); // 1 image

  // Directory entry: 16 bytes
  const entry = Buffer.alloc(16);
  entry.writeUInt8(0, 0);  // width 256 -> 0
  entry.writeUInt8(0, 1);  // height 256 -> 0
  entry.writeUInt8(0, 2);  // palette
  entry.writeUInt8(0, 3);  // reserved
  entry.writeUInt16LE(1, 4);  // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(pngBuffer.length, 8); // size
  entry.writeUInt32LE(22, 12); // offset (6+16)

  return Buffer.concat([header, entry, pngBuffer]);
}

writeFileSync(`${iconsDir}/icon.ico`, createIco(png256));
console.log("Created icon.ico");

// macOS .icns — use the 512 PNG as a simplified approach
// Tauri also accepts icon.png for macOS
writeFileSync(`${iconsDir}/icon.icns`, createIcns(png512));
console.log("Created icon.icns");

function createIcns(png512Buf) {
  // ICNS format: magic 'icns' + total size, then entries
  // ic10 = 1024x1024 or 512x512@2x PNG, ic09 = 512x512 PNG
  const type = Buffer.from("ic09"); // 512x512
  const entrySize = Buffer.alloc(4);
  entrySize.writeUInt32BE(png512Buf.length + 8, 0);

  const magic = Buffer.from("icns");
  const totalSize = Buffer.alloc(4);
  totalSize.writeUInt32BE(8 + 8 + png512Buf.length, 0);

  return Buffer.concat([magic, totalSize, type, entrySize, png512Buf]);
}

console.log("All icons generated!");
