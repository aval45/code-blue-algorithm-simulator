import {
  TRAFFIC_MULTIPLIER,
  type Algorithm,
  type AlgorithmResult,
  type CityNode,
  type RoadEdge,
  type SearchStep,
} from "./types";

interface HeapEntry {
  key: string;
  priority: number;
}

class IndexedMinHeap {
  private items: HeapEntry[] = [];
  private positions = new Map<string, number>();

  get size() {
    return this.items.length;
  }

  keys() {
    return this.items.map((item) => item.key);
  }

  pushOrDecrease(key: string, priority: number) {
    const existing = this.positions.get(key);
    if (existing === undefined) {
      this.items.push({ key, priority });
      this.positions.set(key, this.items.length - 1);
      this.bubbleUp(this.items.length - 1);
      return;
    }
    if (priority >= this.items[existing].priority) return;
    this.items[existing].priority = priority;
    this.bubbleUp(existing);
  }

  pop(): HeapEntry | undefined {
    if (this.items.length === 0) return undefined;
    const minimum = this.items[0];
    const last = this.items.pop()!;
    this.positions.delete(minimum.key);
    if (this.items.length > 0) {
      this.items[0] = last;
      this.positions.set(last.key, 0);
      this.sinkDown(0);
    }
    return minimum;
  }

  private swap(a: number, b: number) {
    [this.items[a], this.items[b]] = [this.items[b], this.items[a]];
    this.positions.set(this.items[a].key, a);
    this.positions.set(this.items[b].key, b);
  }

  private bubbleUp(start: number) {
    let index = start;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.items[parent].priority <= this.items[index].priority) break;
      this.swap(parent, index);
      index = parent;
    }
  }

  private sinkDown(start: number) {
    let index = start;
    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;
      let smallest = index;
      if (
        left < this.items.length &&
        this.items[left].priority < this.items[smallest].priority
      ) {
        smallest = left;
      }
      if (
        right < this.items.length &&
        this.items[right].priority < this.items[smallest].priority
      ) {
        smallest = right;
      }
      if (smallest === index) break;
      this.swap(index, smallest);
      index = smallest;
    }
  }
}

function edgeCost(edge: RoadEdge) {
  return edge.baseCost * TRAFFIC_MULTIPLIER[edge.traffic];
}

function adjacency(edges: RoadEdge[]) {
  const graph = new Map<string, RoadEdge[]>();
  for (const edge of edges) {
    if (edge.blocked || edge.traffic === "closed") continue;
    const list = graph.get(edge.from) ?? [];
    list.push(edge);
    graph.set(edge.from, list);
  }
  for (const list of graph.values()) list.sort((a, b) => a.to.localeCompare(b.to));
  return graph;
}

function reconstruct(previous: Map<string, string>, start: string, goal: string) {
  if (start === goal) return [start];
  if (!previous.has(goal)) return [];
  const path = [goal];
  let cursor = goal;
  while (cursor !== start) {
    cursor = previous.get(cursor)!;
    path.push(cursor);
  }
  return path.reverse();
}

function pathCost(path: string[], edges: RoadEdge[]) {
  let total = 0;
  for (let index = 0; index < path.length - 1; index += 1) {
    const edge = edges.find(
      (candidate) =>
        candidate.from === path[index] && candidate.to === path[index + 1],
    );
    if (!edge) return Number.POSITIVE_INFINITY;
    total += edgeCost(edge);
  }
  return total;
}

function snapshot(
  type: SearchStep["type"],
  visited: Set<string>,
  frontier: string[],
  codeLine: number,
  message: string,
  current?: string,
  edgeId?: string,
  path?: string[],
): SearchStep {
  return {
    type,
    visited: [...visited],
    frontier: [...frontier],
    codeLine,
    message,
    current,
    edgeId,
    path,
  };
}

