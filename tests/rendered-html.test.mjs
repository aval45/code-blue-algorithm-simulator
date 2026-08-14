import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const port = 3187;

async function waitForPage() {
  let lastError;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      if (response.ok) return response;
      lastError = new Error(`Unexpected status ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw lastError ?? new Error("Next.js server did not become ready");
}

test("production server renders the finished Code Blue experience", async () => {
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(port)],
    { cwd: projectRoot, env: { ...process.env, NODE_ENV: "production" }, stdio: "ignore" },
  );

  try {
    const response = await waitForPage();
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
  } finally {
    server.kill();
  }
});

