const { test, before, after } = require("node:test");
const assert = require("node:assert");
const { createApp, MAX_NOTE_LENGTH } = require("../src/app");
const { createMemoryStore } = require("../src/store");

let server;
let base;

before(async () => {
  server = createApp(createMemoryStore()).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

function post(body) {
  return fetch(`${base}/api/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("health endpoint reports ok", async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: "ok" });
});

test("a new note can be added and listed", async () => {
  const created = await post({ text: "buy milk" });
  assert.strictEqual(created.status, 201);
  const note = await created.json();
  assert.strictEqual(note.text, "buy milk");

  const list = await (await fetch(`${base}/api/notes`)).json();
  assert.ok(list.some((n) => n.id === note.id));
});

test("empty and oversized notes are rejected", async () => {
  assert.strictEqual((await post({ text: "   " })).status, 400);
  assert.strictEqual((await post({})).status, 400);
  assert.strictEqual((await post({ text: "x".repeat(MAX_NOTE_LENGTH + 1) })).status, 400);
});

test("a note can be deleted, and deleting it again returns 404", async () => {
  const note = await (await post({ text: "temporary" })).json();

  const first = await fetch(`${base}/api/notes/${note.id}`, { method: "DELETE" });
  assert.strictEqual(first.status, 204);

  const second = await fetch(`${base}/api/notes/${note.id}`, { method: "DELETE" });
  assert.strictEqual(second.status, 404);
});
