import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  Check,
  ChevronRight,
  Cloud,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Folder,
  GripVertical,
  History,
  Images,
  Layers,
  LogOut,
  Monitor,
  Palette,
  PanelLeft,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  Upload,
  X,
  GitBranch,
  LockKeyhole,
  Maximize2,
} from "lucide-react";
import { upload } from "@vercel/blob/client";
import {
  rows,
  changes,
  apply,
  copy,
  effective,
  fixed,
  issues,
  rebase,
  same,
  mediaFields,
} from "./model.js";

import "./admin.css";

const uuid = () => crypto.randomUUID(),
  fmt = (t) =>
    new Date(t).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
const api = async (op, body) => {
  let r = await fetch(
    "/api/studio?op=" + op,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const j = await r.json();
  if (!r.ok) throw Error(j.error || "Service unavailable");
  return j;
};
const src = (f) =>
  !f
    ? ""
    : f.startsWith("films/")
      ? "/" + f
      : f.startsWith("uploads/")
        ? "/api/studio?op=file&path=" + encodeURIComponent(f)
        : "/assets/" + f;
const storeFile = async (file) => {
  const suffix = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "application/pdf": "pdf",
    "video/mp4": "mp4",
  }[file.type];
  if (!suffix || file.size > 35 * 1024 * 1024)
    throw Error("Use PNG, JPEG, WebP, MP4 or PDF up to 35 MB.");
  const path = "uploads/" + uuid() + "." + suffix;
  await upload(path, file, {
    access: "private",
    handleUploadUrl: "/api/studio?op=upload",
    multipart: file.size > 4500000,
    contentType: file.type,
  });
  return path;
};
async function resumeUpload(file) {
  const pdfjs = await import("/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";
  const doc = await pdfjs.getDocument({
    data: await file.arrayBuffer(),
    standardFontDataUrl: location.origin + "/standard_fonts/",
    isEvalSupported: false,
  }).promise;
  if (doc.numPages !== 1)
    throw Error("Choose a one-page résumé for the current viewer.");
  const page = await doc.getPage(1),
    vp = page.getViewport({
      scale: 1800 / page.getViewport({ scale: 1 }).width,
    }),
    canvas = document.createElement("canvas");
  if (vp.height > 6000) throw Error("Use a standard page size.");
  canvas.width = vp.width;
  canvas.height = vp.height;
  await page.render({
    canvas,
    canvasContext: canvas.getContext("2d"),
    viewport: vp,
  }).promise;
  const png = await new Promise((ok) => canvas.toBlob(ok));
  await doc.loadingTask.destroy();
  return { pdf: await storeFile(file), poster: await storeFile(png) };
}
function Icon({ label, icon: I, onClick, active, ...rest }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={"icon " + (active ? "active" : "")}
      onClick={onClick}
      {...rest}
    >
      <I size={16} />
    </button>
  );
}
const screens = { Desktop: 1320, Tablet: 768, Phone: 390 };
const navs = { Layers, Media: Images, Drafts: Folder, History };
const titleOf = (d, id) =>
  id === "hero"
    ? "Banner"
    : id === "contact"
      ? "Contact"
      : id === "theme"
        ? "Site styles"
        : effective(d, id).title || id;
const parentOf = (d, id) =>
  d[id]?.kind === "section" ? "sections" : d[id]?.parent;
const orderAt = (list, index) =>
  !list.length
    ? 0
    : index === 0
      ? list[0][1].order - 1
      : index === list.length
        ? list.at(-1)[1].order + 1
        : (list[index - 1][1].order + list[index][1].order) / 2;
function move(d, k, index) {
  const list = rows(d, parentOf(d, k)).filter(([a]) => a !== k);
  if (index < 0 || index > list.length) return d;
  const next = copy(d);
  next[k].order = orderAt(list, index);
  return next;
}
const layoutKeys = [
  "color",
  "background",
  "size",
  "span",
  "height",
  "radius",
  "effect",
  "shadow",
  "font",
  "spacing",
];
const addKinds = {
  archive: "project",
  films: "film",
  design: "design",
  experience: "job",
  about: "fact",
};
const formFields = {
  hero: "title status description hint",
  theme: "",
  contact: "title email github linkedin credit",
  resume: "",
  section: "title nav description",
  job: "title role date stamp description",
  fact: "title description",
  film: "title duration description",
  design: "title meta body",
  project: "title meta intro body repo demo",
  spot: "title meta intro body",
  card: "title description url",
};
const labels = {
  status: "Availability",
  repo: "GitHub repo name",
  demo: "Demo URL",
  meta: "Subtitle",
  nav: "Navigation label",
  body: "Details",
  art: "Image",
  extra: "Second image",
  cover: "Card cover",
  portrait: "Portrait",
  pdf: "One-page PDF",
  hint: "Silk hint",
  mac: "Mac repo name",
  url: "Link",
  intro: "Summary",
  size: "Text size",
  x: "Horizontal position",
  y: "Vertical position",
  glass: "Glass blur",
};
const fieldsFor = (k, r) =>
  k === "work"
    ? "title subtitle nav"
    : k === "design"
      ? "title nav description url"
      : fixed.includes(k) && r.kind === "section" && k !== "about"
        ? "title nav"
        : formFields[r.kind] + (r.mac ? " mac" : "");
