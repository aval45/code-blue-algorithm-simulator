import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-body", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-display", subsets: ["latin"] });
const jetBrainsMono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const metadataBase = new URL(productionHost ? `https://${productionHost}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase,
  title: "Code Blue — Emergency Routing Algorithm Simulator",
  description:
    "Race BFS, Dijkstra and A* through traffic and road closures in Avalbir Singh's interactive algorithm study.",
  applicationName: "Code Blue",
  authors: [{ name: "Avalbir Singh" }],
  keywords: ["BFS", "Dijkstra", "A star", "algorithm visualizer", "graph algorithms", "pathfinding"],
  openGraph: {
    title: "CODE BLUE — Which algorithm gets the ambulance there first?",
    description: "An interactive BFS vs Dijkstra vs A* emergency-routing experiment.",
    type: "website",
    images: [{ url: "/og.png", width: 1536, height: 1024, alt: "Code Blue emergency routing algorithm simulator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CODE BLUE — BFS vs Dijkstra vs A*",
    description: "Which algorithm gets the ambulance there first?",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
