"use client";

import {
  Activity,
  ArrowLeftRight,
  ChevronDown,
  CirclePause,
  Crosshair,
  Gauge,
  MapPin,
  Play,
  Printer,
  RadioTower,
  RotateCcw,
  Share2,
  Siren,
  Timer,
  Trophy,
  Waypoints,
} from "lucide-react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ALGORITHM_COPY, runBenchmarkedSearch } from "../lib/algorithms";
import { getScenario, SCENARIOS } from "../lib/scenarios";
import type {
  Algorithm,
  AlgorithmResult,
  RoadEdge,
  TrafficLevel,
} from "../lib/types";
import { CityCanvas } from "./CityCanvas";

const ALGORITHMS: Algorithm[] = ["bfs", "dijkstra", "astar"];
const TRAFFIC_ORDER: TrafficLevel[] = ["clear", "moderate", "heavy", "closed"];

function formatRuntime(value?: number) {
  if (value === undefined) return "—";
  if (value < 0.01) return "<0.01 ms";
  return `${value.toFixed(2)} ms`;
}

function pathLabel(result?: AlgorithmResult) {
  if (!result) return "Awaiting dispatch";
  return result.found ? `${result.cost.toFixed(0)} min · ${result.hops} roads` : "No route";
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  children: ReactNode;
  className?: string;
  label: string;
};

function SelectField({ children, className, label, ...selectProps }: SelectFieldProps) {
  return (
    <label className={["select-field", className].filter(Boolean).join(" ")}>
      <span className="field-label">{label}</span>
      <span className="select-shell">
        <select {...selectProps}>{children}</select>
        <ChevronDown aria-hidden="true" className="select-chevron" size={17} strokeWidth={1.8} />
      </span>
    </label>
  );
}

