type ProgressRingProps = {
  value: number; // 0..1
  label: string;
  sublabel: string;
  size?: number;
};

export function ProgressRing({ value, label, sublabel, size = 120 }: ProgressRingProps) {
  const stroke = size * 0.12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, value));
  const offset = circumference * (1 - clamped);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--card)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
        <text
          x={size / 2}
          y={size / 2}
          textAnchor="middle"
          dominantBaseline="central"
          className="rotate-90 fill-foreground text-lg font-semibold"
          style={{ transform: "rotate(90deg)", transformOrigin: "center" }}
        >
          {Math.round(clamped * 100)}%
        </text>
      </svg>
      <div className="text-center">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-foreground/50">{sublabel}</div>
      </div>
    </div>
  );
}
