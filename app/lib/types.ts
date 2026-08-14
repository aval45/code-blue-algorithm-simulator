export type Algorithm = "bfs" | "dijkstra" | "astar";

export type TrafficLevel = "clear" | "moderate" | "heavy" | "closed";

export interface CityNode {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface RoadEdge {
  id: string;
  roadId: string;
  from: string;
  to: string;
  baseCost: number;
  traffic: TrafficLevel;
  blocked: boolean;
}

export interface NamedLocation {
  nodeId: string;
  name: string;
}

export interface GraphScenario {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  dispatch: string;
  nodes: CityNode[];
  edges: RoadEdge[];
  hospitals: NamedLocation[];
  incidents: NamedLocation[];
  defaultStart: string;
  defaultGoal: string;
}

export interface SearchStep {
  type: "frontier" | "visit" | "relax" | "done";
  current?: string;
  edgeId?: string;
  visited: string[];
  frontier: string[];
  path?: string[];
  codeLine: number;
  message: string;
}

export interface AlgorithmResult {
  algorithm: Algorithm;
  path: string[];
  cost: number;
  hops: number;
  expanded: number;
  operations: number;
  frontierPeak: number;
  runtimeMs: number;
  found: boolean;
  trace: SearchStep[];
}

export const TRAFFIC_MULTIPLIER: Record<TrafficLevel, number> = {
  clear: 1,
  moderate: 2,
  heavy: 5,
  closed: Number.POSITIVE_INFINITY,
};

