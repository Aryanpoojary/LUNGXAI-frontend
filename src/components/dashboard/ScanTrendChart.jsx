import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { axisProps, ChartTooltip } from '@/components/common/ChartTooltip';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/helpers';
export function ScanTrendChart({ data, loading, className, height = 280 }) {
  const total = data.reduce((s, d) => s + d.predictions, 0);
  return (
    <Card className={className} data-testid="monthly-predictions-chart">
      <CardHeader
        title="Monthly predictions"
        description="Scans analysed vs. flagged for review, last 12 months"
        action={
          <div className="text-right">
            <p className="text-xl font-extrabold tabular">{total.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">total this year</p>
          </div>
        }
      />
      <CardContent className="pl-2">
        {loading ? (
          <Skeleton className="ml-4 w-[calc(100%-1rem)]" style={{ height }} />
        ) : (
          <div style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillPred" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillFlag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--warning)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--warning)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                <XAxis dataKey="month" {...axisProps} dy={8} />
                <YAxis {...axisProps} width={40} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border)' }} />
                <Area
                  type="monotone"
                  dataKey="predictions"
                  name="Predictions"
                  stroke="var(--primary)"
                  strokeWidth={2.2}
                  fill="url(#fillPred)"
                />
                <Area type="monotone" dataKey="flagged" name="Flagged" stroke="var(--warning)" strokeWidth={2} fill="url(#fillFlag)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
export function ChartLegend({ items, className }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-4 text-xs text-muted-foreground', className)}>
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: i.color }} aria-hidden />
          {i.label}
        </span>
      ))}
    </div>
  );
}
