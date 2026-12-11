/**
 * Обработка логотипа: images.jpg (оранжевый кружок с пламенем на «шахматном» фоне)
 * → круглый PNG с прозрачностью.
 *
 * Алгоритм: находим по пикселям bounding box оранжевого круга,
 * вырезаем его, применяем круговую маску.
 *
 * Результат:
 *   public/logo.png     — 512×512 (шапка сайта)
 *   src/app/icon.png    — 256×256 (favicon, конвенция Next.js)
 */
import sharp from "sharp";

const src = "C:/Users/OLE/Downloads/images.jpg";
const OUT = 512;

const m = await sharp(src).metadata();
const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });

/* Ищем оранжевые пиксели: R высокий, G средний, B низкий */
let minX = info.width, minY = info.height, maxX = 0, maxY = 0, count = 0;
for (let y = 0; y < info.height; y++) {
  for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * info.channels;
    const R = data[i], G = data[i + 1], B = data[i + 2];
    const isOrange = R > 180 && G > 40 && G < 160 && B < 110 && R - B > 90;
    if (isOrange) {
      count++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}

if (count < 100) throw new Error("оранжевый круг не найден");

const cx = (minX + maxX) / 2;
const cy = (minY + maxY) / 2;
let radius = Math.max(maxX - minX, maxY - minY) / 2;
console.log("круг: центр", Math.round(cx), Math.round(cy), "радиус", Math.round(radius));

/* Квадрат вокруг круга + запас 2px, обрезка по краям кадра */
let half = Math.min(Math.floor(radius) + 2, cx, cy, info.width - cx, info.height - cy);
half = Math.floor(half);
const left = Math.round(cx - half);
const top = Math.round(cy - half);
const side = half * 2;

const mask = Buffer.from(
  `<svg width="${OUT}" height="${OUT}"><circle cx="${OUT / 2}" cy="${OUT / 2}" r="${OUT / 2 - 1}" fill="#fff"/></svg>`
);

const square = await sharp(src)
  .extract({ left, top, width: side, height: side })
  .resize(OUT, OUT, { fit: "cover" })
  .png()
  .toBuffer();

const masked = await sharp(square)
  .composite([{ input: mask, blend: "dest-in" }])
  .png()
  .toBuffer();

await sharp(masked).toFile("public/logo.png");
await sharp(masked).resize(256, 256).png().toFile("src/app/icon.png");

console.log("готово: public/logo.png (512), src/app/icon.png (256)");
