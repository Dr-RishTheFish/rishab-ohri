import {
  randomBytes,
  createCipheriv,
  createDecipheriv,
  createHash,
} from "node:crypto";
import { get, put, list } from "@vercel/blob";
import { handleUpload } from "@vercel/blob/client";
import { Readable } from "node:stream";
import { validate, uploadPath } from "../studio/validate.js";
import { apply, changes, assetsOf, same } from "../studio/model.js";

const home = "https://rishabohri.com",
  repo = "https://api.github.com/repos/Dr-RishTheFish/rishab-ohri",
  owner = 97488146;
const callback = home + "/api/studio?op=callback";
const env = process.env;
function fail(message, status = 400) {
  throw Object.assign(new Error(message), { public: true, status });
}
function seal(data) {
  const iv = randomBytes(12),
    cipher = createCipheriv(
      "aes-256-gcm",
      Buffer.from(env.STUDIO_SESSION, "hex"),
      iv,
    );
  const buf = Buffer.concat([
    cipher.update(JSON.stringify(data)),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), buf]).toString("base64url");
}
function open(cookie) {
  try {
    const a = Buffer.from(cookie, "base64url"),
      dec = createDecipheriv(
        "aes-256-gcm",
        Buffer.from(env.STUDIO_SESSION, "hex"),
        a.subarray(0, 12),
      );
    dec.setAuthTag(a.subarray(12, 28));
    let data = JSON.parse(
      Buffer.concat([dec.update(a.subarray(28)), dec.final()]),
    );
    if (data.exp > Date.now()) return data;
  } catch {}
  return {};
}
const cookie = (name, v, t) =>
  "__Host-ro" +
  name +
  "=" +
  v +
  "; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=" +
  t;
