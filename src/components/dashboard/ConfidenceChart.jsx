import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { axisProps, ChartTooltip } from '@/components/common/ChartTooltip';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { ChartLegend } from './ScanTrendChart';
const pct = (v) => `${(v * 100).toFixed(1)}%`;
export function ConfidenceChart({ data, loading, className, height = 220 }) {
  return (
    <Card className={className} data-testid="confidence-chart">
      <CardHeader title="Confidence vs. uncertainty" description="Monthly mean across all predictions" />
      <CardContent className="pl-2">
        <ChartLegend
          className="mb-3 pl-4"
          items={[
            { label: 'Avg. confidence', color: '#2563EB' },
            { label: 'Avg. uncertainty', color: '#06B6D4' },
          ]}
        />
        {loading ? (
          <Skeleton className="ml-4" style={{ height }} />
        ) : (
          <div style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                <XAxis dataKey="month" {...axisProps} dy={8} />
                <YAxis yAxisId="c" {...axisProps} width={44} domain={[0.8, 0.95]} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
                <YAxis
                  yAxisId="u"
                  orientation="right"
                  {...axisProps}
                  width={40}
                  domain={[0.05, 0.2]}
                  tickFormatter={(v) => `${Math.round(v * 100)}%`}
                />
                <Tooltip content={<ChartTooltip formatter={pct} />} cursor={{ stroke: 'var(--border)' }} />
                <Line
                  yAxisId="c"
                  type="monotone"
                  dataKey="confidence"
                  name="Confidence"
                  stroke="var(--primary)"
                  strokeWidth={2.2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
                <Line
                  yAxisId="u"
                  type="monotone"
                  dataKey="uncertainty"
                  name="Uncertainty"
                  stroke="var(--secondary)"
                  strokeWidth={2.2}
                  strokeDasharray="5 4"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
