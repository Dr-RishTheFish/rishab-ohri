import { rows, effective } from "./model.js";
const data = JSON.parse(document.getElementById("portfolio-data").textContent);
const find = (s) => document.querySelector(s);
const editing = !!window.frameElement?.hasAttribute("data-edit");
const all = (s) => [...document.querySelectorAll(s)];
const clean = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const media = (f) =>
  !f
    ? ""
    : f.startsWith("films/")
      ? f
      : f.startsWith("uploads/") &&
          window.frameElement?.hasAttribute("data-draft")
        ? "/api/studio?op=file&path=" + encodeURIComponent(f)
        : "assets/" + f;
const load = (id) =>
  rows(data, id).filter(
    ([k, v]) =>
      !v.hidden && (!v.project || (data[v.project] && !data[v.project].hidden)),
  );
const theme = data.theme;
function decorate(el, id) {
  if (!el) return;
  const r = effective(data, id);
  el.dataset.record = id;
  if (r.hidden) el.hidden = true;
  if (r.color) el.style.color = r.color;
  if (r.background) el.style.backgroundColor = r.background;
  if (r.spacing != null) el.style.paddingBlock = r.spacing + "px";
  if (r.radius != null)
    (el.querySelector(".visual,.still,.mat") || el).style.borderRadius =
      r.radius + "px";
  if (r.shadow) el.style.filter = "drop-shadow(0 6px 12px #11203320)";
  if (r.font) el.style.fontFamily = r.font;
  if (r.size) {
    el.style.fontSize = r.size + "px";
    el.querySelectorAll(
      "h1,h2,.caption strong,.lead,.blurb,.caption small,p",
    ).forEach((x) => (x.style.fontSize = r.size + "px"));
  }
  if (r.span)
    el.style.setProperty(
      "--span",
      Math.min(
        r.span,
        data[r.parent]?.columns || (r.parent === "work" ? 2 : 3),
      ),
    );
  if (r.effect) el.dataset.effect = r.effect;
  if (r.height)
    el.querySelector(".visual,.still,.mat")?.style.setProperty(
      "height",
      r.height + "px",
    );
}
const { hero, contact, resume, about } = data;
decorate(document.body, "theme");
document.body.removeAttribute("data-record");
decorate(find("header"), "hero");
decorate(find("footer"), "contact");
find("header").style.backgroundImage = 'url("' + media(hero.art) + '")';
find("h1").firstChild.textContent = hero.title;
find(".lead").textContent = hero.description;
find(".lead").style.whiteSpace = "pre-line";
all(".availability").forEach((e) => (e.textContent = hero.status));
const hint = find(".tear-hint");
hint.textContent = hero.hint;
if (hero.x != null || hero.y != null) {
  if (hero.x != null) hint.style.left = hero.x + "%";
  if (hero.y != null) {
    hint.style.top = hero.y + "%";
    hint.style.bottom = "auto";
  }
}
window.roSilk = hero.silk ? media(hero.art) : null;
find("footer h2").textContent = contact.title;
find(".end span").textContent = contact.credit;
const email = find(".email a");
email.href = "mailto:" + contact.email;
email.textContent = contact.email;
for (const [i, key] of ["github", "linkedin"].entries())
  for (const sel of [".social a", ".end a"]) all(sel)[i].href = contact[key];
all("[data-preview],[download],.resume-bar a").forEach(
  (e) => (e.href = media(resume.pdf)),
);
find(".resume-page img").src = media(resume.poster);
const main = find("main"),
  nav = find("nav");
