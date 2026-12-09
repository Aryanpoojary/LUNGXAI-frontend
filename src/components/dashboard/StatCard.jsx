import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/helpers';
const TONES = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/12 text-secondary',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-danger/10 text-danger',
};
const SPARK = {
  primary: 'var(--primary)',
  secondary: 'var(--secondary)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)',
};
function Sparkline({ data, color }) {
  const clean = (data ?? []).map((v) => (Number.isFinite(Number(v)) ? Number(v) : 0));
  if (clean.length < 2) return null;
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const pts = clean.map((v, i) => `${(i / (clean.length - 1)) * 100},${28 - ((v - min) / (max - min || 1)) * 24}`).join(' ');
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-8 w-16 shrink-0 overflow-visible" aria-hidden>
      <polyline points={`0,30 ${pts} 100,30`} fill={color} fillOpacity={0.1} stroke="none" />
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
export function StatCard({ label, value, icon, delta, invertDelta, hint, tone = 'primary', index = 0, loading, testId, trend }) {
  const positive = delta !== undefined && (invertDelta ? delta < 0 : delta >= 0);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      whileHover={{ y: -2 }}
    >
      <Card className="h-full p-5 transition-shadow hover:shadow-pop" data-testid={testId}>
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold text-muted-foreground">{label}</p>
          <span className={cn('grid size-9 place-items-center rounded-xl [&_svg]:size-[18px]', TONES[tone])}>{icon}</span>
        </div>
        {loading ? (
          <Skeleton className="mt-4 h-8 w-24" />
        ) : (
          <div className="mt-3 flex items-end justify-between gap-3">
            <p
              className="text-[28px] font-extrabold leading-none tracking-tight tabular"
              data-testid={testId ? `${testId}-value` : undefined}
            >
              {value}
            </p>
            {trend && trend.length > 1 && <Sparkline data={trend} color={SPARK[tone]} />}
          </div>
        )}
        <div className="mt-3 flex items-center gap-2 text-xs">
          {delta !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold tabular',
                positive ? 'bg-success/12 text-success' : 'bg-danger/10 text-danger',
              )}
            >
              {delta >= 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
              {Math.abs(delta).toFixed(1)}%
            </span>
          )}
          {hint && <span className="text-muted-foreground">{hint}</span>}
        </div>
      </Card>
    </motion.div>
  );
}
