import assert from "node:assert/strict";
import test from "node:test";
import { runSearch } from "../app/lib/algorithms";
import { SCENARIOS } from "../app/lib/scenarios";
import type { CityNode, RoadEdge } from "../app/lib/types";

const downtown = SCENARIOS[0];

test("default scenario separates hop count from weighted cost", () => {
  const bfs = runSearch("bfs", downtown.nodes, downtown.edges, downtown.defaultStart, downtown.defaultGoal);
  const dijkstra = runSearch("dijkstra", downtown.nodes, downtown.edges, downtown.defaultStart, downtown.defaultGoal);
  const astar = runSearch("astar", downtown.nodes, downtown.edges, downtown.defaultStart, downtown.defaultGoal);

  assert.ok(bfs.found && dijkstra.found && astar.found);
  assert.ok(bfs.hops < dijkstra.hops, "BFS should use fewer road segments");
  assert.ok(bfs.cost > dijkstra.cost, "BFS route should cost more under traffic");
  assert.equal(astar.cost, dijkstra.cost, "A* and Dijkstra must agree on optimal cost");
  assert.ok(astar.expanded <= dijkstra.expanded, "A* should not expand more nodes in the default study");
});

test("all algorithms handle start equal to goal", () => {
  for (const algorithm of ["bfs", "dijkstra", "astar"] as const) {
    const result = runSearch(algorithm, downtown.nodes, downtown.edges, downtown.defaultStart, downtown.defaultStart);
    assert.deepEqual(result.path, [downtown.defaultStart]);
    assert.equal(result.cost, 0);
    assert.equal(result.hops, 0);
  }
});

test("all algorithms report a disconnected target", () => {
  const nodes: CityNode[] = [
    { id: "a", x: 0, y: 0, label: "A" },
    { id: "b", x: 1, y: 0, label: "B" },
  ];
  const edges: RoadEdge[] = [];
  for (const algorithm of ["bfs", "dijkstra", "astar"] as const) {
    const result = runSearch(algorithm, nodes, edges, "a", "b");
    assert.equal(result.found, false);
    assert.deepEqual(result.path, []);
  }
});

test("closed roads are excluded and duplicate optimal costs remain deterministic", () => {
  const nodes: CityNode[] = [
    { id: "a", x: 0, y: 0, label: "A" },
    { id: "b", x: 1, y: -1, label: "B" },
    { id: "c", x: 1, y: 1, label: "C" },
    { id: "d", x: 2, y: 0, label: "D" },
  ];
  const edge = (from: string, to: string, roadId: string, blocked = false): RoadEdge => ({
    id: `${from}>${to}`,
    roadId,
    from,
    to,
    baseCost: 1,
    traffic: blocked ? "closed" : "clear",
    blocked,
  });
  const edges = [
    edge("a", "b", "ab"), edge("b", "d", "bd"),
    edge("a", "c", "ac"), edge("c", "d", "cd"),
    edge("a", "d", "ad", true),
  ];
  const dijkstra = runSearch("dijkstra", nodes, edges, "a", "d");
  const astar = runSearch("astar", nodes, edges, "a", "d");
  assert.equal(dijkstra.cost, 2);
  assert.equal(astar.cost, 2);
  assert.notDeepEqual(dijkstra.path, ["a", "d"]);
});

