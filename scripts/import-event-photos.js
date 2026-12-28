/**
 * Ubacuje slike sa skupa u galeriju na početnoj strani.
 *
 *   npm run event-photos -- /putanja/do/foldera
 *
 * Smanjuje slike, snima ih u public/gallery/event i upisuje spisak u
 * src/data/event-gallery.json. Prethodni sadržaj tog foldera se zamenjuje.
 * Redosled na sajtu je redosled imena fajlova; prva slika je najveća.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const outDir = path.join(root, "public", "gallery", "event");
const manifest = path.join(root, "src", "data", "event-gallery.json");

async function main() {
  const source = process.argv[2] && path.resolve(process.argv[2]);
  if (!source || !fs.existsSync(source)) {
    throw new Error("Navedi folder: npm run event-photos -- /putanja/do/foldera");
  }
  if (source === outDir) throw new Error("Izvorni folder ne može biti folder galerije.");

  const files = fs
    .readdirSync(source)
    .filter((name) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(name) && !name.startsWith("."))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!files.length) throw new Error("U folderu nema slika (JPG, PNG, WEBP, AVIF, TIFF).");

  // Prvo obradi sve, pa tek onda zameni staro
  const photos = [];
  for (const name of files) {
    const { data, info } = await sharp(path.join(source, name))
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
    photos.push({ data, width: info.width, height: info.height });
  }

  // Vremenska oznaka u imenu, da pregledači ne prikažu stare slike iz keša
  const stamp = Date.now().toString(36);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const list = photos.map(({ data, width, height }, index) => {
    const file = `${stamp}-${index + 1}.jpg`;
    fs.writeFileSync(path.join(outDir, file), data);
    return { src: `/gallery/event/${file}`, width, height };
  });
  fs.writeFileSync(manifest, JSON.stringify(list, null, 2) + "\n");
  console.log(`Ubačeno slika: ${list.length}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