function propList(k, r) {
  return k === "about"
    ? ["portrait", "art"]
    : k === "hero"
      ? ["art"]
      : k === "resume"
        ? ["pdf"]
        : r.kind === "project"
          ? ["cover", ...(!r.lab ? ["art", "extra"] : [])]
          : r.kind === "spot"
            ? ["cover"]
            : ["design", "film"].includes(r.kind)
              ? ["art", "video"]
              : r.kind === "card"
                ? ["art"]
                : [];
}
let template = "";
function Canvas({
  data,
  view,
  edit,
  selected,
  select,
  update,
  reorder,
  focus,
}) {
  const frame = ref(),
    outer = ref(),
    pos = ref(0),
    [scale, setScale] = state(1),
    [html, setHtml] = state("");
  const width = screens[view];
  effect(() => {
    const observer = new ResizeObserver(([e]) =>
      setScale(Math.min(1, e.contentRect.width / width)),
    );
    observer.observe(outer.current);
    return () => observer.disconnect();
  }, [width]);
  effect(() => {
    let t = setTimeout(() => {
      const doc = frame.current?.contentDocument;
      if (doc?.body) pos.current = doc.documentElement.scrollTop;
      const safe = JSON.stringify(data).replaceAll("<", "\\u003c");
      setHtml(
        template
          .replace(
            /(<script type="application\/json" id="portfolio-data">)[\s\S]*?<\/script>/,
            (_, start) => start + safe + "</script>",
          )
          .replace("<head>", '<head><base href="/">'),
      );
    }, 170);
    return () => clearTimeout(t);
  }, [data, edit]);
  function mark(scroll = false) {
    let doc = frame.current?.contentDocument;
    if (!doc) return;
    doc
      .querySelectorAll("[data-picked]")
      .forEach((el) => el.removeAttribute("data-picked"));
    if (!edit) return;
    let el = doc.querySelector('[data-record="' + selected + '"]');
    if (
      !el &&
      selected?.startsWith("project") &&
      doc.querySelector("#more")?.getAttribute("aria-expanded") === "false"
    ) {
      doc.querySelector("#more").click();
      el = doc.querySelector('[data-record="' + selected + '"]');
    }
    if (el) {
      el.setAttribute("data-picked", "");
      if (scroll) el.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }
  effect(() => mark(true), [selected, focus]);
  function loaded() {
    const doc = frame.current.contentDocument,
      w = doc.defaultView;
    if (!doc.querySelector("header")) return;
    w.scrollTo({ top: pos.current, behavior: "instant" });
    if (!edit) {
      doc.addEventListener("click", (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        e.preventDefault();
        doc
          .getElementById(link.getAttribute("href").slice(1))
          ?.scrollIntoView();
      });
      return;
    }
    mark();
    let dragging;
    const target = (e) => e.target.closest("[data-record]");
    doc.addEventListener(
      "click",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        const el = target(e);
        if (el) select(el.dataset.record);
      },
      true,
    );
    doc.addEventListener(
      "pointerdown",
      (e) => {
        const el = target(e);
        if (!el) return;
        e.preventDefault();
        e.stopPropagation();
        const id = el.dataset.record,
          overlay =
            e.target.closest(".tear-hint") ||
            (id === "about" && w.innerWidth > 950 && e.target.closest(".bio"));
        const box = el.getBoundingClientRect();
        const handle = e.target.closest(".visual,.still,.mat");
        dragging = {
          id,
          el,
          overlay,
          x: e.clientX,
          y: e.clientY,
          box,
          resize:
            handle && e.clientY > handle.getBoundingClientRect().bottom - 20,
          handle,
        };
      },
      true,
    );
    doc.addEventListener("pointermove", (e) => {
      if (!dragging || !e.buttons) return;
      let { x, y, overlay, handle, resize } = dragging;
      if (overlay)
        overlay.style.transform =
          "translate(" + (e.clientX - x) + "px," + (e.clientY - y) + "px)";
      else if (resize) handle.style.outline = "3px solid #2a70fa";
      else dragging.el.style.opacity = ".6";
    });
    doc.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      const { id, x, y, box, overlay, el, resize, handle } = dragging;
      dragging = null;
      el.style.opacity = "";
      let dx = e.clientX - x,
        dy = e.clientY - y;
      if (handle) handle.style.outline = "";
      if (overlay) overlay.style.transform = "";
      if (Math.abs(dx) + Math.abs(dy) < 5) return;
      if (overlay) {
        let rect = overlay.getBoundingClientRect();
        const hint = id === "hero";
        update(id, {
          x: Math.round(
            Math.max(
              0,
              Math.min(
                hint ? 90 : 49,
                hint
                  ? ((rect.left + dx) * 100) / box.width
                  : (data.about.x || 0) + (dx * 100) / box.width,
              ),
            ),
          ),
          y: Math.round(
            hint
              ? Math.max(
                  0,
                  Math.min(94, ((rect.top - box.top + dy) * 100) / box.height),
                )
              : Math.max(-50, Math.min(80, (data.about.y || 0) + dy)),
          ),
        });
      } else if (resize)
        update(id, {
          height: Math.round(
            Math.max(
              100,
              Math.min(750, handle.getBoundingClientRect().height + dy),
            ),
          ),
        });
      else {
        const dest = target(e)?.dataset.record;
        if (dest && dest !== id) reorder(id, dest);
      }
    });
  }
  return (
    <div className="canvas" ref={outer}>
      <div
        className="device"
        style={{
          width: width * scale,
          height:
            view === "Desktop"
              ? "100%"
              : "min(100%, " + (view === "Phone" ? 844 : 1024) * scale + "px)",
        }}
      >
        <iframe
          key={edit ? "edit" : "preview"}
          title="Portfolio canvas"
          ref={frame}
          data-edit={edit ? "true" : undefined}
          data-draft="true"
          style={{
            width,
            height: 100 / scale + "%",
            transform: "scale(" + scale + ")",
          }}
          srcDoc={html}
          onLoad={loaded}
        />
      </div>
    </div>
  );
}