function runBfs(
  nodes: CityNode[],
  edges: RoadEdge[],
  start: string,
  goal: string,
  collectTrace: boolean,
): AlgorithmResult {
  const graph = adjacency(edges);
  const queue = [start];
  const discovered = new Set([start]);
  const expandedSet = new Set<string>();
  const previous = new Map<string, string>();
  const trace: SearchStep[] = [];
  let operations = 1;
  let frontierPeak = 1;

  if (collectTrace) {
    trace.push(snapshot("frontier", expandedSet, queue, 1, "Start enters the FIFO queue.", start));
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    operations += 1;
    expandedSet.add(current);
    if (collectTrace) {
      trace.push(snapshot("visit", expandedSet, queue, 2, "Expand the oldest queued junction.", current));
    }
    if (current === goal) break;

    for (const edge of graph.get(current) ?? []) {
      operations += 1;
      if (discovered.has(edge.to)) continue;
      discovered.add(edge.to);
      previous.set(edge.to, current);
      queue.push(edge.to);
      frontierPeak = Math.max(frontierPeak, queue.length);
      if (collectTrace) {
        trace.push(
          snapshot(
            "frontier",
            expandedSet,
            queue,
            4,
            "Unseen neighbor joins the queue.",
            edge.to,
            edge.id,
          ),
        );
      }
    }
  }

  const path = reconstruct(previous, start, goal);
  const found = path.length > 0;
  if (collectTrace) {
    trace.push(
      snapshot(
        "done",
        expandedSet,
        [],
        6,
        found ? "Minimum-hop route reconstructed." : "No reachable route exists.",
        goal,
        undefined,
        path,
      ),
    );
  }

  return {
    algorithm: "bfs",
    path,
    cost: found ? pathCost(path, edges) : Number.POSITIVE_INFINITY,
    hops: found ? path.length - 1 : 0,
    expanded: expandedSet.size,
    operations,
    frontierPeak,
    runtimeMs: 0,
    found,
    trace,
  };
}

function minCostPerUnit(nodes: CityNode[], edges: RoadEdge[]) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  let minimum = Number.POSITIVE_INFINITY;
  for (const edge of edges) {
    if (edge.blocked || edge.traffic === "closed") continue;
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (!from || !to) continue;
    const distance = Math.hypot(from.x - to.x, from.y - to.y);
    if (distance > 0) minimum = Math.min(minimum, edgeCost(edge) / distance);
  }
  return Number.isFinite(minimum) ? minimum : 0;
}

function runWeighted(
  algorithm: "dijkstra" | "astar",
  nodes: CityNode[],
  edges: RoadEdge[],
  start: string,
  goal: string,
  collectTrace: boolean,
): AlgorithmResult {
  const graph = adjacency(edges);
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const goalNode = byId.get(goal)!;
  const heuristicScale = minCostPerUnit(nodes, edges);
  const heuristic = (id: string) => {
    if (algorithm === "dijkstra") return 0;
    const node = byId.get(id)!;
    return Math.hypot(node.x - goalNode.x, node.y - goalNode.y) * heuristicScale;
  };

  const distances = new Map<string, number>([[start, 0]]);
  const previous = new Map<string, string>();
  const closed = new Set<string>();
  const heap = new IndexedMinHeap();
  const trace: SearchStep[] = [];
  heap.pushOrDecrease(start, heuristic(start));
  let operations = 1;
  let frontierPeak = 1;

  if (collectTrace) {
    trace.push(
      snapshot(
        "frontier",
        closed,
        heap.keys(),
        1,
        algorithm === "astar"
          ? "Start enters the priority queue with g + h."
          : "Start enters the priority queue with distance zero.",
        start,
      ),
    );
  }

  while (heap.size > 0) {
    const entry = heap.pop()!;
    operations += 1;
    if (closed.has(entry.key)) continue;
    closed.add(entry.key);
    if (collectTrace) {
      trace.push(
        snapshot(
          "visit",
          closed,
          heap.keys(),
          2,
          algorithm === "astar"
            ? "Expand the junction with the lowest estimated total cost."
            : "Expand the junction with the lowest known travel cost.",
          entry.key,
        ),
      );
    }
    if (entry.key === goal) break;

    for (const edge of graph.get(entry.key) ?? []) {
      operations += 1;
      if (closed.has(edge.to)) continue;
      const candidate = (distances.get(entry.key) ?? Number.POSITIVE_INFINITY) + edgeCost(edge);
      if (candidate >= (distances.get(edge.to) ?? Number.POSITIVE_INFINITY)) continue;
      distances.set(edge.to, candidate);
      previous.set(edge.to, entry.key);
      heap.pushOrDecrease(edge.to, candidate + heuristic(edge.to));
      operations += 1;
      frontierPeak = Math.max(frontierPeak, heap.size);
      if (collectTrace) {
        trace.push(
          snapshot(
            "relax",
            closed,
            heap.keys(),
            4,
            algorithm === "astar"
              ? "A better route updates g; h guides the queue."
              : "A cheaper route updates the tentative distance.",
            edge.to,
            edge.id,
          ),
        );
      }
    }
  }

  const path = reconstruct(previous, start, goal);
  const found = path.length > 0;
  if (collectTrace) {
    trace.push(
      snapshot(
        "done",
        closed,
        [],
        6,
        found ? "Optimal weighted route reconstructed." : "No reachable route exists.",
        goal,
        undefined,
        path,
      ),
    );
  }

  return {
    algorithm,
    path,
    cost: found ? distances.get(goal) ?? pathCost(path, edges) : Number.POSITIVE_INFINITY,
    hops: found ? path.length - 1 : 0,
    expanded: closed.size,
    operations,
    frontierPeak,
    runtimeMs: 0,
    found,
    trace,
  };
}

