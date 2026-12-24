interface ScoreGaugeProps {
  score: number;
  label: string;
}

export function ScoreGauge({ score, label }: ScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const size = 184;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const palette =
    clamped >= 75
      ? { stroke: '#059669', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200' }
      : clamped >= 55
        ? { stroke: '#2563eb', badge: 'bg-blue-50 text-blue-700 ring-blue-200' }
        : clamped >= 35
          ? { stroke: '#d97706', badge: 'bg-amber-50 text-amber-700 ring-amber-200' }
          : { stroke: '#dc2626', badge: 'bg-rose-50 text-rose-700 ring-rose-200' };

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="-rotate-90" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold tracking-tight text-[#0b1f3a]">
            {clamped.toFixed(1)}%
          </span>
          <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Overall Match
          </span>
        </div>
      </div>

      <span
        className={`mt-4 inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold ring-1 ${palette.badge}`}
      >
        {label}
      </span>
    </div>
  );
}
