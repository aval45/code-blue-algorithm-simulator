import {
  ArrowDown,
  BrainCircuit,
  Clock3,
  Compass,
  Crosshair,
  HeartPulse,
  Network,
  RadioTower,
  Route,
  ShieldCheck,
} from "lucide-react";
import { Simulator } from "./components/Simulator";
import { ALGORITHM_COPY } from "./lib/algorithms";

const algorithmOrder = ["bfs", "dijkstra", "astar"] as const;

export default function Home() {
  return (
    <main>
      <nav className="site-nav" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="Code Blue home">
          <span className="brand-mark"><HeartPulse size={18} /></span>
          <span>CODE BLUE</span>
        </a>
        <div className="nav-links">
          <a href="#simulator">Simulator</a>
          <a href="#analysis">Analysis</a>
          <a href="#method">Method</a>
        </div>
        <span className="author-chip">Avalbir Singh · CSC301-5</span>
      </nav>

      <header className="hero" id="top">
        <div className="hero-grid" />
        <div className="hero-copy">
          <div className="live-badge"><span /> Priority one / Simulation ready</div>
          <p className="hero-kicker">Emergency routing intelligence · Case 08:42</p>
          <h1>The fastest route <em>isn’t always</em> the shortest.</h1>
          <p className="hero-intro">
            Three algorithms enter the same city under the same traffic. Watch BFS, Dijkstra and A* make different decisions when every second matters.
          </p>
          <div className="hero-actions">
            <a className="button primary large" href="#simulator"><RadioTower size={18} /> Launch live dispatch</a>
            <a className="text-link" href="#analysis">Open mission briefing <ArrowDown size={16} /></a>
          </div>
          <div className="hero-metrics" aria-label="Simulator capabilities">
            <div><strong>03</strong><span>search models</span></div>
            <div><strong>25×</strong><span>benchmark median</span></div>
            <div><strong>01</strong><span>shared network</span></div>
          </div>
        </div>
        <aside className="hero-console" aria-label="Study overview">
          <div className="console-topline"><span>LIVE CITY FEED / DOWNTOWN</span><span>08:42:16</span></div>
          <div className="hero-map" aria-hidden="true">
            <span className="map-zone">SECTOR 04 / CENTRAL</span>
            <i className="hero-road road-one" /><i className="hero-road road-two" />
            <i className="hero-road road-three" /><i className="hero-road road-four" />
            <i className="hero-road road-five" /><i className="hero-road road-six" />
            <b className="hero-node hospital-node">H</b>
            <b className="hero-node incident-node">!</b>
            <span className="route-signal" />
            <span className="radar-ring ring-one" /><span className="radar-ring ring-two" />
          </div>
          <div className="console-incident">
            <Crosshair size={19} />
            <div><span>Active incident</span><strong>Central Station · Cardiac emergency</strong></div>
            <span className="incident-code">P1</span>
          </div>
          <div className="console-stat-row">
            <div><span>Algorithms</span><strong>03 online</strong></div>
            <div><span>Graph</span><strong>Weighted</strong></div>
            <div><span>Evidence</span><strong>Live trace</strong></div>
          </div>
        </aside>
        <div className="hero-signature">Designed & engineered by <strong>Avalbir Singh</strong></div>
      </header>

      <section className="simulator-section" id="simulator">
        <div className="section-heading">
          <div>
            <span className="kicker">Live operations / 00</span>
            <h2>Take command of the network.</h2>
          </div>
          <p>
            Set the mission conditions, alter the road network and watch three search strategies reason against the same clock.
          </p>
        </div>
        <Simulator />
      </section>

      <section className="content-section problem-section" id="analysis">
        <div className="section-number">01 / THE PROBLEM</div>
        <div className="content-grid">
          <div>
            <span className="kicker">Computational model</span>
            <h2>A city becomes a weighted graph.</h2>
          </div>
          <div className="prose-large">
            <p>
              Intersections are vertices <strong>V</strong>. Roads are directed edges <strong>E</strong>. Each usable road has a non-negative travel cost determined by its base length and current traffic multiplier.
            </p>
            <p>
              The task is to connect a hospital to an incident. BFS minimizes the number of edges; Dijkstra and A* minimize total weighted travel cost. That difference in objective is the central experiment.
            </p>
          </div>
        </div>
        <div className="model-cards">
          <article><Network size={22} /><span>Input</span><h3>G = (V, E)</h3><p>A directed graph with clear, moderate, heavy or closed roads.</p></article>
          <article><Compass size={22} /><span>Goal</span><h3>Hospital → Incident</h3><p>Reach the target according to the algorithm’s optimization objective.</p></article>
          <article><Clock3 size={22} /><span>Cost</span><h3>Length × traffic</h3><p>All weights remain non-negative so the weighted algorithms stay valid.</p></article>
        </div>
      </section>

      <section className="content-section method-section" id="method">
        <div className="section-number">02 / THE METHODS</div>
        <div className="section-heading">
          <div>
            <span className="kicker">Algorithm selection</span>
            <h2>Same graph. Different intelligence.</h2>
          </div>
          <p>Each method is correct for the problem it is designed to solve. The comparison exposes when those problems differ.</p>
        </div>
        <div className="method-grid">
          {algorithmOrder.map((algorithm, index) => {
            const copy = ALGORITHM_COPY[algorithm];
            return (
              <article className="method-card" style={{ "--algorithm-accent": copy.accent } as React.CSSProperties} key={algorithm}>
                <div className="method-card-top"><span>0{index + 1}</span><BrainCircuit size={22} /></div>
                <h3>{copy.label}</h3>
                <p className="method-objective">Optimizes: {copy.objective}</p>
                <p>{algorithm === "bfs" ? "Explores the road network in layers. Fast and exact when every road has equal cost." : algorithm === "dijkstra" ? "Expands the cheapest known junction first, guaranteeing the optimal route for non-negative weights." : "Adds an admissible straight-line estimate, focusing exploration toward the incident without losing optimality."}</p>
                <div className="complexity-pair"><span>Time <strong>{copy.time}</strong></span><span>Auxiliary space <strong>{copy.space}</strong></span></div>
              </article>
            );
          })}
        </div>
        <p className="footnote">* A* bound shown for this finite graph implementation with a consistent heuristic and indexed binary heap. Heuristic quality determines how much of the graph it actually explores.</p>
      </section>

      <section className="content-section findings-section">
        <div className="section-number">03 / INTERPRETATION</div>
        <div className="findings-grid">
          <div className="finding-lead">
            <span className="kicker">Default experiment</span>
            <h2>“Shortest” depends on what you measure.</h2>
            <p>Downtown Gridlock deliberately separates hop count from travel time. The direct avenue uses fewer roads, yet congestion makes its total cost worse.</p>
          </div>
          <div className="finding-list">
            <article><span>01</span><div><h3>BFS is not wrong</h3><p>It returns a minimum-hop route. Weighted traffic simply is not part of its objective.</p></div></article>
            <article><span>02</span><div><h3>Dijkstra establishes the baseline</h3><p>It guarantees the minimum weighted cost by expanding outward in order of known distance.</p></div></article>
            <article><span>03</span><div><h3>A* spends information</h3><p>Its admissible geometric heuristic guides the search and should reach the same optimal cost after expanding fewer junctions.</p></div></article>
          </div>
        </div>
      </section>

      <section className="content-section rigor-section">
        <div className="section-number">04 / RIGOR</div>
        <div className="rigor-grid">
          <article>
            <ShieldCheck size={24} />
            <h3>Correctness guardrails</h3>
            <ul>
              <li>Every algorithm reads the same graph snapshot.</li>
              <li>Closed roads are removed before search.</li>
              <li>All remaining edge weights are non-negative.</li>
              <li>A* uses a lower-bound straight-line heuristic.</li>
            </ul>
          </article>
          <article>
            <Route size={24} />
            <h3>Performance interpretation</h3>
            <ul>
              <li>Operations and expanded nodes are deterministic.</li>
              <li>Runtime is the median of 25 warmed runs.</li>
              <li>Maximum frontier size is a memory proxy, not heap bytes.</li>
              <li>Animation time is excluded from computation time.</li>
            </ul>
          </article>
        </div>
      </section>

      <section className="content-section limitations-section">
        <div className="section-number">05 / LIMITATIONS & SOURCES</div>
        <div className="content-grid">
          <div>
            <span className="kicker">Read responsibly</span>
            <h2>A model, not a medical system.</h2>
          </div>
          <div className="prose-large">
            <p>
              Code Blue uses fictional, static traffic to explain algorithmic trade-offs. Operational emergency routing also depends on live positioning, turn restrictions, vehicle availability, prediction, safety policy and dispatch coordination.
            </p>
            <div className="sources">
              <h3>References</h3>
              <ol>
                <li><a href="https://networkx.org/documentation/stable/reference/algorithms/shortest_paths/index.html" target="_blank" rel="noreferrer">NetworkX — Shortest Paths reference</a></li>
                <li><a href="https://networkx.org/documentation/stable/reference/algorithms/shortest_paths/dijkstra.html" target="_blank" rel="noreferrer">NetworkX — Dijkstra’s Algorithm</a></li>
                <li><a href="https://developers.google.com/maps/documentation/route-optimization/overview" target="_blank" rel="noreferrer">Google Maps Platform — Route Optimization overview</a></li>
                <li>Hart, Nilsson & Raphael (1968), “A Formal Basis for the Heuristic Determination of Minimum Cost Paths.”</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="brand"><span className="brand-mark"><HeartPulse size={18} /></span><span>CODE BLUE</span></div>
        <p>Algorithmic Exploration & Computational Interpretation</p>
        <p><strong>Avalbir Singh</strong> · Design and Analysis of Algorithms · CSC301-5</p>
      </footer>
    </main>
  );
}
