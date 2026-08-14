import type {
  CityNode,
  GraphScenario,
  RoadEdge,
  TrafficLevel,
} from "./types";

const COLS = 6;
const ROWS = 5;

const nodeId = (x: number, y: number) => `n${x}-${y}`;

const nodes: CityNode[] = Array.from({ length: COLS * ROWS }, (_, index) => {
  const x = index % COLS;
  const y = Math.floor(index / COLS);
  return {
    id: nodeId(x, y),
    x,
    y,
    label: `Junction ${String.fromCharCode(65 + x)}${y + 1}`,
  };
});

const hospitals = [
  { nodeId: nodeId(0, 0), name: "St. Anne's Hospital" },
  { nodeId: nodeId(0, 2), name: "Mercy General" },
  { nodeId: nodeId(0, 4), name: "Riverside Medical" },
];

const incidents = [
  { nodeId: nodeId(5, 0), name: "North Stadium" },
  { nodeId: nodeId(5, 2), name: "Central Station" },
  { nodeId: nodeId(5, 4), name: "Old Town Market" },
];

type TrafficResolver = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) => TrafficLevel;

function createEdges(resolveTraffic: TrafficResolver): RoadEdge[] {
  const edges: RoadEdge[] = [];

  const addRoad = (x1: number, y1: number, x2: number, y2: number) => {
    const from = nodeId(x1, y1);
    const to = nodeId(x2, y2);
    const roadId = [from, to].sort().join("--");
    const traffic = resolveTraffic(x1, y1, x2, y2);
    const blocked = traffic === "closed";

    edges.push(
      {
        id: `${roadId}:${from}>${to}`,
        roadId,
        from,
        to,
        baseCost: 1,
        traffic,
        blocked,
      },
      {
        id: `${roadId}:${to}>${from}`,
        roadId,
        from: to,
        to: from,
        baseCost: 1,
        traffic,
        blocked,
      },
    );
  };

  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (x < COLS - 1) addRoad(x, y, x + 1, y);
      if (y < ROWS - 1) addRoad(x, y, x, y + 1);
    }
  }

  return edges;
}

const downtownEdges = createEdges((_x1, y1, x2, y2) => {
  if (y1 === 2 && y2 === 2) return "heavy";
  if (x2 >= 2 && x2 <= 4 && (y1 === 1 || y2 === 3)) return "moderate";
  return "clear";
});

const bridgeEdges = createEdges((x1, y1, x2, y2) => {
  const crossesRiver = Math.min(x1, x2) === 2 && Math.max(x1, x2) === 3;
  if (crossesRiver && y1 === 3 && y2 === 3) return "clear";
  if (crossesRiver) return "closed";
  if (y1 === 2 || y2 === 2) return "moderate";
  return "clear";
});

const stadiumEdges = createEdges((x1, y1, x2, y2) => {
  if (Math.max(x1, x2) >= 3 && Math.max(y1, y2) <= 2) return "heavy";
  if (Math.max(x1, x2) >= 2 && Math.max(y1, y2) <= 3) return "moderate";
  return "clear";
});

export const SCENARIOS: GraphScenario[] = [
  {
    id: "downtown",
    name: "Downtown Gridlock",
    eyebrow: "08:42 · Priority one",
    description:
      "The direct avenue has the fewest turns, but rush-hour congestion makes it dangerously slow.",
    dispatch:
      "Cardiac emergency at Central Station. Find the fastest route from Mercy General.",
    nodes,
    edges: downtownEdges,
    hospitals,
    incidents,
    defaultStart: nodeId(0, 2),
    defaultGoal: nodeId(5, 2),
  },
  {
    id: "bridge",
    name: "Bridge Closure",
    eyebrow: "17:16 · Reroute active",
    description:
      "A river divides the city. Every crossing is closed except the southern service bridge.",
    dispatch:
      "Major collision near North Stadium. Reach the east bank through the remaining bridge.",
    nodes,
    edges: bridgeEdges,
    hospitals,
    incidents,
    defaultStart: nodeId(0, 0),
    defaultGoal: nodeId(5, 0),
  },
  {
    id: "stadium",
    name: "Stadium Surge",
    eyebrow: "21:03 · Crowd release",
    description:
      "Thousands leave the stadium at once, turning the north-east district into a moving bottleneck.",
    dispatch:
      "Trauma call at North Stadium. Compare a direct approach with the clear southern ring road.",
    nodes,
    edges: stadiumEdges,
    hospitals,
    incidents,
    defaultStart: nodeId(0, 4),
    defaultGoal: nodeId(5, 0),
  },
];

export function getScenario(id: string): GraphScenario {
  return SCENARIOS.find((scenario) => scenario.id === id) ?? SCENARIOS[0];
}

