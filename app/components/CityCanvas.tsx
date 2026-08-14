"use client";

import { useEffect, useRef } from "react";
import type { CityNode, RoadEdge, SearchStep } from "../lib/types";

interface CityCanvasProps {
  nodes: CityNode[];
  edges: RoadEdge[];
  start: string;
  goal: string;
  step?: SearchStep;
  accent: string;
  scenarioId: string;
  editable: boolean;
  onRoadCycle: (roadId: string) => void;
}

const trafficColors = {
  clear: "#34765d",
  moderate: "#d69a32",
  heavy: "#d65454",
  closed: "#6f3440",
};

interface Segment {
  roadId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function distanceToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) {
  const lengthSquared = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (lengthSquared === 0) return Math.hypot(px - x1, py - y1);
  const projection = Math.max(
    0,
    Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / lengthSquared),
  );
  return Math.hypot(
    px - (x1 + projection * (x2 - x1)),
    py - (y1 + projection * (y2 - y1)),
  );
}

export function CityCanvas({
  nodes,
  edges,
  start,
  goal,
  step,
  accent,
  scenarioId,
  editable,
  onRoadCycle,
}: CityCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const segmentsRef = useRef<Segment[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const container = canvas.parentElement;
    if (!container) return;

    const draw = () => {
      const bounds = container.getBoundingClientRect();
      const width = Math.max(280, bounds.width);
      const height = Math.max(220, width * 0.62);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.height = `${height}px`;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);

      const horizontalPad = width < 420 ? 25 : 34;
      const verticalPad = 30;
      const point = (node: CityNode) => ({
        x: horizontalPad + (node.x / 5) * (width - horizontalPad * 2),
        y: verticalPad + (node.y / 4) * (height - verticalPad * 2),
      });
      const byId = new Map(nodes.map((node) => [node.id, node]));

      context.fillStyle = "#09121c";
      context.fillRect(0, 0, width, height);

      const blockWidth = (width - horizontalPad * 2) / 5;
      const blockHeight = (height - verticalPad * 2) / 4;
      for (let y = 0; y < 4; y += 1) {
        for (let x = 0; x < 5; x += 1) {
          const inset = 9;
          context.fillStyle = (x + y) % 3 === 0 ? "#111f2d" : "#0f1a26";
          context.strokeStyle = "rgba(145, 179, 201, 0.08)";
          context.lineWidth = 1;
          context.beginPath();
          context.roundRect(
            horizontalPad + x * blockWidth + inset,
            verticalPad + y * blockHeight + inset,
            blockWidth - inset * 2,
            blockHeight - inset * 2,
            4,
          );
          context.fill();
          context.stroke();
        }
      }

      if (scenarioId === "bridge") {
        const riverX = horizontalPad + 2.5 * blockWidth;
        const gradient = context.createLinearGradient(riverX - 18, 0, riverX + 18, 0);
        gradient.addColorStop(0, "rgba(31, 96, 130, 0.08)");
        gradient.addColorStop(0.5, "rgba(40, 145, 187, 0.3)");
        gradient.addColorStop(1, "rgba(31, 96, 130, 0.08)");
        context.fillStyle = gradient;
        context.fillRect(riverX - 20, 0, 40, height);
      }

      const uniqueRoads = new Map<string, RoadEdge>();
      for (const edge of edges) {
        if (!uniqueRoads.has(edge.roadId)) uniqueRoads.set(edge.roadId, edge);
      }
      const segments: Segment[] = [];

      for (const edge of uniqueRoads.values()) {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) continue;
        const a = point(from);
        const b = point(to);
        segments.push({ roadId: edge.roadId, x1: a.x, y1: a.y, x2: b.x, y2: b.y });

        context.lineCap = "round";
        context.setLineDash([]);
        context.strokeStyle = "#1e3040";
        context.lineWidth = 9;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();

        context.strokeStyle = trafficColors[edge.traffic];
        context.lineWidth = edge.traffic === "closed" ? 3 : 2;
        context.setLineDash(edge.traffic === "closed" ? [6, 7] : []);
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();

        if (edge.traffic === "closed") {
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          context.setLineDash([]);
          context.strokeStyle = "#f06972";
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(mx - 4, my - 4);
          context.lineTo(mx + 4, my + 4);
          context.moveTo(mx + 4, my - 4);
          context.lineTo(mx - 4, my + 4);
          context.stroke();
        }
      }
      segmentsRef.current = segments;

      const finalPath = step?.path ?? [];
      if (finalPath.length > 1) {
        context.strokeStyle = accent;
        context.shadowColor = accent;
        context.shadowBlur = 12;
        context.lineWidth = 5;
        context.setLineDash([]);
        context.beginPath();
        finalPath.forEach((id, index) => {
          const node = byId.get(id);
          if (!node) return;
          const p = point(node);
          if (index === 0) context.moveTo(p.x, p.y);
          else context.lineTo(p.x, p.y);
        });
        context.stroke();
        context.shadowBlur = 0;
      }

      const visited = new Set(step?.visited ?? []);
      const frontier = new Set(step?.frontier ?? []);
      for (const node of nodes) {
        const p = point(node);
        context.setLineDash([]);
        context.shadowBlur = 0;
        context.fillStyle = visited.has(node.id) ? `${accent}66` : "#26394a";
        context.strokeStyle = frontier.has(node.id) ? accent : "#6f8495";
        context.lineWidth = frontier.has(node.id) ? 2.5 : 1;
        context.beginPath();
        context.arc(p.x, p.y, frontier.has(node.id) ? 5.5 : 3.5, 0, Math.PI * 2);
        context.fill();
        context.stroke();
      }

      if (step?.current) {
        const current = byId.get(step.current);
        if (current) {
          const p = point(current);
          context.strokeStyle = "#ffffff";
          context.lineWidth = 2;
          context.beginPath();
          context.arc(p.x, p.y, 9, 0, Math.PI * 2);
          context.stroke();
        }
      }

      const drawMarker = (id: string, label: string, color: string, square = false) => {
        const node = byId.get(id);
        if (!node) return;
        const p = point(node);
        context.shadowColor = color;
        context.shadowBlur = 14;
        context.fillStyle = color;
        context.strokeStyle = "#06101a";
        context.lineWidth = 3;
        context.beginPath();
        if (square) context.roundRect(p.x - 9, p.y - 9, 18, 18, 4);
        else context.arc(p.x, p.y, 10, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        context.shadowBlur = 0;
        context.fillStyle = "#06101a";
        context.font = "700 10px ui-monospace, monospace";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(label, p.x, p.y + 0.5);
      };
      drawMarker(start, "H", "#f1f5f5");
      drawMarker(goal, "!", "#ef626c", true);
    };

    let animationFrame = 0;
    const scheduleDraw = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(draw);
    };
    draw();
    const observer = new ResizeObserver(scheduleDraw);
    observer.observe(container);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
    };
  }, [nodes, edges, start, goal, step, accent, scenarioId]);

  const handlePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!editable) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let closest: { id: string; distance: number } | undefined;
    for (const segment of segmentsRef.current) {
      const distance = distanceToSegment(
        x,
        y,
        segment.x1,
        segment.y1,
        segment.x2,
        segment.y2,
      );
      if (!closest || distance < closest.distance) closest = { id: segment.roadId, distance };
    }
    if (closest && closest.distance <= 13) onRoadCycle(closest.id);
  };

  return (
    <canvas
      ref={canvasRef}
      className={`city-canvas${editable ? " is-editable" : ""}`}
      role="img"
      aria-label="Fictional city road network. Hospital is marked H, incident is marked with an exclamation point. Use the road editor below for keyboard-accessible traffic changes."
      onPointerUp={handlePointer}
    />
  );
}
