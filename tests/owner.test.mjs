import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/studio.js";

const request = async (op, cookie = "", query = {}, method = "GET") => {
  const res = {
    code: 200,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    writeHead(code, h) {
      this.code = code;
      Object.assign(this.headers, h);
    },
    status(code) {
      this.code = code;
      return this;
    },
    json(body) {
      this.body = body;
    },
    end() {},
  };
  await handler(
    {
      method,
      query: { op, ...query },
      headers: {
        cookie,
        origin: "https://rishabohri.com",
        "content-type": "application/json",
      },
      body: {},
    },
    res,
  );
  return res;
};

test("Only the GitHub owner can establish and retain a Studio session", async (t) => {
  Object.assign(process.env, {
    STUDIO_SESSION: "01".repeat(32),
    STUDIO_CLIENT_ID: "test",
    STUDIO_CLIENT_SECRET: "test",
  });
  let account = { id: 123, login: "Dr-RishTheFish" },
    status = 200;
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url === "https://github.com/login/oauth/access_token")
      return Response.json({ access_token: "mock-test-token" });
    if (url === "https://api.github.com/user")
      return Response.json(account, { status });
    if (url.startsWith("https://rishabohri.com/content.json"))
      return Response.json({});
    throw Error("Unexpected service");
  });
  async function signIn() {
    const page = await request("login");
    const state = new URL(page.headers.Location).searchParams.get("state");
    return request("callback", page.headers["Set-Cookie"].split(";")[0], {
      state,
      code: "test",
    });
  }
  const wrong = await signIn();
  assert.equal(wrong.headers.Location, "/admin?error=owner");
  assert(wrong.headers["Set-Cookie"].every((c) => c.includes("Max-Age=0")));
  account = { id: 97488146, login: "Dr-RishTheFish" };
  const owner = await signIn();
  assert.equal(owner.headers.Location, "/admin");
  const session = owner.headers["Set-Cookie"][1].split(";")[0];
  assert.equal((await request("status", session)).code, 200);
  status = 503;
  assert.equal((await request("status", session)).code, 503);
  status = 401;
  for (const op of [
    "state",
    "history",
    "revision",
    "file",
    "status",
    "pending",
    "draft",
    "upload",
    "publish",
    "retry",
  ]) {
    const result = await request(
      op,
      session,
      {},
      ["draft", "upload", "publish", "retry"].includes(op) ? "POST" : "GET",
    );
    assert.equal(result.code, 401);
    assert.match(result.headers["Set-Cookie"], /Max-Age=0/);
  }
});
