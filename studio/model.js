export const copy = (v) => structuredClone(v);
export const fixed = [
  "hero",
  "theme",
  "work",
  "archive",
  "experience",
  "design",
  "films",
  "about",
  "contact",
  "resume",
];
export const rows = (d, parent) =>
  Object.entries(d)
    .filter(([, v]) =>
      parent === "sections" ? v.kind === "section" : v.parent === parent,
    )
    .sort(([a, x], [b, y]) => x.order - y.order || a.localeCompare(b));
export const effective = (d, k) => ({ ...d[d[k]?.project], ...d[k] });
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function changes(old, next) {
  let list = [];
  for (let k of new Set([...Object.keys(old), ...Object.keys(next)])) {
    let a = old[k],
      b = next[k],
      title = effective(b ? next : old, k).title || k;
    const add = (f, op) =>
      list.push({
        id: k + "/" + f,
        k,
        f,
        title,
        op,
        before: f ? a?.[f] : a,
        after: f ? b?.[f] : b,
      });
    if (!a || !b) {
      add("", a ? "Remove" : "Add");
      continue;
    }
    for (let f of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (same(a[f], b[f])) continue;
      // A résumé and the generated preview always travel together.
      if (k === "resume" && f === "poster") continue;
      add(
        f,
        f === "order"
          ? "Move"
          : f === "hidden"
            ? b[f]
              ? "Hide"
              : "Show"
            : "Edit",
      );
    }
  }
  return list;
}
export function apply(base, source, items) {
  let d = copy(base);
  for (let { k, f } of items) {
    if (!f) {
      if (source[k]) d[k] = copy(source[k]);
      else delete d[k];
      continue;
    }
    if (!d[k]) throw Error("Restore the missing card before editing it.");
    if (source[k][f] === undefined) delete d[k][f];
    else d[k][f] = source[k][f];
    if (k === "resume" && f === "pdf") d[k].poster = source[k].poster;
  }
  return d;
}
export function rebase(base, draft, live) {
  let edits = changes(base, draft),
    conflicts = [];
  for (let e of edits) {
    const v = e.f ? live[e.k]?.[e.f] : live[e.k];
    if ((!same(e.before, v) && !same(e.after, v)) || (e.f && !live[e.k]))
      conflicts.push(e);
  }
  return {
    conflicts,
    merged: apply(
      live,
      draft,
      edits.filter((e) => !conflicts.includes(e)),
    ),
  };
}
export const mediaFields = [
  "art",
  "cover",
  "extra",
  "portrait",
  "poster",
  "video",
  "pdf",
];
export const assetsOf = (d) => [
  ...new Set(
    Object.values(d)
      .flatMap((v) => mediaFields.map((f) => v[f]))
      .filter((v) => v?.startsWith("uploads/")),
  ),
];
export function issues(d) {
  let errors = [];
  for (const k of fixed) if (!d[k]) errors.push("Missing " + k);
  for (let [k, v] of Object.entries(d)) {
    const p = effective(d, k),
      label = p.title || k;
    if (!p.title?.trim()) errors.push(k + " needs a title");
    if (v.kind === "spot" && d[v.project]?.kind !== "project")
      errors.push(
        "Include the shared project for " +
          label +
          " or leave its placement out.",
      );
    if (
      v.parent &&
      ![
        "labs",
        "work",
        "archive",
        "experience",
        "about",
        "films",
        "design",
      ].includes(v.parent) &&
      !d[v.parent]
    )
      errors.push("Include the section for " + label);
    if (["film", "design", "project"].includes(v.kind) && !p.art && !p.lab)
      errors.push(label + " needs an image");
    if (v.kind === "film" && !p.video) errors.push(label + " needs a video");
    if (
      ["demo", "url", "github", "linkedin"].some(
        (f) => v[f] && !/^https:\/\/[^\s"<>]+$/.test(v[f]),
      )
    )
      errors.push(label + " needs an HTTPS link");
    if (v.repo && !/^[\w.-]+$/.test(v.repo))
      errors.push("Use a GitHub repository name for " + label);
    if (v.kind === "resume" && (!v.pdf || !v.poster))
      errors.push("Choose a résumé and generate its preview");
  }
  return errors;
}
