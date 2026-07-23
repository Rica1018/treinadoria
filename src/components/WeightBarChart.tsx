"use client";

import { useState } from "react";

type Point = { date: string; peso: number };

export function WeightBarChart({ data }: { data: Point[] }) {
  const [hovered, setHovered] = useState<number | null>(null);

  if (data.length === 0) {
    return <p className="text-sm text-foreground/60">Sem registros de peso ainda.</p>;
  }

  const width = 560;
  const height = 180;
  const paddingTop = 16;
  const paddingBottom = 24;
  const plotHeight = height - paddingTop - paddingBottom;

  const values = data.map((d) => d.peso);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const domainMin = min - Math.max(0.5, (max - min) * 0.2);
  const domainMax = max + Math.max(0.5, (max - min) * 0.2);
  const domainSpan = domainMax - domainMin || 1;

  const barGap = 4;
  const barWidth = Math.max(6, width / data.length - barGap);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-xs text-foreground/40">
        <span>{domainMax.toFixed(1)} kg</span>
        <span>{domainMin.toFixed(1)} kg</span>
      </div>
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        <line
          x1={0}
          y1={height - paddingBottom}
          x2={width}
          y2={height - paddingBottom}
          stroke="var(--card)"
          strokeWidth={1}
        />
        {data.map((d, i) => {
          const frac = (d.peso - domainMin) / domainSpan;
          const barHeight = Math.max(4, frac * plotHeight);
          const x = i * (barWidth + barGap);
          const y = height - paddingBottom - barHeight;

          return (
            <g
              key={d.date}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
            >
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={4}
                fill={hovered === i ? "var(--accent)" : "color-mix(in oklab, var(--accent) 80%, transparent)"}
              />
              <rect x={x} y={paddingTop} width={barWidth} height={plotHeight} fill="transparent" />
            </g>
          );
        })}
      </svg>
      <div className="flex justify-between text-xs text-foreground/40">
        <span>{data[0].date.slice(5)}</span>
        <span>{data[data.length - 1].date.slice(5)}</span>
      </div>
      {hovered !== null && (
        <div className="text-center text-sm">
          <span className="text-foreground/60">{data[hovered].date}</span>{" "}
          <span className="font-medium text-accent">{data[hovered].peso} kg</span>
        </div>
      )}
    </div>
  );
}
