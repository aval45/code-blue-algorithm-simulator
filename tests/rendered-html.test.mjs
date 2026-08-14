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
    assert.match(html, /The fastest route/);
    assert.match(html, /Avalbir Singh/);
    assert.match(html, /Breadth-First Search/);
    assert.match(html, /Dijkstra/);
    assert.match(html, /A\* Search/);
    assert.match(html, /Live operations/);
    assert.match(html, /Parallel search/);
    assert.match(html, /Three models\. One network\. No hidden state\./);
    assert.equal((html.match(/class="algorithm-stage parallel-stage/g) ?? []).length, 3);
    assert.equal((html.match(/class="city-canvas/g) ?? []).length, 3);
    assert.doesNotMatch(html, /role="tablist"|Choose active algorithm/);
    assert.match(html, /After-action report/);
    assert.match(html, /class="select-shell"/);
    assert.equal((html.match(/<select\b/g) ?? []).length, 6);
    assert.match(html, /Scrollable algorithm performance comparison/);
    assert.match(html, /class="mobile-results-cards"/);
    assert.match(html, /Limitations &amp; Sources/i);
    assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
  } finally {
    server.kill();
  }
});
