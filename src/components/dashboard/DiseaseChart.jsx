import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { DISEASE_COLORS } from '@/constants/diseaseLabels';
import { cn } from '@/utils/helpers';
export function DiseaseChart({ data, loading, className, title = 'Disease distribution' }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <Card className={cn('flex flex-col', className)} data-testid="disease-distribution-chart">
      <CardHeader title={title} description="Share of predicted classes" />
      <CardContent className="flex flex-1 flex-col gap-6">
        {loading ? (
          <Skeleton className="mx-auto size-48 rounded-full" />
        ) : (
          <div className="relative h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="count"
                  nameKey="label"
                  innerRadius="68%"
                  outerRadius="96%"
                  paddingAngle={2}
                  cornerRadius={6}
                  stroke="none"
                >
                  {data.map((d) => (
                    <Cell key={d.label} fill={DISEASE_COLORS[d.label]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-2xl font-extrabold tabular">{total}</p>
                <p className="text-xs text-muted-foreground">scans</p>
              </div>
            </div>
          </div>
        )}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
          {data.map((d) => (
            <li key={d.label} className="flex items-center gap-2 text-[13px]">
              <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: DISEASE_COLORS[d.label] }} aria-hidden />
              <span className="truncate text-muted-foreground">{d.label}</span>
              <span className="ml-auto font-semibold tabular">{total ? Math.round((d.count / total) * 100) : 0}%</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
