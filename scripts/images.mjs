// Lesson screenshots: each lesson keeps its images in <lesson folder>/images/ and links them as images/<name>.
// The build copies them to public/lesson-images/<course>/<lesson>/ and gives every <img> its width and height
// (read from the file header) so the page does not jump while images load.
import fs from "node:fs";
import path from "node:path";

export const IMAGE_EXT = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"];
export const MAX_IMAGE_BYTES = 1024 * 1024; // keep pages fast: 1 MB per image (screenshots as WebP are ~100-300 KB)

// Width and height from the first bytes of a PNG, JPEG, GIF, WebP or SVG file; null if unknown.
export function imageSize(buf, ext) {
  if (ext === ".png" && buf.toString("ascii", 1, 4) === "PNG") return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (ext === ".gif" && buf.toString("ascii", 0, 3) === "GIF") return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
  if (ext === ".webp" && buf.toString("ascii", 8, 12) === "WEBP") {
    const kind = buf.toString("ascii", 12, 16);
    if (kind === "VP8 ") return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    if (kind === "VP8L") { const b = buf.readUInt32LE(21); return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
    if (kind === "VP8X") return { w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1 };
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  if (ext === ".svg") {
    const s = buf.toString("utf8", 0, Math.min(buf.length, 2000));
    const w = s.match(/<svg[^>]*\swidth="(\d+(?:\.\d+)?)"/)?.[1], h = s.match(/<svg[^>]*\sheight="(\d+(?:\.\d+)?)"/)?.[1];
    if (w && h) return { w: Math.round(+w), h: Math.round(+h) };
    const vb = s.match(/viewBox="[\d.\s-]*?\s([\d.]+)\s+([\d.]+)"/);
    if (vb) return { w: Math.round(+vb[1]), h: Math.round(+vb[2]) };
  }
  return null;
}

// Copies a lesson's images to public/ and returns { rewrite(markdown), sizes } for that lesson.
// Throws if the lesson links an image that is missing, too big or of an unknown type.
export function prepareLessonImages({ lessonDir, where, publicDir, urlBase }) {
  const imgDir = path.join(lessonDir, "images");
  const files = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter((f) => !f.startsWith(".")) : [];
  const sizes = new Map();
  for (const f of files) {
    const ext = path.extname(f).toLowerCase();
    if (!IMAGE_EXT.includes(ext)) throw new Error(`${where}: images/${f} is not an image (${IMAGE_EXT.join(", ")})`);
    if (!/^[a-z0-9][a-z0-9._-]*$/i.test(f)) throw new Error(`${where}: rename images/${f} (letters, numbers, - _ . only)`);
    const buf = fs.readFileSync(path.join(imgDir, f));
    if (buf.length > MAX_IMAGE_BYTES) throw new Error(`${where}: images/${f} is ${(buf.length / 1048576).toFixed(1)} MB; save it as WebP or resize it (max 1 MB)`);
    fs.mkdirSync(path.join(publicDir, urlBase), { recursive: true });
    fs.copyFileSync(path.join(imgDir, f), path.join(publicDir, urlBase, f));
    sizes.set(`${urlBase}/${f}`, imageSize(buf, ext));
  }
  const rewrite = (markdown) => markdown.replace(/(!\[[^\]]*\]\(\s*<?|src=["'])(?:\.\/)?images\/([^)\s>"']+)/g, (all, lead, name) => {
    const file = decodeURIComponent(name);
    if (!files.includes(file)) throw new Error(`${where}: links images/${file} but ${path.relative(process.cwd(), imgDir)}/${file} does not exist`);
    return `${lead}${urlBase}/${file}`;
  });
  return { rewrite, sizes };
}
