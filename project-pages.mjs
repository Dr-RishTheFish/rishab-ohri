import { mkdirSync, writeFileSync } from "node:fs";
import { effective } from "./studio/model.js";

const root = "https://rishabohri.com/";
const escape = (s) => String(s ?? "").replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const json = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");

export function projectPages(data) {
  const pages = new Map();
  for (const [id, spot] of Object.entries(data)) {
    if (spot.kind !== "spot" || spot.hidden || data[spot.parent]?.hidden ||
        !data[spot.project] || data[spot.project].hidden) continue;
    const p = effective(data, id);
    if (!/^[a-z0-9][a-z0-9_-]*$/i.test(p.repo || "")) continue;
    const slug = p.repo.toLowerCase();
    const path = "projects/" + slug + "/";
    if (pages.has(path)) continue;
    const title = escape(p.title);
    const desc = escape(p.intro);
    const image = p.diagram ? p.diagram + "-waveform.png" : p.art;
    const repo = "https://github.com/Dr-RishTheFish/" + p.repo;
    const url = root + path;
    const schema = { "@context": "https://schema.org", "@type": "CreativeWork",
      name: p.title, description: p.intro, url, sameAs: repo,
      author: { "@type": "Person", name: "Rishab Ohri", url: root } };
    pages.set(path, {name:p.title, url});
    mkdirSync("dist/" + path, { recursive:true });
    writeFileSync("dist/" + path + "index.html", `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — Rishab Ohri</title>
<link rel="canonical" href="${url}">
<link rel="icon" href="/mark.svg">
<meta name="description" content="${desc}">
<meta property="og:title" content="${title} — Rishab Ohri">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${root}assets/${image}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json(schema)}</script>
<style>
@font-face{font-family:Inter;src:url(/assets/inter.woff2)}
body{margin:0 auto;padding:36px 6vw 72px;max-width:890px;background:#fcfcfa;color:#101c2b;font:18px/1.55 Inter,Arial,sans-serif;letter-spacing:-.025em}
a{color:inherit;text-underline-offset:4px}header,nav{display:flex;flex-wrap:wrap;align-items:center;gap:18px}
header{justify-content:space-between;font-weight:650;font-size:16px}
h1{font-size:clamp(38px,7vw,76px);letter-spacing:-.065em;line-height:1.04;margin:64px 0 16px}
h1:after{content:'.';color:#ff601b}small{color:#496075}p{max-width:68ch}
figure{margin:28px 0;display:flex;justify-content:center;gap:3%;padding:20px;background:#ebeff1;border-radius:20px}
figure img{max-width:100%;max-height:440px;object-fit:contain;min-width:0;border-radius:10px}
nav{margin-top:28px;font-size:16px}nav a:first-child{background:#101c2b;color:white;padding:12px 20px;border-radius:32px;text-decoration:none}
</style></head><body>
<header><a href="/"><img src="/mark.svg" width="35" alt=""> Rishab Ohri</a><a href="/#work">All selected work ↗</a></header>
<main><h1>${title}</h1><small>${escape(p.meta)}</small>
<p>${desc}</p>
<figure>${p.visual === "phones" ? '<img src="/assets/lift.webp" alt="Elevator level selection">' : ""}
<img src="/assets/${image}" alt="${title}"></figure>
<p>${escape(p.body)}</p>
<nav><a href="${repo}">${p.mac ? "iOS source" : "View on GitHub"} ↗</a>
${p.mac ? '<a href="https://github.com/Dr-RishTheFish/'+p.mac+'">Mac source ↗</a>' : ""}
<a href="/?project=${slug}#work">Open in portfolio ↗</a></nav></main></body></html>`);
  }
  const urls = [root, ...Array.from(pages.values(), p => p.url)];
  writeFileSync("dist/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => "<url><loc>"+u+"</loc></url>").join("\n") + "\n</urlset>");
  writeFileSync("dist/robots.txt", "User-agent: *\nAllow: /\nSitemap: "+root+"sitemap.xml\n");
  return '<script type="application/ld+json">' + json({
    "@context":"https://schema.org", "@type":"ProfilePage", url:root,
    mainEntity:{"@type":"Person", name:"Rishab Ohri", url:root,
      sameAs:[data.contact.github,data.contact.linkedin].filter(Boolean)},
    hasPart:Array.from(pages.values(), p=>({"@type":"CreativeWork",...p}))
  }) + "</script>";
}
