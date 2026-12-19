import { issues, mediaFields } from "./model.js";
export const uploadPath = /^uploads\/[a-f0-9-]{36}\.(webp|jpg|png|pdf|mp4)$/;
const key = /^[a-zA-Z][a-zA-Z0-9_-]{0,70}$/;
const safeName = /^(films\/)?[\w-]+\.(svg|jpg|webp|pdf|png|mp4)$/;
const kinds =
  "section theme hero contact resume project spot film job fact design card".split(
    " ",
  );
export function validate(data, release = true) {
  if (!data || typeof data !== "object" || JSON.stringify(data).length > 420000)
    throw Error("Portfolio data is missing or exceeds 420 KB.");
  for (const [id, r] of Object.entries(data)) {
    if (!key.test(id) || id in Object.prototype || !kinds.includes(r?.kind))
      throw Error("Invalid card ID or type");
    for (const [f, v] of Object.entries(r)) {
      if (
        !key.test(f) ||
        f in Object.prototype ||
        !["string", "number", "boolean"].includes(typeof v) ||
        String(v).length > 16000
      )
        throw Error("Invalid property " + f);
      if (
        mediaFields.includes(f) &&
        v &&
        !safeName.test(v) &&
        !uploadPath.test(v)
      )
        throw Error("Choose a library file for " + f);
      if (
        [
          "repo",
          "mac",
          "diagram",
          "visual",
          "parent",
          "project",
          "effect",
        ].includes(f) &&
        v &&
        !/^[\w.-]+$/.test(v)
      )
        throw Error("Check " + f + " on " + id);
    }
  }
  if (release) {
    let errs = issues(data);
    if (errs.length) throw Error(errs[0]);
  }
  return data;
}
