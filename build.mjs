import { projectPages } from "./project-pages.mjs";
import { build } from "esbuild";
import {
  readFileSync as read,
  writeFileSync as write,
  cpSync as cp,
  existsSync,
  mkdirSync,
  rmSync,
} from "node:fs";
import { validate } from "./studio/validate.js";
import { mediaFields } from "./studio/model.js";
const d = validate(JSON.parse(read("content.json")));
for (const r of Object.values(d))
  for (const f of mediaFields)
    if (
      r[f] &&
      !existsSync((r[f].startsWith("films/") ? "" : "assets/") + r[f])
    )
      throw Error("Missing file " + r[f]);
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (let f of [
  "assets",
  "films",
  "content.json",
  "site.js",
  "archive.js",
  "silk.js",
  "style.css",
  "mark.svg",
])
  cp(f, "dist/" + f, { recursive: true });
// Keep the résumé URL used by external links current after replacements.
if (d.resume.pdf !== "Rishab-Ohri.pdf")
  cp("assets/" + d.resume.pdf, "dist/assets/Rishab-Ohri.pdf");
write(
  "dist/index.html",
  read("index.html", "utf8").replace("</head>", () => projectPages(d) + "</head>").replace(
    'id="portfolio-data">',
    () => 'id="portfolio-data">' + JSON.stringify(d).replaceAll("<", "\\u003c"),
  ),
);
await build({
  entryPoints: ["studio/render.js"],
  bundle: true,
  outfile: "dist/render.js",
  minify: true,
});
cp("studio/admin.html", "dist/studio.html");
cp("studio/admin.html", "dist/admin.html");
await build({
  entryPoints: ["studio/editor.jsx"],
  bundle: true,
  outfile: "dist/admin.js",
  minify: true,
  format: "esm",
  external: ["/pdf.mjs", "/assets/*"],
  define: { "process.env.NODE_ENV": '"production"' },
});
for (let name of ["pdf", "pdf.worker"])
  cp(
    "node_modules/pdfjs-dist/build/" + name + ".min.mjs",
    "dist/" + name + ".mjs",
  );
cp("node_modules/pdfjs-dist/standard_fonts", "dist/standard_fonts", {
  recursive: true,
});