const headers = (token) => ({
  Authorization: "Bearer " + token,
  Accept: "application/vnd.github+json",
  "User-Agent": "RO-Studio",
});
// Check the live identity, not the login hint or the display name.
// A revoked GitHub session must not continue to authorize private storage.
async function currentOwner(token) {
  const response = await fetch("https://api.github.com/user", {
    headers: headers(token),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 401) return false;
  if (!response.ok)
    fail("GitHub could not verify access. Try again shortly.", 503);
  return (await response.json()).id === owner;
}
// Compression adds a weak prefix on some GETs. The Blob write API
// expects the original quoted tag returned by PUT.
const writeTag = (value) => value?.replace(/^W\//, "");
const priv = { access: "private", useCache: false };
const idCheck = (id) => {
  if (!/^[a-f0-9-]{36}$/.test(id)) fail("Invalid draft");
};
async function readBlob(path) {
  const file = await get(path, priv);
  if (!file || file.statusCode !== 200)
    fail("Private file unavailable. Save it again.", 404);
  return file;
}
const signature = (d) =>
  createHash("sha256").update(JSON.stringify(d)).digest("hex");
async function live() {
  const r = await fetch(home + "/content.json?v=" + Date.now(), {
    cache: "no-store",
  });
  if (!r.ok) fail("The production site did not return a release.", 503);
  return await r.json();
}
const types = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  mp4: "video/mp4",
  pdf: "application/pdf",
};
const mime = (s) => types[s.split(".").at(-1)];
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  const redirect = (dest) => {
    res.writeHead(302, { Location: dest });
    res.end();
  };
  try {
    const { op, code, state, path, ref, page } = req.query;
    if (
      !env.STUDIO_SESSION ||
      !env.STUDIO_CLIENT_ID ||
      !env.STUDIO_CLIENT_SECRET
    )
      fail("Studio sign-in is configured on the production domain only.", 503);
    if (!["GET", "POST"].includes(req.method)) fail("Invalid method", 405);
    const post = req.method === "POST";
    if (
      post &&
      (req.headers.origin !== home ||
        !req.headers["content-type"]?.startsWith("application/json"))
    )
      fail("Invalid origin", 403);
    const cookies = Object.fromEntries(
      (req.headers.cookie || "").split("; ").map((c) => c.split("=")),
    );
    if (op === "login" && !post) {
      const nonce = randomBytes(24).toString("hex");
      res.setHeader(
        "Set-Cookie",
        cookie("State", seal({ nonce, exp: Date.now() + 600000 }), 600),
      );
      return redirect(
        "https://github.com/login/oauth/authorize?" +
          new URLSearchParams({
            client_id: env.STUDIO_CLIENT_ID,
            redirect_uri: callback,
            state: nonce,
            login: "Dr-RishTheFish",
          }),
      );
    }
    if (op === "callback" && !post) {
      if (!state || !code || open(cookies["__Host-roState"]).nonce !== state)
        return redirect("/admin?error=state");
      const r = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new URLSearchParams({
          client_id: env.STUDIO_CLIENT_ID,
          client_secret: env.STUDIO_CLIENT_SECRET,
          code,
          redirect_uri: callback,
        }),
      });
      const token = (await r.json()).access_token;
      if (!token) return redirect("/admin?error=login");
      if (!(await currentOwner(token))) {
        res.setHeader("Set-Cookie", [
          cookie("State", "", 0),
          cookie("Session", "", 0),
        ]);
        return redirect("/admin?error=owner");
      }
      res.setHeader("Set-Cookie", [
        cookie("State", "", 0),
        cookie(
          "Session",
          seal({ token, id: owner, exp: Date.now() + 6 * 3600000 }),
          21600,
        ),
      ]);
      return redirect("/admin");
    }
    const { token, id } = open(cookies["__Host-roSession"]);
    if (id !== owner || !token) fail("Sign in with the owner account.", 401);
    const body = post ? req.body : {};
    const send = (data) => res.status(200).json(data);
    if (op === "logout" && post) {
      res.setHeader("Set-Cookie", cookie("Session", "", 0));
      return send({ ok: true });
    }
    if (!(await currentOwner(token))) {
      res.setHeader("Set-Cookie", cookie("Session", "", 0));
      fail("Sign in with the owner account.", 401);
    }
    async function git(url, data, method = "POST") {
      const response = await fetch(repo + url, {
        method: data ? method : "GET",
        headers: { ...headers(token), "Content-Type": "application/json" },
        body: data ? JSON.stringify(data) : undefined,
      });
      if (response.status === 401) fail("Sign in again to continue.", 401);
      if (!response.ok)
        fail(
          "GitHub returned " +
            response.status +
            ". Check the repository connection and refresh before retrying.",
          409,
        );
      return response.json();
    }
    async function readRevision(sha) {
      if (!/^[0-9a-f]{40}$/.test(sha)) fail("Invalid release");
      const file = await git("/contents/content.json?ref=" + sha);
      return JSON.parse(Buffer.from(file.content, "base64"));
    }
    if (op === "state") {
      const [d, files] = await Promise.all([
        live(),
        list({ prefix: "drafts/", limit: 1000 }),
      ]);
      return send({
        live: d,
        drafts: files.blobs.map((f) => ({
          id: f.pathname.split("/")[1].split(".")[0],
          date: f.uploadedAt,
          name: Buffer.from(f.pathname.split("/")[2], "base64url").toString(),
        })),
      });
    }
    if (op === "draft") {
      const key = post ? body.id : req.query.id;
      idCheck(key);
      const name = post ? body.name : req.query.name;
      if (!/^[\p{L}\p{N} _.-]{1,60}$/u.test(name))
        fail(
          "Use letters, spaces, numbers, periods or dashes for draft names.",
        );
      const loc =
        "drafts/" + key + "/" + Buffer.from(name).toString("base64url");
      if (!post) {
        const file = await readBlob(loc);
        return send({
          ...(await new Response(file.stream).json()),
          etag: writeTag(file.blob.etag),
        });
      }
      validate(body.data, false);
      validate(body.base, false);
      const file = await put(
        loc,
        JSON.stringify({ data: body.data, base: body.base }),
        {
          access: "private",
          addRandomSuffix: false,
          contentType: "application/json",
          ...(body.etag
            ? { ifMatch: writeTag(body.etag) }
            : { allowOverwrite: false }),
        },
      );
      return send({ etag: file.etag });
    }
    if (op === "upload" && post) {
      if (body.type !== "blob.generate-client-token") fail("Invalid upload");
      return send(
        await handleUpload({
          request: req,
          body,
          onBeforeGenerateToken: async (pathname) => {
            if (!uploadPath.test(pathname)) fail("Invalid asset name");
            return {
              allowedContentTypes: [mime(pathname)],
              maximumSizeInBytes: 35 * 1024 * 1024,
              addRandomSuffix: false,
              allowOverwrite: false,
              validUntil: Date.now() + 600000,
            };
          },
        }),
      );
    }
    if (op === "file" && !post) {
      if (!uploadPath.test(path)) fail("Invalid file");
      const file = await get(path, priv);
      if (!file) return redirect("/assets/" + path);
      res.setHeader("Content-Type", mime(path));
      res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
      return Readable.fromWeb(file.stream).pipe(res);
    }
    if (op === "history")
      return send(
        (
          await git(
            "/commits?path=content.json&per_page=30&page=" +
              Math.max(1, parseInt(page) || 1),
          )
        ).map((c) => ({
          sha: c.sha,
          date: c.commit.author.date,
          message: c.commit.message.split("\n")[0],
        })),
      );
    if (op === "revision") return send(await readRevision(ref));
    if (op === "status") return send({ digest: signature(await live()) });
    if ((op === "publish" || op === "retry") && post) {
      const head = await git("/commits/main");
      const [current, remote] = await Promise.all([
        live(),
        readRevision(head.sha),
      ]);
      if (op === "retry") {
        if (head.sha !== body.sha || same(remote, current))
          fail("This deployment changed. Refresh the dashboard first.", 409);
      } else {
        if (!same(current, remote))
          fail(
            "A GitHub release is waiting for deployment. Check release status before publishing.",
            409,
          );
        if (!same(current, body.base))
          fail(
            "The live site changed. Refresh and review the draft again.",
            409,
          );
      }
      const tree = [];
      let next = remote;
      if (op === "publish") {
        validate(body.data, false);
        const selected = changes(current, body.data).filter((e) =>
          body.selection.includes(e.id),
        );
        if (!selected.length) fail("Choose at least one change.");
        next = validate(apply(current, body.data, selected));
        if (
          selected.some(
            (e) =>
              e.op === "Add" &&
              (next[e.k]?.hidden || next[next[e.k]?.parent]?.hidden),
          )
        )
          fail("Do not publish hidden drafts.");
        const existing = await git(
          "/git/trees/" + head.commit.tree.sha + "?recursive=1",
        );
        const files = new Set(existing.tree.map((f) => f.path));
        for (const file of assetsOf(next)) {
          const name = "assets/" + file;
          if (files.has(name)) continue;
          const item = await readBlob(file);
          const buffer = Buffer.from(
            await new Response(item.stream).arrayBuffer(),
          );
          if (buffer.length > 35 * 1024 * 1024) fail("Asset too large");
          const blob = await git("/git/blobs", {
            content: buffer.toString("base64"),
            encoding: "base64",
          });
          tree.push({
            path: name,
            mode: "100644",
            type: "blob",
            sha: blob.sha,
          });
        }
        tree.push({
          path: "content.json",
          mode: "100644",
          type: "blob",
          content: JSON.stringify(next, null, 2) + "\n",
        });
      }
      const treeId = tree.length
        ? (await git("/git/trees", { base_tree: head.commit.tree.sha, tree }))
            .sha
        : head.commit.tree.sha;
      const commit = await git("/git/commits", {
        tree: treeId,
        parents: [head.sha],
        message:
          op === "retry"
            ? "Retry Studio deployment"
            : "Studio · " + body.selection.length + " portfolio changes",
      });
      await git(
        "/git/refs/heads/main",
        { sha: commit.sha, force: false },
        "PATCH",
      );
      return send({ sha: commit.sha, digest: signature(next) });
    }
    if (op === "pending") {
      const h = await git("/commits/main"),
        d = await readRevision(h.sha);
      return send({
        sha: h.sha,
        digest: signature(d),
        pending: !same(d, await live()),
      });
    }
    fail("Unknown operation", 404);
  } catch (e) {
    if (
      e.name?.includes("Precondition") ||
      e.message?.includes("ETag mismatch") ||
      e.message?.includes("already exists")
    )
      return res.status(409).json({
        error: "A newer save exists. Create a copy to keep both versions.",
      });
    if (!e.public)
      console.error("Studio request failed:", e.name, req.query.op);
    return res.status(e.public ? e.status : 500).json({
      error: e.public
        ? e.message
        : "Could not complete this action. Your edits are still here. Check the connection and retry.",
    });
  }
}