export function runSearch(
  algorithm: Algorithm,
  nodes: CityNode[],
  edges: RoadEdge[],
  start: string,
  goal: string,
  collectTrace = true,
) {
  return algorithm === "bfs"
    ? runBfs(nodes, edges, start, goal, collectTrace)
    : runWeighted(algorithm, nodes, edges, start, goal, collectTrace);
}

export function runBenchmarkedSearch(
  algorithm: Algorithm,
  nodes: CityNode[],
  edges: RoadEdge[],
  start: string,
  goal: string,
) {
  const result = runSearch(algorithm, nodes, edges, start, goal, true);
  for (let warmup = 0; warmup < 5; warmup += 1) {
    runSearch(algorithm, nodes, edges, start, goal, false);
  }
  const samples: number[] = [];
  for (let sample = 0; sample < 25; sample += 1) {
    const before = performance.now();
    runSearch(algorithm, nodes, edges, start, goal, false);
    samples.push(performance.now() - before);
  }
  samples.sort((a, b) => a - b);
  result.runtimeMs = samples[Math.floor(samples.length / 2)];
  return result;
}

export const ALGORITHM_COPY: Record<
  Algorithm,
  {
    label: string;
    short: string;
    accent: string;
    objective: string;
    time: string;
    space: string;
    pseudocode: string[];
  }
> = {
  bfs: {
    label: "Breadth-First Search",
    short: "BFS",
    accent: "#f5b942",
    objective: "Fewest road segments",
    time: "O(V + E)",
    space: "O(V)",
    pseudocode: [
      "enqueue(start)",
      "while queue is not empty",
      "  u = dequeue()",
      "  for each unseen neighbor v",
      "    mark v; parent[v] = u; enqueue(v)",
      "reconstruct path",
    ],
  },
  dijkstra: {
    label: "Dijkstra's Algorithm",
    short: "Dijkstra",
    accent: "#5aa7ff",
    objective: "Lowest travel cost",
    time: "O((V + E) log V)",
    space: "O(V)",
    pseudocode: [
      "dist[start] = 0; push(start)",
      "while priority queue is not empty",
      "  u = extract minimum distance",
      "  for each road (u, v)",
      "    relax dist[v]; update queue",
      "reconstruct path",
    ],
  },
  astar: {
    label: "A* Search",
    short: "A*",
    accent: "#45dfb1",
    objective: "Lowest cost, goal-directed",
    time: "O((V + E) log V)*",
    space: "O(V)",
    pseudocode: [
      "g[start] = 0; push(start, h(start))",
      "while priority queue is not empty",
      "  u = extract minimum g + h",
      "  for each road (u, v)",
      "    relax g[v]; push(g[v] + h(v))",
      "reconstruct path",
    ],
  },
};

