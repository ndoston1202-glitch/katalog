// Android ilova uchun veb fayllarni "www" papkaga yig'adi.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const out = path.join(root, "www");
const files = [
  "index.html", "style.css", "config.js", "demo.js", "i18n.js", "icons.js", "api.js", "app.js", "admin.js",
  "manifest.webmanifest", "sw.js",
];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const f of files) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.cpSync(path.join(root, "icons"), path.join(out, "icons"), { recursive: true });
console.log("www tayyor:", files.length, "fayl + icons/");
