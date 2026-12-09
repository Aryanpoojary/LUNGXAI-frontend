import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DiseaseBadge } from '@/components/common/StatusBadges';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { Tooltip } from '@/components/ui/Tooltip';
import { formatDate } from '@/utils/formatDate';
import { fullName } from '@/utils/helpers';
export const PATIENT_STATUS_TONE = { Active: 'primary', 'Follow-up': 'warning', Discharged: 'neutral' };
export function PatientTable({ patients, onDelete }) {
  const navigate = useNavigate();
  return (
    <Table data-testid="patients-table">
      <THead>
        <TR className="hover:bg-transparent">
          <TH>Patient</TH>
          <TH>Last prediction</TH>
          <TH className="hidden md:table-cell">Status</TH>
          <TH className="text-right">Actions</TH>
        </TR>
      </THead>
      <TBody>
        {patients.map((p) => (
          <TR key={p.id} className="cursor-pointer" onClick={() => navigate(`/patients/${p.id}`)} data-testid={`patient-row-${p.id}`}>
            <TD>
              <div className="flex items-center gap-3">
                <Avatar name={fullName(p)} size="sm" />
                <div>
                  <p className="font-semibold">{fullName(p)}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">{p.mrn}</p>
                </div>
              </div>
            </TD>
            <TD>
              {p.lastPrediction ? (
                <div>
                  <DiseaseBadge disease={p.lastPrediction.disease} />
                  <p className="mt-0.5 pl-4 text-[11px] text-muted-foreground">{formatDate(p.lastPrediction.date)}</p>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">No scans yet</span>
              )}
            </TD>
            <TD className="hidden md:table-cell">
              <Badge tone={PATIENT_STATUS_TONE[p.status]}>{p.status}</Badge>
            </TD>
            <TD className="text-right" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-end gap-0.5">
                <Tooltip content="View">
                  <Button variant="ghost" size="icon-sm" asChild aria-label={`View ${fullName(p)}`}>
                    <Link to={`/patients/${p.id}`} data-testid={`patient-view-${p.id}`}>
                      <Eye />
                    </Link>
                  </Button>
                </Tooltip>
                <Tooltip content="Edit">
                  <Button variant="ghost" size="icon-sm" asChild aria-label={`Edit ${fullName(p)}`}>
                    <Link to={`/patients/${p.id}/edit`} data-testid={`patient-edit-${p.id}`}>
                      <Pencil />
                    </Link>
                  </Button>
                </Tooltip>
                <Tooltip content="Delete">
                  <Button
                    variant="danger-ghost"
                    size="icon-sm"
                    onClick={() => onDelete(p)}
                    aria-label={`Delete ${fullName(p)}`}
                    data-testid={`patient-delete-${p.id}`}
                  >
                    <Trash2 />
                  </Button>
                </Tooltip>
              </div>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
