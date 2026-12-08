// Stop treating pen input as a touchscreen in the bundled Excalidraw package.
// Port of https://github.com/LennyMalcolm0/excalidraw/pull/422 (fixes excalidraw#11173):
// pen taps with the line/arrow tool enter multipoint mode, and mouse clicks keep
// working after pen use. Idempotent; runs on postinstall because npm overwrites node_modules.
import fs from "fs";

const dist = "./node_modules/@zsviczian/excalidraw/dist/obsidian";
const files = ["excalidraw.production.min.js", "excalidraw.development.js"];
const pattern = /(\.isTouchScreen\s*&&\s*\[)"pen",\s*"touch"(\]\.includes\()/g;

for (const file of files) {
  const path = `${dist}/${file}`;
  if (!fs.existsSync(path)) {
    console.warn(`patch-excalidraw-pen-touch: ${path} not found, skipping`);
    continue;
  }
  const source = fs.readFileSync(path, "utf8");
  const matches = source.match(pattern)?.length ?? 0;
  if (matches === 0) {
    const patched = /\.isTouchScreen\s*&&\s*\["touch"\]\.includes\(/.test(source);
    console.log(`patch-excalidraw-pen-touch: ${file} ${patched ? "already patched" : "pattern not found; check the Excalidraw version"}`);
    continue;
  }
  fs.writeFileSync(path, source.replace(pattern, '$1"touch"$2'));
  console.log(`patch-excalidraw-pen-touch: patched ${matches} occurrence(s) in ${file}`);
}