for (const [id, r] of rows(data, "sections")) {
  let s = document.getElementById(id),
    a = find('nav a[href="#' + id + '"]');
  if (!s) {
    s = document.createElement("section");
    s.id = id;
    s.innerHTML = '<h2></h2><p></p><div class="grid"></div>';
    s.querySelector("p").textContent = r.description || "";
    for (const [k, c] of load(id)) {
      let card = document.createElement("article");
      decorate(card, k);
      if (c.art) {
        let image = new Image();
        image.src = media(c.art);
        image.alt = "";
        card.append(image);
      }
      let h = document.createElement("h3"),
        p = document.createElement("p");
      h.textContent = c.title;
      p.textContent = c.description;
      card.append(h, p);
      if (c.url) {
        let link = document.createElement("a");
        link.href = c.url;
        link.textContent = "View ↗";
        card.append(link);
      }
      s.querySelector(".grid").append(card);
    }
  }
  if (id !== "about") s.classList.add("wrap");
  main.append(s);
  decorate(s, id);
  s.querySelector("h2").textContent = r.title;
  if (r.columns)
    s.querySelectorAll(".grid,#collection,.reels").forEach((g) => {
      g.style.setProperty("--cols", r.columns);
      g.classList.add("custom-grid");
    });
  if (!a) {
    a = document.createElement("a");
    a.href = "#" + id;
  }
  if (r.hidden || !r.nav) a.remove();
  else {
    a.textContent = r.nav;
    nav.insertBefore(a, find("nav .pill"));
  }
}
main.querySelector(":scope > .wrap:empty")?.remove();
const holder = main.querySelector(":scope > div.wrap");
if (holder && !holder.children.length) holder.remove();
find("#architecture h3").textContent = data.work.subtitle;
find("#architecture").style.display = load("labs").length ? "" : "none";
find(".skip").href =
  nav.querySelector('a[href^="#"]:not(.brand)')?.hash || "#contact";
find(".bio p").textContent = about.description;
find(".bio img").src = media(about.portrait);
find("#about").style.setProperty("--scene", 'url("' + media(about.art) + '")');
const bio = find(".bio");
if (about.x != null || about.y != null) {
  bio.style.setProperty("--x", (about.x || 0) + "%");
  bio.style.setProperty("--y", (about.y || 0) + "px");
  bio.classList.add("placed");
}
if (about.glass != null)
  bio.style.backdropFilter = "blur(" + about.glass + "px)";
all(".bio .line").forEach((e) => e.remove());
for (let [id, r] of load("about")) {
  let line = document.createElement("div");
  line.className = "line";
  line.innerHTML = "<strong></strong><span></span>";
  line.firstChild.textContent = r.title;
  line.lastChild.textContent = r.description;
  decorate(line, id);
  bio.insertBefore(line, bio.querySelector(".pill"));
}
const articles = all("#experience article");
articles.forEach((a) => a.remove());
for (let [id, r] of load("experience")) {
  const item = articles[Number(id.slice(3))] || articles[0].cloneNode(true);
  item.querySelector("h3").textContent = r.title;
  item.querySelector("time").textContent = r.date;
  item.querySelector("strong").textContent = r.role;
  item.querySelector(".stamp").textContent = r.stamp || r.title[0];
  let p = item.querySelector("p") || document.createElement("p");
  if (
    p.textContent.trim().replace(/\s+/g, " ") !== r.description ||
    data.design.hidden
  )
    p.textContent = r.description || "";
  if (r.description) item.children[1].append(p);
  else p.remove();
  decorate(item, id);
  find("#experience").append(item);
}
const template = find(".film").cloneNode(true);
find(".reels").replaceChildren();
for (const [id, r] of load("films")) {
  const f = template.cloneNode(true);
  f.querySelector("img").src = media(r.art);
  f.querySelector(".runtime").textContent = r.duration;
  f.querySelector("strong").textContent = r.title;
  f.querySelector(".blurb").textContent = r.description;
  f.dataset.film = media(r.video);
  f.setAttribute("aria-label", "Play " + r.title);
  decorate(f, id);
  find(".reels").append(f);
}
let design = find(".railhead p");
design.firstChild.textContent = data.design.description + " ";
design.querySelector("a").href = data.design.url;
const project = ([id]) => {
  let r = effective(data, id),
    base = data[data[id].project] || data[id];
  const p = {
    ...r,
    id,
    lab: r.parent === "labs" || (r.parent === "archive" && r.lab),
    diagram: base.diagram,
  };
  if (!p.art && p.diagram) p.art = p.diagram + ".svg";
  for (let f of ["title", "meta", "body", "intro", "demo"]) p[f] = clean(p[f]);
  return p;
};
window.portfolio = {
  media,
  decorate,
  projects: [...load("work"), ...load("labs")].map(project),
  catalog: load("archive").map(project),
  artwork: load("design").map(([id, r]) => [
    r.art,
    clean(r.title),
    clean(r.meta),
    clean(r.body),
    r.video,
    id,
  ]),
};
if (!window.portfolio.artwork.length) find("#design .controls").hidden = true;
if (editing) {
  document.body.classList.add("editing");
  find("#sound").disabled = true;
}
