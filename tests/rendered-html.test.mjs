import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the finished Code Blue experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /Code Blue — Emergency Routing Algorithm Simulator/i);
  assert.match(html, /Which algorithm gets the/);
  assert.match(html, /Avalbir Singh/);
  assert.match(html, /Breadth-First Search/);
  assert.match(html, /Dijkstra/);
  assert.match(html, /A\* Search/);
  assert.match(html, /Algorithm arena/);
  assert.match(html, /Limitations &amp; Sources/i);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});

