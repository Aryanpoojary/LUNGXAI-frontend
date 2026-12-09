import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { patientApi } from '@/services/patient.api';
import { predictionApi } from '@/services/prediction.api';
import { useAuth } from '@/hooks/useAuth';
import { buildReportHtml, printReport } from '@/utils/reportDocument';
export function DownloadButton({ predictionId, iconOnly, mode = 'download', label, variant, size, className, testId }) {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const Icon = mode === 'print' ? Printer : Download;
  const text = label ?? (mode === 'print' ? 'Print' : 'Download PDF');
  const handleClick = async () => {
    setLoading(true);
    try {
      const prediction = await predictionApi.get(predictionId);
      const patient = await patientApi.get(prediction.patientId).catch(() => undefined);
      printReport(buildReportHtml(prediction, patient, user));
      if (mode === 'download') toast.success('Report ready', { description: 'Choose “Save as PDF” in the print dialog.' });
    } catch {
      toast.error('Could not generate report');
    } finally {
      setLoading(false);
    }
  };
  if (iconOnly) {
    return (
      <Tooltip content={text}>
        <Button
          variant={variant ?? 'ghost'}
          size="icon-sm"
          onClick={handleClick}
          loading={loading}
          aria-label={text}
          className={className}
          data-testid={testId}
        >
          {!loading && <Icon />}
        </Button>
      </Tooltip>
    );
  }
  return (
    <Button variant={variant ?? 'secondary'} size={size} onClick={handleClick} loading={loading} className={className} data-testid={testId}>
      {!loading && <Icon />} {text}
    </Button>
  );
}
