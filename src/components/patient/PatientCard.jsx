import { motion } from 'framer-motion';
import { Phone, ScanSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DiseaseBadge } from '@/components/common/StatusBadges';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { formatDate } from '@/utils/formatDate';
import { fullName } from '@/utils/helpers';
import { PATIENT_STATUS_TONE } from './PatientTable';
export function PatientCard({ patient, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.04 }}
      whileHover={{ y: -2 }}
    >
      <Link to={`/patients/${patient.id}`} className="block rounded-2xl" data-testid={`patient-card-${patient.id}`}>
        <Card className="h-full p-5 transition-shadow hover:shadow-pop">
          <div className="flex items-start justify-between">
            <Avatar name={fullName(patient)} size="lg" />
            <Badge tone={PATIENT_STATUS_TONE[patient.status]}>{patient.status}</Badge>
          </div>
          <p className="mt-4 text-base font-bold">{fullName(patient)}</p>
          <p className="mt-1 font-mono text-[11px] text-muted-foreground">{patient.mrn}</p>
          <div className="mt-4 space-y-2 border-t border-border pt-4 text-[13px]">
            <div className="flex items-center gap-2">
              <ScanSearch className="size-3.5 text-muted-foreground" />
              {patient.lastPrediction ? (
                <>
                  <DiseaseBadge disease={patient.lastPrediction.disease} />
                  <span className="ml-auto text-xs text-muted-foreground">{formatDate(patient.lastPrediction.date, 'MMM d')}</span>
                </>
              ) : (
                <span className="text-muted-foreground">No scans yet</span>
              )}
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
