/**
 * Ubacuje slike sa skupa na početnu stranu.
 *
 *   npm run event-photos -- /putanja/do/foldera              („Sa prošlog skupa“)
 *   npm run event-photos -- /putanja/do/foldera grocka-2026  („Naši skupovi“)
 *
 * Smanjuje slike, snima ih u public/gallery/<naziv> i upisuje spisak u
 * src/data/<naziv>-gallery.json. Prethodni sadržaj tog foldera se zamenjuje.
 * Redosled na sajtu je redosled imena fajlova; prva slika je najveća.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const name = process.argv[3] || "event";
if (!/^[a-z0-9-]+$/.test(name)) throw new Error("Naziv sme da ima samo mala slova, brojeve i crticu.");
const outDir = path.join(root, "public", "gallery", name);
const manifest = path.join(root, "src", "data", `${name}-gallery.json`);

/** sharp ne čita HEIC sa iPhone-a, pa ga na Mac-u prvo pretvara sips. */
function readable(file) {
  if (!/\.hei[cf]$/i.test(file)) return file;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vss-"));
  const out = path.join(dir, "slika.jpg");
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "95", file, "--out", out]);
  return out;
}

async function main() {
  const source = process.argv[2] && path.resolve(process.argv[2]);
  if (!source || !fs.existsSync(source)) {
    throw new Error("Navedi folder: npm run event-photos -- /putanja/do/foldera");
  }
  if (source === outDir) throw new Error("Izvorni folder ne može biti folder galerije.");

  const files = fs
    .readdirSync(source)
    .filter((name) => /\.(jpe?g|png|webp|avif|tiff?|hei[cf])$/i.test(name) && !name.startsWith("."))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!files.length) throw new Error("U folderu nema slika (JPG, PNG, WEBP, AVIF, TIFF, HEIC).");

  // Prvo obradi sve, pa tek onda zameni staro
  const photos = [];
  for (const photo of files) {
    const { data, info } = await sharp(readable(path.join(source, photo)))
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
    return { src: `/gallery/${name}/${file}`, width, height };
  });
  fs.writeFileSync(manifest, JSON.stringify(list, null, 2) + "\n");
  console.log(`Ubačeno slika: ${list.length}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
