/** Shared tooltip for Recharts; pass as `content={<ChartTooltip />}`. */
export function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-card-solid px-3 py-2.5 text-xs shadow-pop">
      {label !== undefined && <p className="mb-1.5 font-semibold text-foreground">{label}</p>}
      <div className="space-y-1">
        {payload.map((p) => (
          <div key={String(p.dataKey ?? p.name)} className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />
            <span className="text-muted-foreground">{p.name}</span>
            <span className="ml-auto pl-4 font-semibold tabular text-foreground">
              {formatter ? formatter(Number(p.value), String(p.name)) : String(p.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
export const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: 'var(--muted-foreground)', fontSize: 12 },
};