function Studio() {
  const [live, setLive] = state(null),
    [data, setData] = state(null),
    [draft, setDraft] = state(null),
    [drafts, setDrafts] = state([]),
    [history, setHistory] = state([]),
    [page, setPage] = state(1);
  const [selected, setSelected] = state("hero"),
    [tab, setTab] = state("Layers"),
    [mode, setMode] = state("edit"),
    [view, setView] = state(innerWidth < 750 ? "Phone" : "Desktop"),
    [sheet, setSheet] = state(""),
    [checked, setChecked] = state([]),
    [restore, setRestore] = state(null);
  const [status, setStatus] = state(""),
    [notice, setNotice] = state(""),
    [busy, setBusy] = state(false),
    [login, setLogin] = state(false),
    [pending, setPending] = state(null),
    [focus, setFocus] = state(0),
    [open, setOpen] = state(["work"]),
    [query, setQuery] = state("");
  const undo = ref([]),
    redo = ref([]),
    saveQueue = ref(Promise.resolve()),
    last = ref(),
    etag = ref(),
    latest = ref(),
    base = ref(),
    drag = ref(),
    fileInput = ref(),
    lock = ref(false),
    generation = ref(0);
  latest.current = data;
  const error = (e) => {
    setNotice(e.message);
    if (e.message.includes("Sign in")) setStatus("Session expired");
  };
  async function run(fn) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setNotice("");
    try {
      await fn();
    } catch (e) {
      error(e);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const start = (d, doc, b = d, tag) => {
    generation.current++;
    setDraft(doc);
    base.current = b;
    etag.current = tag;
    last.current = tag ? d : null;
    undo.current = [];
    redo.current = [];
    setData(d);
    setStatus(tag ? "Saved" : "Saving…");
    setMode("edit");
    setSheet("");
    setSelected("hero");
  };
  async function init() {
    const r = await fetch("/api/studio?op=state", { cache: "no-store" });
    if (r.status === 401) {
      setLogin(true);
      return;
    }
    const info = await r.json();
    if (!r.ok) throw Error(info.error);
    template = await (await fetch("/", { cache: "no-store" })).text();
    setLive(info.live);
    setDrafts(info.drafts);
    const recent =
      info.drafts.find((v) => v.id === localStorage.getItem("ro-last")) ||
      info.drafts.sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    if (recent) await loadDraft(recent, info.live);
    else start(info.live, { id: uuid(), name: "My workspace" });
    const status = await api("pending");
    if (status.pending) setPending(status);
  }
  effect(() => {
    run(init);
  }, []);
  function save(d, doc = draft) {
    const g = generation.current;
    const job = saveQueue.current
      .catch(() => {})
      .then(async () => {
        if (g !== generation.current || d === last.current || !doc) return;
        setStatus("Saving…");
        try {
          const s = await api("draft", {
            ...doc,
            etag: etag.current,
            base: base.current,
            data: d,
          });
          if (g !== generation.current) return;
          etag.current = s.etag;
          last.current = d;
          localStorage.setItem("ro-last", doc.id);
          setDrafts((a) => [
            { id: doc.id, name: doc.name, date: Date.now() },
            ...a.filter((v) => v.id !== doc.id),
          ]);
          if (latest.current === d) setStatus("Saved");
        } catch (e) {
          setStatus("Save failed");
          throw e;
        }
      });
    saveQueue.current = job;
    return job;
  }
  effect(() => {
    if (!draft || !data || data === last.current) return;
    setStatus("Unsaved");
    let timer = setTimeout(() => save(data).catch(error), 800);
    return () => clearTimeout(timer);
  }, [data, draft]);
  effect(() => {
    const guard = (e) => {
      if (latest.current && latest.current !== last.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, []);
  async function loadDraft(doc, current = live) {
    const r = await api(
      "draft&id=" + doc.id + "&name=" + encodeURIComponent(doc.name),
    );
    let next = r.data;
    if (!same(current, r.base)) {
      const { conflicts, merged } = rebase(r.base, r.data, current);
      if (conflicts.length) {
        const labels = conflicts.map((x) => x.title + " " + x.f).join(", ");
        if (
          !confirm(
            "New live edits overlap this draft (" +
              labels +
              "). Open an independent copy of the old draft to compare against the new site? Cancel opens a fresh workspace. The original stays saved.",
          )
        )
          next = current;
        return start(
          next,
          {
            id: uuid(),
            name:
              next === current
                ? "Fresh workspace"
                : doc.name.slice(0, 50) + " copy",
          },
          current,
        );
      }
      next = merged;
    }
    localStorage.setItem("ro-last", doc.id);
    start(next, doc, current, r.etag);
  }
  function change(d) {
    if (!d || same(latest.current, d)) return;
    undo.current = [...undo.current.slice(-59), latest.current];
    redo.current = [];
    setData(d);
    latest.current = d;
  }
  function update(id, fields) {
    const d = copy(latest.current);
    for (let [f, v] of Object.entries(fields)) {
      if (v === undefined) delete d[id][f];
      else d[id][f] = v;
    }
    change(d);
  }
  function select(id) {
    if (!latest.current[id]) return;
    setSelected(id);
    setFocus((x) => x + 1);
    if (innerWidth < 900) setSheet("inspector");
  }
  function reorder(k, dest) {
    const d = latest.current,
      group = parentOf(d, k);
    if (!group || !dest || k === dest) return;
    if (d[dest]?.kind !== "section" && group === "sections")
      dest = d[dest]?.parent;
    if (group !== parentOf(d, dest)) {
      if (
        group === "archive" &&
        (dest === "work" || d[dest]?.parent === "work")
      )
        return feature(k);
      return setNotice(
        "Drag within the same group or use Feature to add a project to Selected work.",
      );
    }
    change(
      move(
        d,
        k,
        rows(d, group).findIndex(([i]) => i === dest),
      ),
    );
  }
  function feature(id) {
    const d = latest.current;
    const found = Object.keys(d).find((k) => d[k].project === id);
    if (found) return select(found);
    const k = "spot" + uuid();
    change({
      ...d,
      [k]: {
        kind: "spot",
        parent: "work",
        project: id,
        order: orderAt(rows(d, "work"), 0),
      },
    });
    setOpen((a) => [...a, "work"]);
    select(k);
  }
  function add(parent) {
    const kind = parent === "sections" ? "section" : addKinds[parent] || "card",
      k = kind + uuid();
    const r = {
      kind,
      title: "New " + kind,
      order: orderAt(rows(data, parent), rows(data, parent).length),
    };
    if (kind === "section") Object.assign(r, { nav: "", description: "" });
    else r.parent = parent;
    if (kind === "project")
      Object.assign(r, {
        category: "Apps",
        type: "Software",
        meta: "",
        intro: "",
        body: "",
        repo: "",
      });
    change({ ...data, [k]: r });
    setOpen((a) => [...a, parent, k]);
    select(k);
  }
  function remove(k) {
    const d = copy(data),
      children = Object.keys(d).filter(
        (id) => d[id].project === k || d[id].parent === k,
      );
    if (
      !confirm(
        "Remove " +
          titleOf(d, k) +
          (children.length ? " and " + children.length + " linked cards" : "") +
          " from this draft?",
      )
    )
      return;
    for (let id of [k, ...children]) delete d[id];
    change(d);
    select("hero");
  }
  function duplicate(k) {
    const key = data[k].kind + uuid(),
      d = copy(data);
    d[key] = {
      ...d[k],
      order: orderAt(rows(d, parentOf(d, k)), 0),
      title: titleOf(d, k) + " copy",
    };
    if (d[k].kind === "section")
      for (let [, r] of rows(data, k))
        d[r.kind + uuid()] = { ...r, parent: key };
    change(d);
    select(key);
  }
  function draftNew(blank = false) {
    const name = prompt(
      "Draft name",
      blank ? "New direction" : draft.name + " copy",
    )?.trim();
    if (!name) return;
    if (
      !/^[\p{L}\p{N} _.-]{1,60}$/u.test(name) ||
      name === "." ||
      name === ".."
    )
      return setNotice("Use 1–60 letters, numbers, spaces, periods or dashes.");
    run(async () => {
      if (status !== "Save failed") await save(data);
      start(blank ? live : data, { id: uuid(), name }, live);
    });
  }
  function go(t) {
    setTab(t);
    setSheet("layers");
    setQuery("");
    if (t === "History")
      run(async () => {
        setPage(1);
        setHistory(await api("history"));
      });
  }
  function compare(old) {
    setRestore(old);
    setChecked([]);
    setMode("review");
    setSheet("");
  }
  const diff = live && data ? changes(live, restore || data) : [];
  const chosen = diff.filter((e) => checked.includes(e.id));
  const release =
    mode === "review" ? apply(live, restore || data, chosen) : data;
  const problems = release ? issues(release) : [];
  if (mode === "review")
    for (let e of chosen)
      if (
        e.op === "Add" &&
        (release[e.k]?.hidden || release[release[e.k]?.parent]?.hidden)
      )
        problems.push("Show " + e.title + " or uncheck it to keep it private.");
  async function track(p, submitted) {
    setPending(p);
    setNotice("Saved to GitHub · Deploying to Vercel…");
    for (let n = 0; n < 32; n++) {
      await new Promise((ok) => setTimeout(ok, 3000));
      if ((await api("status")).digest === p.digest) {
        const d = (await api("state")).live;
        const remaining =
          submitted && !restore
            ? apply(
                d,
                data,
                diff.filter((e) => !checked.includes(e.id)),
              )
            : d;
        setLive(d);
        setPending(null);
        setRestore(null);
        start(
          remaining,
          submitted && !restore ? draft : { name: "After release", id: uuid() },
          d,
          submitted && !restore ? etag.current : null,
        );
        last.current = null;
        await save(remaining, submitted && !restore ? draft : null);
        setNotice("Live on rishabohri.com · Verified");
        return;
      }
    }
    setNotice(
      "GitHub saved the release. Production is still on the previous version. Check Vercel before retrying.",
    );
  }
  async function publish() {
    await save(data);
    const result = await api("publish", {
      base: live,
      data: restore || data,
      selection: checked,
    });
    await track(result, true);
  }
  if (!data)
    return (
      <main className="gate">
        <div>
          <img src="/mark.svg" width="60" />
          <h1>Portfolio Studio</h1>
          <p>
            {notice ||
              (!login
                ? "Opening workspace…"
                : location.search
                  ? "GitHub could not verify access. Sign in as Dr-RishTheFish."
                  : "Private workspace for Rishab Ohri")}
          </p>
          {login ? (
            <a className="primary" href="/api/studio?op=login">
              <LockKeyhole size={15} /> Sign in with GitHub
            </a>
          ) : (
            notice && <button onClick={() => location.reload()}>Retry</button>
          )}
        </div>
      </main>
    );

  const id = data[selected] ? selected : "hero",
    r = data[id],
    v = effective(data, id),
    parent = parentOf(data, id);
  const record = (k, depth = 0) => {
    const row = data[k],
      group = parentOf(data, k),
      list = rows(data, group),
      i = list.findIndex(([a]) => a === k),
      section = row.kind === "section",
      expanded = open.includes(k);
    return (
      <React.Fragment key={k}>
        <div
          className={
            "row " +
            (selected === k ? "picked " : "") +
            (row.hidden ? "dim" : "")
          }
          style={{ paddingLeft: 6 + depth * 14 }}
          draggable={!!group}
          onDragStart={(e) => {
            drag.current = k;
            e.dataTransfer.setData("text/plain", k);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            reorder(drag.current, k);
            drag.current = null;
          }}
        >
          {group && <GripVertical size={13} className="handle" />}
          {section && (
            <Icon
              label={"Expand " + row.title}
              icon={ChevronRight}
              active={expanded}
              onClick={() =>
                setOpen(expanded ? open.filter((a) => a !== k) : [...open, k])
              }
            />
          )}
          <button className="text" onClick={() => select(k)}>
            {titleOf(data, k)}
          </button>
          {group && (
            <div className="tools">
              <Icon
                label="Move up"
                icon={ArrowUp}
                disabled={i < 1}
                onClick={() => change(move(data, k, i - 1))}
              />
              <Icon
                label="Move down"
                icon={ArrowDown}
                disabled={i >= list.length - 1}
                onClick={() => change(move(data, k, i + 1))}
              />
            </div>
          )}
          {group && (
            <Icon
              label={row.hidden ? "Show" : "Hide"}
              icon={row.hidden ? EyeOff : Eye}
              onClick={() => update(k, { hidden: !row.hidden })}
            />
          )}
        </div>
        {section && expanded && (
          <div className="nest">
            {rows(data, k).map(([child]) => record(child, 1))}
            {k === "work" && (
              <>
                <small>Architecture</small>
                {rows(data, "labs").map(([child]) => record(child, 1))}
              </>
            )}
            {k === "work" ? (
              <button
                className="linebtn"
                onClick={() => {
                  select("archive");
                  setOpen([...open, "archive"]);
                }}
              >
                Feature from All projects ↗
              </button>
            ) : (
              <button className="linebtn" onClick={() => add(k)}>
                <Plus size={14} /> Add {addKinds[k] || "card"}
              </button>
            )}
          </div>
        )}
      </React.Fragment>
    );
  };
  const field = (f, opts) => {
    const value = v[f] ?? "",
      custom = r.kind === "spot" && r[f] !== undefined;
    const props = {
      value,
      onChange: (e) => update(id, { [f]: e.target.value }),
    };
    return (
      <label key={f}>
        <span>
          {labels[f] || f}
          {custom && (
            <button
              title="Use library value"
              onClick={(e) => {
                e.preventDefault();
                update(id, { [f]: undefined });
              }}
            >
              Reset ↶
            </button>
          )}
        </span>
        {opts ? (
          <select {...props}>
            {opts.map((o) => (
              <option key={o} value={o}>
                {o || "Inherit"}
              </option>
            ))}
          </select>
        ) : ["description", "intro", "body"].includes(f) ? (
          <textarea rows={4} {...props} />
        ) : (
          <input {...props} />
        )}
      </label>
    );
  };
  function range(f, min, max, def) {
    return (
      <label key={f}>
        <span>
          {labels[f] || f}
          <button
            onClick={(e) => {
              e.preventDefault();
              update(id, { [f]: undefined });
            }}
            title="Reset"
          >
            {v[f] ?? "Auto"} ↶
          </button>
        </span>
        <input
          type="range"
          min={min}
          max={max}
          value={v[f] ?? def}
          onChange={(e) => update(id, { [f]: Number(e.target.value) })}
        />
      </label>
    );
  }
  const toggle = (f, label) => (
    <label className="check">
      <input
        type="checkbox"
        checked={!!v[f]}
        onChange={(e) => update(id, { [f]: e.target.checked })}
      />
      {label}
    </label>
  );
  const uploadField = (f) => (
    <div key={f} className="file">
      <small>{labels[f] || f}</small>
      {v[f] && f !== "video" && (
        <img src={src(f === "pdf" ? v.poster : v[f])} />
      )}
      <label className="secondary">
        <Upload size={14} />
        {v[f] ? "Replace" : "Upload"}{" "}
        {f === "pdf" ? "PDF" : f === "video" ? "video" : "image"}
        <input
          hidden
          type="file"
          disabled={busy}
          accept={
            f === "pdf"
              ? "application/pdf"
              : f === "video"
                ? "video/mp4"
                : "image/webp,image/png,image/jpeg"
          }
          onChange={(e) => {
            const file = e.target.files[0];
            e.target.value = "";
            if (file)
              run(async () => {
                setNotice("Uploading privately…");
                const patch =
                  f === "pdf"
                    ? await resumeUpload(file)
                    : { [f]: await storeFile(file) };
                update(id, patch);
                setNotice("Upload complete · Private draft");
              });
          }}
        />
      </label>
      {r[f] &&
        (r.kind === "spot" ||
          f === "cover" ||
          (f === "video" && r.kind === "design")) && (
          <button onClick={() => update(id, { [f]: undefined })}>Reset</button>
        )}
    </div>
  );
  const choices = [
    ...new Set(
      Object.values(data)
        .flatMap((a) => mediaFields.map((f) => a[f]))
        .filter(Boolean),
    ),
  ];
  const editing = mode === "edit",
    review = mode === "review";
  const columns = parent === "work" ? 2 : 3;
  const inspector = (
    <aside className={"inspector " + (sheet === "inspector" ? "pop" : "")}>
      <div className="bar">
        <small>{r.kind === "spot" ? "Featured placement" : r.kind}</small>
        <Icon label="Close properties" icon={X} onClick={() => setSheet("")} />
      </div>
      <h2>{titleOf(data, id)}</h2>
      {r.kind === "spot" && (
        <>
          <p>
            Changes here apply only to this card. Reset a field to use the
            library value.
          </p>
          <button className="secondary" onClick={() => select(r.project)}>
            Edit shared project ↗
          </button>
        </>
      )}
      {r.kind === "project" && (
        <button className="secondary" onClick={() => feature(id)}>
          {Object.values(data).some((x) => x.project === id)
            ? "Open featured card"
            : "Feature in Selected work"}
        </button>
      )}
      {fieldsFor(id, r)
        .split(" ")
        .filter(Boolean)
        .map((f) => field(f))}
      {r.kind === "project" && (
        <>
          {field("category", [
            "Apps",
            "Community",
            "AI",
            "Tools",
            "Games",
            "Hardware",
          ])}
          {field("type", ["Hardware", "Software"])}
        </>
      )}
      {id === "hero" && toggle("silk", "Interactive silk")}
      {propList(id, r).map(uploadField)}
      {(id === "about" || id === "hero") && (
        <>
          <h3>{id === "hero" ? "Hint position" : "Glass panel"}</h3>
          <p>Drag directly on the canvas.</p>
          {range("x", 0, id === "hero" ? 90 : 49, 0)}
          {range("y", id === "hero" ? 0 : -50, id === "hero" ? 94 : 80, 0)}
          {id === "about" && range("glass", 0, 45, 20)}
        </>
      )}
      {id !== "resume" && (
        <details open={id === "theme"}>
          <summary>Layout & appearance</summary>
          {r.kind === "section" &&
            !["experience", "about", "design"].includes(id) &&
            range("columns", 1, 4, 2)}
          {["spot", "project", "film", "card"].includes(r.kind) &&
            range("span", 1, data[parent]?.columns || columns, 1)}
          {["spot", "project", "design", "film"].includes(r.kind) &&
            range("height", 100, 750, 300)}
          {range("spacing", 0, 140, 20)}
          {range("radius", 0, 70, 18)}
          {field("font", [
            "",
            "Inter",
            "Georgia",
            "Helvetica",
            "Verdana",
            "Courier New",
            "Trebuchet MS",
          ])}
          {range("size", 12, 48, 16)}
          {["color", "background"].map((f) => (
            <label key={f} className="color">
              {f}
              <input
                type="color"
                value={v[f] || data.theme[f]}
                onChange={(e) => update(id, { [f]: e.target.value })}
              />
              {id !== "theme" && (
                <Icon
                  icon={RotateCcw}
                  label="Reset color"
                  onClick={() => update(id, { [f]: undefined })}
                />
              )}
            </label>
          ))}
          {toggle("shadow", "Drop shadow")}
          {field("effect", ["", "rise", "grow", "fade", "still"])}
        </details>
      )}
      {!fixed.includes(id) && (
        <div className="actions">
          <button onClick={() => duplicate(id)}>
            <Copy size={14} />
            Duplicate
          </button>
          <button onClick={() => remove(id)}>
            <Trash2 size={14} />
            {r.kind === "spot" ? "Unfeature" : "Remove"}
          </button>
        </div>
      )}
    </aside>
  );
  const left = (
    <aside className={"left " + (sheet === "layers" ? "pop" : "")}>
      <div className="tabs">
        {Object.entries(navs).map(([name, I]) => (
          <button
            key={name}
            className={tab === name ? "active" : ""}
            onClick={() => go(name)}
          >
            <I size={16} />
            {name}
          </button>
        ))}
        <Icon label="Close sidebar" icon={X} onClick={() => setSheet("")} />
      </div>
      {tab === "Layers" && (
        <>
          <div className="bar">
            <small>Homepage</small>
            <Icon
              icon={Plus}
              label="Add section"
              onClick={() => add("sections")}
            />
          </div>
          {record("hero")}
          {rows(data, "sections").map(([k]) => record(k))}
          {record("contact")}
          <button className="linebtn" onClick={() => add("sections")}>
            <Plus size={15} />
            Add section
          </button>
          <hr />
          {record("theme")}
          {record("resume")}
          <hr />
          <small>Project library</small>
          <input
            type="search"
            placeholder="Find a project"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="linebtn" onClick={() => add("archive")}>
            <Plus size={14} />
            New project
          </button>
          {rows(data, "archive")
            .filter(([k, v]) =>
              v.title.toLowerCase().includes(query.toLowerCase()),
            )
            .map(([k, v]) => (
              <button className="library" key={k} onClick={() => select(k)}>
                {v.art && <img src={src(v.art)} />}
                <span>{v.title}</span>
              </button>
            ))}
        </>
      )}
      {tab === "Media" && (
        <>
          <h2>Media library</h2>
          <p>
            Select a layer to replace its media. Click an image to reuse it on{" "}
            {titleOf(data, id)}.
          </p>
          <div className="media">
            {choices.map((f) => (
              <button
                key={f}
                title={f}
                onClick={() => {
                  let field = propList(id, r).find((k) =>
                    f.endsWith(".mp4")
                      ? k === "video"
                      : !f.endsWith(".pdf") &&
                        ["cover", "art", "portrait"].includes(k),
                  );
                  if (!field)
                    return setNotice(
                      "Select a compatible card or upload a résumé from its properties.",
                    );
                  update(id, { [field]: f });
                  setNotice("Updated " + titleOf(data, id));
                }}
              >
                {/\.(pdf|mp4)$/.test(f) ? (
                  <FileText />
                ) : (
                  <img loading="lazy" src={src(f)} />
                )}
                <span>{f.split("/").at(-1)}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {tab === "Drafts" && (
        <>
          <h2>Private drafts</h2>
          <button className="secondary" onClick={() => draftNew(true)}>
            <Plus size={14} />
            New from live
          </button>
          <button className="linebtn" onClick={() => draftNew(false)}>
            <Copy size={14} />
            Copy current draft
          </button>
          {drafts.map((a) => (
            <button
              className={"item " + (a.id === draft.id ? "active" : "")}
              key={a.id}
              onClick={() =>
                run(async () => {
                  await save(data);
                  await loadDraft(a);
                })
              }
            >
              {a.name}
              <span>{fmt(a.date)}</span>
            </button>
          ))}
        </>
      )}
      {tab === "History" && (
        <>
          <h2>Release history</h2>
          <p>
            Choose a snapshot to restore parts or all of it. Your active draft
            stays saved.
          </p>
          {history.map((h) => (
            <button
              className="item"
              key={h.sha}
              onClick={() =>
                run(async () => {
                  await save(data);
                  compare(await api("revision&ref=" + h.sha));
                })
              }
            >
              {h.message}
              <span>
                {fmt(h.date)} · {h.sha.slice(0, 7)}
              </span>
            </button>
          ))}
          {history.length === page * 30 && (
            <button
              onClick={() =>
                run(async () => {
                  setHistory([
                    ...history,
                    ...(await api("history&page=" + (page + 1))),
                  ]);
                  setPage(page + 1);
                })
              }
            >
              Earlier releases
            </button>
          )}
        </>
      )}
    </aside>
  );
  return (
    <div className={"studio " + mode + (busy ? " busy" : "")}>
      <header>
        <div className="brand">
          <img width="43" src="/mark.svg" />
          Studio
        </div>
        {editing ? (
          <>
            <Icon
              label="Layers"
              icon={PanelLeft}
              onClick={() => setSheet("layers")}
            />
            <button className="draftname" onClick={() => go("Drafts")}>
              {draft.name} ▾
            </button>
            <button className="saved" onClick={() => run(() => save(data))}>
              <Cloud size={14} />
              {status}
            </button>
            <Icon
              label="Undo"
              icon={Undo2}
              disabled={!undo.current.length}
              onClick={() => {
                redo.current.push(data);
                setData(undo.current.pop());
              }}
            />
            <Icon
              label="Redo"
              icon={Redo2}
              disabled={!redo.current.length}
              onClick={() => {
                undo.current.push(data);
                setData(redo.current.pop());
              }}
            />
          </>
        ) : (
          <button
            onClick={() => {
              setRestore(null);
              setMode("edit");
            }}
          >
            <ArrowLeft size={16} />
            Edit
          </button>
        )}
        <div className="grow" />
        {editing && (
          <>
            <Icon
              icon={SlidersHorizontal}
              label="Properties"
              onClick={() => setSheet("inspector")}
            />
            <button
              className="previewbtn"
              onClick={() => {
                setMode("preview");
                setSheet("");
              }}
            >
              <Play size={14} />
              <span>Preview</span>
            </button>
          </>
        )}
        {!review && (
          <button
            className="primary"
            disabled={busy}
            onClick={() => compare(null)}
          >
            Publish {diff.length || ""}
            <ArrowUpRight size={14} />
          </button>
        )}
        <Icon
          label="Sign out"
          icon={LogOut}
          onClick={() =>
            run(async () => {
              await save(data);
              await api("logout", {});
              location.replace("/admin");
            })
          }
        />
      </header>
      {(notice || pending) && (
        <div className="notice">
          <span>
            {notice || "A GitHub revision differs from the live site."}
          </span>
          {pending && (
            <>
              <a
                href="https://vercel.com/dr-rishthefishs-projects/rishab-ohri/deployments"
                target="_blank"
                rel="noreferrer"
              >
                Deployments ↗
              </a>
              <button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await save(data);
                    location.reload();
                  })
                }
              >
                Refresh
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await save(data);
                    await track(
                      await api("retry", { sha: pending.sha }),
                      false,
                    );
                  })
                }
              >
                Retry
              </button>
            </>
          )}
          {!pending && (
            <Icon label="Dismiss" icon={X} onClick={() => setNotice("")} />
          )}
        </div>
      )}
      <div className="body">
        {editing && left}
        <main>
          <div className="viewbar">
            {[Monitor, Tablet, Smartphone].map((I, i) => {
              let name = Object.keys(screens)[i];
              return (
                <Icon
                  key={name}
                  label={name}
                  icon={I}
                  active={name === view}
                  onClick={() => setView(name)}
                />
              );
            })}
            <span>{screens[view]} px</span>
            <small>
              {editing
                ? "Edit"
                : review
                  ? "Release preview"
                  : "Interactive preview"}
            </small>
          </div>
          <Canvas
            data={release}
            view={view}
            edit={editing}
            selected={selected}
            select={select}
            update={update}
            focus={focus}
            reorder={reorder}
          />
          <footer>
            {editing
              ? "Drag layers to reorder · Drag a card’s bottom edge to resize"
              : "Try the site before publishing"}
          </footer>
        </main>
        {editing && inspector}
        {review && (
          <aside className="reviewpanel">
            <h2>{restore ? "Restore version" : "Review changes"}</h2>
            <p>
              {chosen.length} of {diff.length} selected · Unchecked fields keep
              their live values.
            </p>
            <button
              className="secondary"
              onClick={() =>
                setChecked(
                  chosen.length === diff.length ? [] : diff.map((x) => x.id),
                )
              }
            >
              {chosen.length === diff.length ? "Clear selection" : "Select all"}
            </button>
            {!diff.length && <p>This matches the live site.</p>}
            {diff.map((e) => (
              <label key={e.id} className="diff">
                <input
                  type="checkbox"
                  checked={checked.includes(e.id)}
                  onChange={() =>
                    setChecked(
                      checked.includes(e.id)
                        ? checked.filter((x) => x !== e.id)
                        : [...checked, e.id],
                    )
                  }
                />
                <div>
                  {e.title}
                  <small>
                    {e.op} {e.f} ·{" "}
                    {e.k.startsWith("spot") ? "Selected work" : e.k}
                  </small>
                  {e.f && (
                    <p>
                      {String(e.before ?? "Default").slice(0, 100)} →{" "}
                      {String(e.after ?? "Default").slice(0, 100)}
                    </p>
                  )}
                </div>
              </label>
            ))}
            <div className="publishbox">
              {problems.map((e, i) => (
                <p key={i} className="warning">
                  {e}
                </p>
              ))}
              <p>
                Selected files become public on GitHub before Vercel finishes
                deploying.
              </p>
              <button
                className="primary"
                disabled={
                  busy || !!pending || !chosen.length || !!problems.length
                }
                onClick={() => run(publish)}
              >
                <GitBranch size={15} />
                {busy
                  ? "Working…"
                  : restore
                    ? "Restore & publish"
                    : "Publish " +
                      chosen.length +
                      (chosen.length === 1 ? " change" : " changes")}
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
createRoot(document.querySelector("#root")).render(<Studio />);
