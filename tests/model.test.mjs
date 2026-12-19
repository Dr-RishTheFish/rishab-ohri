import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validate } from "../studio/validate.js";
import {
  copy,
  changes,
  apply,
  rows,
  rebase,
  issues,
  effective,
  assetsOf,
} from "../studio/model.js";
const live = JSON.parse(readFileSync("content.json"));
test("all existing projects retain categories on reorder", () => {
  validate(live);
  const d = copy(live);
  d.spot2.order = -4;
  assert.equal(effective(d, rows(d, "work")[0][0]).category, "Hardware");
  assert.equal(rows(d, "archive").length, 22);
});
test("release omits private text and media and keeps inherited values", () => {
  const d = copy(live);
  d.spot2.order = -1;
  d.project17.intro = "Unfinished";
  d.project17.art = "uploads/private.png";
  const next = apply(
    live,
    d,
    changes(live, d).filter((c) => c.f === "order"),
  );
  assert.equal(effective(next, "spot2").intro, live.project17.intro);
  assert.deepEqual(assetsOf(next), []);
  assert.equal(next.spot2.order, -1);
});
test("restore one banner and preserve draft and current resume", () => {
  const d = copy(live);
  d.hero.hint = "Old";
  d.resume.pdf = "old.pdf";
  d.resume.poster = "old.png";
  let next = apply(
    live,
    d,
    changes(live, d).filter((c) => c.k === "hero"),
  );
  assert.deepEqual(next.resume, live.resume);
  assert.equal(next.hero.hint, "Old");
  assert.equal(live.hero.hint, "tear me!");
  assert.deepEqual(apply(live, d, changes(live, d)).resume, d.resume);
});
test("new references require their project", () => {
  const d = copy(live);
  delete d.project17;
  assert(issues(d).some((x) => x.includes("shared project")));
});
test("independent edits merge, overlapping changes are reported", () => {
  let d = copy(live),
    newer = copy(live);
  d.contact.title = "Draft";
  newer.hero.hint = "Live";
  assert.equal(rebase(live, d, newer).merged.contact.title, "Draft");
  newer.contact.title = "Live";
  assert.equal(rebase(live, d, newer).conflicts.length, 1);
});
test("reject dangerous URLs, file traversal and malformed metadata", () => {
  for (const fields of [
    { demo: "javascript:alert(1)" },
    { art: "../test.png" },
    { visual: 'bad" class="' },
  ]) {
    const d = copy(live);
    Object.assign(d.project0, fields);
    assert.throws(() => validate(d));
  }
});
test("unauthenticated requests cannot read or publish and external origins cannot write", async () => {
  const { default: handler } = await import("../api/studio.js");
  Object.assign(process.env, {
    STUDIO_SESSION: "0".repeat(64),
    STUDIO_CLIENT_ID: "test",
    STUDIO_CLIENT_SECRET: "test",
  });
  for (let op of [
    "state",
    "file",
    "history",
    "draft",
    "upload",
    "publish",
    "retry",
  ]) {
    let res = {
      setHeader() {},
      status(code) {
        this.code = code;
        return this;
      },
      json() {},
    };
    await handler({ method: "GET", headers: {}, query: { op } }, res);
    assert.equal(res.code, 401);
    await handler(
      {
        method: "POST",
        headers: {
          origin: "https://example.com",
          "content-type": "application/json",
        },
        query: { op },
      },
      res,
    );
    assert.equal(res.code, 403);
  }
});
