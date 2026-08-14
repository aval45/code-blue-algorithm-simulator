import {
  ArrowDown,
  BrainCircuit,
  Clock3,
  Compass,
  HeartPulse,
  Network,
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
          <div className="live-badge"><span /> Interactive algorithm study</div>
          <p className="hero-kicker">Emergency routing · Three objectives · One city</p>
          <h1>Which algorithm gets the <em>ambulance</em> there first?</h1>
          <p className="hero-intro">
            The route with the fewest roads is not always the fastest. Put BFS, Dijkstra and A* under the same traffic conditions—and watch their decisions unfold.
          </p>
          <div className="hero-actions">
            <a className="button primary large" href="#simulator">Enter dispatch <ArrowDown size={18} /></a>
            <a className="text-link" href="#analysis">Read the analysis</a>
          </div>
        </div>
        <aside className="hero-console" aria-label="Study overview">
          <div className="console-topline"><span>DISPATCH / LIVE</span><span>CSC301-5</span></div>
          <div className="pulse-display">
            <HeartPulse size={44} />
            <div><strong>03</strong><span>algorithms online</span></div>
          </div>
          <div className="console-stat"><span>Graph model</span><strong>Weighted · Directed</strong></div>
          <div className="console-stat"><span>Evidence</span><strong>Trace + metrics</strong></div>
          <div className="console-stat"><span>Scenario data</span><strong>Fictional · Deterministic</strong></div>
        </aside>
        <div className="hero-signature">Designed & engineered by <strong>Avalbir Singh</strong></div>
      </header>

      <section className="simulator-section" id="simulator">
        <div className="section-heading">
          <div>
            <span className="kicker">Algorithm arena</span>
            <h2>One dispatch. Three ways to think.</h2>
          </div>
          <p>
            Every algorithm receives the same immutable road snapshot. Change the traffic, close a road, then run the race again.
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

