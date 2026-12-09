import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DiseaseBadge } from '@/components/common/StatusBadges';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { fullName } from '@/utils/helpers';
export function RecentPatients({ patients, loading }) {
  return (
    <Card data-testid="recent-patients-card">
      <CardHeader
        title="Recent patients"
        action={
          <Button variant="ghost" size="sm" asChild>
            <Link to="/patients" data-testid="recent-patients-view-all">
              All <ArrowRight />
            </Link>
          </Button>
        }
      />
      <CardContent className="px-3 pt-3">
        {loading ? (
          <SkeletonRows rows={4} />
        ) : (
          <ul>
            {patients.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/patients/${p.id}`}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/70"
                  data-testid={`recent-patient-${p.id}`}
                >
                  <Avatar name={fullName(p)} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{fullName(p)}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.gender} · {p.age} y · <span className="font-mono">{p.mrn}</span>
                    </p>
                  </div>
                  {p.lastPrediction && <DiseaseBadge disease={p.lastPrediction.disease} className="hidden text-xs sm:inline-flex" />}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