function ResultsDashboard({
  results,
  status,
}: {
  results: Partial<Record<Algorithm, AlgorithmResult>>;
  status: "idle" | "running" | "paused" | "complete";
}) {
  const hasResults = ALGORITHMS.every((algorithm) => results[algorithm]);
  const isComplete = status === "complete" && hasResults;
  const maxExpanded = Math.max(1, ...ALGORITHMS.map((algorithm) => results[algorithm]?.expanded ?? 0));
  const maxCost = Math.max(1, ...ALGORITHMS.map((algorithm) => {
    const value = results[algorithm]?.cost;
    return value && Number.isFinite(value) ? value : 0;
  }));
  const foundResults = ALGORITHMS.flatMap((algorithm) => {
    const result = results[algorithm];
    return result?.found ? [{ algorithm, result }] : [];
  });
  const bestCost = foundResults.length > 0
    ? Math.min(...foundResults.map(({ result }) => result.cost))
    : undefined;
  const winners = bestCost === undefined
    ? []
    : foundResults.filter(({ result }) => result.cost === bestCost).map(({ algorithm }) => ALGORITHM_COPY[algorithm].short);

  return (
    <section className={`results-dashboard${isComplete ? " is-complete" : ""}`} aria-labelledby="live-results-title">
      <div className="debrief-banner">
        <div className="debrief-icon"><Trophy size={20} /></div>
        <div>
          <span>{isComplete ? "Dispatch debrief ready" : status === "running" ? "Routes computing" : "Debrief awaiting dispatch"}</span>
          <strong>
            {isComplete
              ? winners.length > 0
                ? `${winners.join(" + ")} secure the lowest weighted cost at ${bestCost} minutes.`
                : "No algorithm found a viable route through the current network."
              : "Run the live comparison to reveal the operational winner."}
          </strong>
        </div>
        <span className="debrief-status">{isComplete ? "VERIFIED" : "STANDBY"}</span>
      </div>
      <div className="section-heading compact">
        <div>
          <span className="kicker">After-action report</span>
          <h3 id="live-results-title">The route is only as good as its objective.</h3>
        </div>
        <p>
          Operations and asymptotic complexity are the primary evidence. Browser timing is shown only as a device-specific median.
        </p>
      </div>

      <div className="chart-grid" aria-hidden={!hasResults}>
        <div className="chart-card">
          <div className="chart-title"><Activity size={16} /> Junctions expanded</div>
          {ALGORITHMS.map((algorithm) => {
            const value = results[algorithm]?.expanded ?? 0;
            return (
              <div className="bar-row" key={algorithm}>
                <span>{ALGORITHM_COPY[algorithm].short}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: hasResults ? `${Math.max(4, (value / maxExpanded) * 100)}%` : "0%",
                      background: ALGORITHM_COPY[algorithm].accent,
                    }}
                  />
                </div>
                <strong>{hasResults ? value : "—"}</strong>
              </div>
            );
          })}
        </div>
        <div className="chart-card">
          <div className="chart-title"><Timer size={16} /> Weighted travel cost</div>
          {ALGORITHMS.map((algorithm) => {
            const raw = results[algorithm]?.cost;
            const value = raw && Number.isFinite(raw) ? raw : 0;
            return (
              <div className="bar-row" key={algorithm}>
                <span>{ALGORITHM_COPY[algorithm].short}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: hasResults ? `${Math.max(4, (value / maxCost) * 100)}%` : "0%",
                      background: ALGORITHM_COPY[algorithm].accent,
                    }}
                  />
                </div>
                <strong>{hasResults ? `${value}m` : "—"}</strong>
              </div>
            );
          })}
        </div>
      </div>

      <div className="comparison-table-shell">
        <p className="table-scroll-hint">
          <ArrowLeftRight aria-hidden="true" size={15} /> Scroll to inspect the full evidence set
        </p>
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Focusable overflow region for keyboard panning. */}
        <div className="table-wrap" role="region" aria-label="Scrollable algorithm performance comparison" tabIndex={0}>
          <table>
            <caption>Algorithm performance comparison for the current scenario</caption>
            <thead>
              <tr>
                <th scope="col">Algorithm</th>
                <th scope="col">Objective</th>
                <th scope="col">Cost</th>
                <th scope="col">Hops</th>
                <th scope="col">Expanded</th>
                <th scope="col">Operations</th>
                <th scope="col">Max frontier</th>
                <th scope="col">Median runtime</th>
              </tr>
            </thead>
            <tbody>
              {ALGORITHMS.map((algorithm) => {
                const result = results[algorithm];
                return (
                  <tr key={algorithm}>
                    <th scope="row">{ALGORITHM_COPY[algorithm].short}</th>
                    <td>{ALGORITHM_COPY[algorithm].objective}</td>
                    <td>{result?.found ? `${result.cost} min` : "—"}</td>
                    <td>{result?.found ? result.hops : "—"}</td>
                    <td>{result?.expanded ?? "—"}</td>
                    <td>{result?.operations ?? "—"}</td>
                    <td>{result?.frontierPeak ?? "—"}</td>
                    <td>{formatRuntime(result?.runtimeMs)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ul className="mobile-results-cards" aria-label="Algorithm performance comparison">
          {ALGORITHMS.map((algorithm) => {
            const copy = ALGORITHM_COPY[algorithm];
            const result = results[algorithm];
            return (
              <li key={algorithm} style={{ "--algorithm-accent": copy.accent } as React.CSSProperties}>
                <div className="mobile-result-heading">
                  <span>{copy.short}</span>
                  <strong>{result?.found ? `${result.cost} min` : "Awaiting result"}</strong>
                </div>
                <p>{copy.objective}</p>
                <dl>
                  <div><dt>Hops</dt><dd>{result?.found ? result.hops : "—"}</dd></div>
                  <div><dt>Expanded</dt><dd>{result?.expanded ?? "—"}</dd></div>
                  <div><dt>Operations</dt><dd>{result?.operations ?? "—"}</dd></div>
                  <div><dt>Frontier</dt><dd>{result?.frontierPeak ?? "—"}</dd></div>
                  <div><dt>Runtime</dt><dd>{formatRuntime(result?.runtimeMs)}</dd></div>
                </dl>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Simulator() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const scenario = useMemo(() => getScenario(scenarioId), [scenarioId]);
  const [edges, setEdges] = useState<RoadEdge[]>(() => scenario.edges.map((edge) => ({ ...edge })));
  const [start, setStart] = useState(scenario.defaultStart);
  const [goal, setGoal] = useState(scenario.defaultGoal);
  const [results, setResults] = useState<Partial<Record<Algorithm, AlgorithmResult>>>({});
  const [status, setStatus] = useState<"idle" | "running" | "paused" | "complete">("idle");
  const [tick, setTick] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [selectedRoad, setSelectedRoad] = useState("");
  const [announcement, setAnnouncement] = useState("Choose a scenario, then dispatch all algorithms.");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const uniqueRoads = useMemo(() => {
    const roads = new Map<string, RoadEdge>();
    for (const edge of edges) if (!roads.has(edge.roadId)) roads.set(edge.roadId, edge);
    return [...roads.values()];
  }, [edges]);

  const maxTraceLength = Math.max(
    1,
    ...ALGORITHMS.map((algorithm) => results[algorithm]?.trace.length ?? 1),
  );

  useEffect(() => {
    if (status !== "running") return;
    timerRef.current = setInterval(() => {
      setTick((current) => {
        if (current >= maxTraceLength - 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setStatus("complete");
          setAnnouncement("Comparison complete. Review the route metrics and analysis below.");
          return current;
        }
        return current + 1;
      });
    }, 150 / speed);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, speed, maxTraceLength]);

  const invalidate = (message: string) => {
    setStatus("idle");
    setTick(0);
    setResults({});
    setAnnouncement(message);
  };

  const changeScenario = (id: string) => {
    const next = getScenario(id);
    setScenarioId(id);
    setEdges(next.edges.map((edge) => ({ ...edge })));
    setStart(next.defaultStart);
    setGoal(next.defaultGoal);
    setSelectedRoad("");
    invalidate(`${next.name} loaded. Routes are ready to calculate.`);
  };

  const updateRoad = (roadId: string, traffic: TrafficLevel) => {
    setEdges((current) =>
      current.map((edge) =>
        edge.roadId === roadId
          ? { ...edge, traffic, blocked: traffic === "closed" }
          : edge,
      ),
    );
    invalidate(`Road updated to ${traffic}. Run the comparison again.`);
  };

  const cycleRoad = (roadId: string) => {
    const current = edges.find((edge) => edge.roadId === roadId)?.traffic ?? "clear";
    const next = TRAFFIC_ORDER[(TRAFFIC_ORDER.indexOf(current) + 1) % TRAFFIC_ORDER.length];
    updateRoad(roadId, next);
  };

  const dispatch = () => {
    const computed = Object.fromEntries(
      ALGORITHMS.map((algorithm) => [
        algorithm,
        runBenchmarkedSearch(algorithm, scenario.nodes, edges, start, goal),
      ]),
    ) as Record<Algorithm, AlgorithmResult>;
    setResults(computed);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const finalTick = Math.max(...ALGORITHMS.map((algorithm) => computed[algorithm].trace.length)) - 1;
      setTick(finalTick);
      setStatus("complete");
      setAnnouncement("All routes calculated. Animation skipped because reduced motion is enabled.");
    } else {
      setTick(0);
      setStatus("running");
      setAnnouncement("Dispatch active. BFS, Dijkstra and A star are searching the same road network.");
    }
  };

  const reset = () => {
    setEdges(scenario.edges.map((edge) => ({ ...edge })));
    setStart(scenario.defaultStart);
    setGoal(scenario.defaultGoal);
    setSelectedRoad("");
    invalidate("Scenario reset to its original traffic conditions.");
  };

  const copyShareText = async () => {
    const text = "BFS found the shortest route. But would the ambulance arrive first? I built Code Blue to compare BFS, Dijkstra and A* under traffic and road closures.";
    try {
      await navigator.clipboard.writeText(text);
      setAnnouncement("LinkedIn caption copied to the clipboard.");
    } catch {
      setAnnouncement("Copy was unavailable. The LinkedIn caption appears in the project handoff.");
    }
  };

  const activeRoad = edges.find((edge) => edge.roadId === selectedRoad);
  const activeRoadNodes = activeRoad
    ? [scenario.nodes.find((node) => node.id === activeRoad.from)?.label, scenario.nodes.find((node) => node.id === activeRoad.to)?.label]
    : [];

  const completedResults = ALGORITHMS.flatMap((algorithm) => {
    const result = results[algorithm];
    return result?.found ? [result] : [];
  });
  const bestWeightedCost = completedResults.length > 0
    ? Math.min(...completedResults.map((result) => result.cost))
    : undefined;

  return (
    <div className="simulator-shell">
      <header className="dispatch-strip">
        <div className="dispatch-status">
          <span className={`status-light ${status}`} />
          <div>
            <span>{scenario.eyebrow}</span>
            <strong>{scenario.dispatch}</strong>
          </div>
        </div>
        <div className="mission-clock" aria-label="System status">
          <span>UNIT 04</span>
          <strong>{status === "running" ? "SEARCH ACTIVE" : status === "paused" ? "SEARCH HELD" : status === "complete" ? "ROUTES LOCKED" : "SYSTEM READY"}</strong>
        </div>
        <div className="legend" aria-label="Traffic legend">
          <span><i className="clear" /> Clear</span>
          <span><i className="moderate" /> Moderate</span>
          <span><i className="heavy" /> Heavy</span>
          <span><i className="closed" /> Closed</span>
        </div>
      </header>

      <div className="control-deck">
        <SelectField
          label="Scenario"
          value={scenarioId}
          onChange={(event) => changeScenario(event.target.value)}
          disabled={status === "running"}
        >
          {SCENARIOS.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
        </SelectField>
        <SelectField
          label="Dispatch from"
          value={start}
          onChange={(event) => { setStart(event.target.value); invalidate("Hospital changed. Run a new comparison."); }}
          disabled={status === "running"}
        >
            {scenario.hospitals.map((place) => <option value={place.nodeId} key={place.nodeId}>{place.name}</option>)}
        </SelectField>
        <SelectField
          label="Emergency at"
          value={goal}
          onChange={(event) => { setGoal(event.target.value); invalidate("Incident changed. Run a new comparison."); }}
          disabled={status === "running"}
        >
            {scenario.incidents.map((place) => <option value={place.nodeId} key={place.nodeId}>{place.name}</option>)}
        </SelectField>
        <SelectField
          className="speed-control"
          label="Playback"
          value={speed}
          onChange={(event) => setSpeed(Number(event.target.value))}
        >
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={2}>2×</option>
            <option value={4}>4×</option>
        </SelectField>
        <div className="primary-controls">
          {status === "running" ? (
            <button className="button secondary" type="button" onClick={() => setStatus("paused")}>
              <CirclePause size={17} /> Pause
            </button>
          ) : status === "paused" ? (
            <button className="button secondary" type="button" onClick={() => setStatus("running")}>
              <Play size={17} /> Resume
            </button>
          ) : (
            <button className="button primary" type="button" onClick={dispatch}>
              <RadioTower size={17} /> Dispatch all
            </button>
          )}
          <button className="icon-button" type="button" onClick={reset} aria-label="Reset scenario" title="Reset scenario">
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      <div className="scenario-note mission-brief">
        <div className="mission-brief-icon"><Siren size={18} /></div>
        <div>
          <span>Mission brief / {scenario.name}</span>
          <p>{scenario.description}</p>
        </div>
        <span className="road-hint"><Crosshair size={14} /> Select a road on the map to cycle traffic</span>
      </div>

      <div className="command-workspace parallel-workspace">
        <header className="parallel-board-header">
          <div>
            <span>Parallel search / synchronized telemetry</span>
            <h3>Three models. One network. No hidden state.</h3>
          </div>
          <div className="parallel-clock" aria-label="Shared algorithm clock">
            <Gauge size={18} />
            <div>
              <span>Shared clock</span>
              <strong>{status === "complete" ? "SEARCH COMPLETE" : status === "running" ? `STEP ${String(tick + 1).padStart(2, "0")}` : status === "paused" ? `HELD AT ${String(tick + 1).padStart(2, "0")}` : "STANDBY"}</strong>
            </div>
          </div>
        </header>

        <div className="parallel-stage-grid" aria-label="All algorithms running in parallel">
          {ALGORITHMS.map((algorithm, index) => {
            const copy = ALGORITHM_COPY[algorithm];
            const result = results[algorithm];
            const traceIndex = result ? Math.min(tick, result.trace.length - 1) : 0;
            const currentStep = result?.trace[traceIndex];
            const completed = Boolean(result && tick >= result.trace.length - 1);
            const isOptimal = status === "complete" && result?.found && result.cost === bestWeightedCost;

            return (
              <article
                className={`algorithm-stage parallel-stage${isOptimal ? " is-optimal" : ""}`}
                id={`algorithm-stage-${algorithm}`}
                aria-labelledby={`algorithm-title-${algorithm}`}
                style={{ "--algorithm-accent": copy.accent } as React.CSSProperties}
                key={algorithm}
              >
                <header className="stage-header">
                  <div>
                    <span className="stage-sequence">LIVE MODEL / 0{index + 1}</span>
                    <h3 id={`algorithm-title-${algorithm}`}>{copy.label}</h3>
                  </div>
                  <div className="stage-objective">
                    <span>{isOptimal ? "Verified weighted winner" : "Optimization target"}</span>
                    <strong>{copy.objective}</strong>
                  </div>
                </header>

                <div className="canvas-frame command-map">
                  <div className="map-corner top-left"><span>LIVE NETWORK</span><strong>{scenario.nodes.length} NODES</strong></div>
                  <CityCanvas
                    nodes={scenario.nodes}
                    edges={edges}
                    start={start}
                    goal={goal}
                    step={currentStep}
                    accent={copy.accent}
                    scenarioId={scenario.id}
                    editable={status !== "running"}
                    onRoadCycle={cycleRoad}
                  />
                  <div className={`map-scan ${status === "running" ? "is-running" : ""}`} aria-hidden="true" />
                  <div className="map-status">
                    <span>{completed ? "Route locked" : status === "running" ? "Searching network" : status === "paused" ? "Search paused" : "Awaiting dispatch"}</span>
                    <strong>{pathLabel(result)}</strong>
                  </div>
                </div>

                <div className="stage-telemetry">
                  <div className="metric-row">
                    <Metric label="Expanded" value={result?.expanded ?? "—"} />
                    <Metric label="Operations" value={result?.operations ?? "—"} />
                    <Metric label="Frontier peak" value={result?.frontierPeak ?? "—"} />
                    <Metric label="Runtime" value={formatRuntime(result?.runtimeMs)} />
                  </div>
                  <div className="trace-caption" aria-live="polite">
                    <span>{currentStep ? `Trace ${traceIndex + 1} / ${result?.trace.length}` : "Live execution trace"}</span>
                    <p>{currentStep?.message ?? "Dispatch the fleet to reveal how this algorithm reasons through the network."}</p>
                  </div>
                </div>

                <div className="code-monitor">
                  <div className="code-monitor-label"><Waypoints size={15} /> Decision logic</div>
                  <ol className="pseudocode" aria-label={`${copy.short} pseudocode`}>
                    {copy.pseudocode.map((line, lineIndex) => (
                      <li className={currentStep?.codeLine === lineIndex + 1 ? "active" : ""} key={line}>
                        <span>{String(lineIndex + 1).padStart(2, "0")}</span><code>{line}</code>
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="road-editor" aria-labelledby="road-editor-title">
        <div>
          <span className="kicker">Accessible network controls</span>
          <h3 id="road-editor-title">Edit a road without using the map</h3>
        </div>
        <SelectField
          label="Road segment"
          value={selectedRoad}
          onChange={(event) => setSelectedRoad(event.target.value)}
          disabled={status === "running"}
        >
            <option value="">Choose a road</option>
            {uniqueRoads.map((road) => {
              const from = scenario.nodes.find((node) => node.id === road.from)?.label;
              const to = scenario.nodes.find((node) => node.id === road.to)?.label;
              return <option value={road.roadId} key={road.roadId}>{from} ↔ {to}</option>;
            })}
        </SelectField>
        <SelectField
          label="Traffic condition"
          value={activeRoad?.traffic ?? "clear"}
          onChange={(event) => selectedRoad && updateRoad(selectedRoad, event.target.value as TrafficLevel)}
          disabled={!selectedRoad || status === "running"}
        >
            {TRAFFIC_ORDER.map((level) => <option value={level} key={level}>{level[0].toUpperCase() + level.slice(1)}</option>)}
        </SelectField>
        <p>{activeRoad ? `${activeRoadNodes[0]} to ${activeRoadNodes[1]}` : "The visual map and this form edit the same graph."}</p>
      </div>

      <div className="utility-row">
        <div className="status-announcement" aria-live="polite"><MapPin size={16} /> {announcement}</div>
        <div>
          <button className="button ghost" type="button" onClick={() => window.print()}><Printer size={16} /> Print analysis</button>
          <button className="button ghost" type="button" onClick={copyShareText}><Share2 size={16} /> Copy post hook</button>
        </div>
      </div>

      <ResultsDashboard results={results} status={status} />
    </div>
  );
}
