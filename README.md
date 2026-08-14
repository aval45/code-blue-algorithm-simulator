# Code Blue

**Code Blue: Which Algorithm Gets the Ambulance There First?** is Avalbir Singh's interactive Design and Analysis of Algorithms study comparing Breadth-First Search, Dijkstra's algorithm and A* on the same fictional weighted city graph.

## What the project demonstrates

- synchronized deterministic execution traces
- editable traffic and road closures across three scenarios
- minimum-hop versus minimum-cost route selection
- live pseudocode, operation counts, frontier size and warmed median runtime
- complexity, correctness, limitations and reference material
- responsive, keyboard-accessible controls and a print-ready LMS report

The default **Downtown Gridlock** experiment is intentionally constructed so BFS uses fewer road segments but incurs a higher weighted travel cost. Dijkstra and A* agree on the optimal weighted cost, while A* uses its admissible heuristic to expand fewer junctions.

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

## Validate

```bash
npm run test:algorithms
npm run build
node --test tests/rendered-html.test.mjs
```

## Deployment

The app is a standard Next.js project configured for Vercel's automatic framework detection. Import the GitHub repository into Vercel with the default Next.js build settings; no environment variables, database or external map API are required.

## LinkedIn handoff

The prepared caption and recommended 20–30 second recording sequence are in `LINKEDIN_POST.md`.

## Disclaimer

All traffic and city data are fictional. Code Blue is an educational algorithm simulator, not an operational emergency-routing system.
