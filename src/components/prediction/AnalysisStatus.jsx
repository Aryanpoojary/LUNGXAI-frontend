import { motion } from 'framer-motion';
import { CheckCircle2, CircleAlert, LoaderCircle } from 'lucide-react';
import { Progress } from '@/components/ui/Progress';
import { MODEL_INFO } from '@/utils/constants';
import { cn } from '@/utils/helpers';
const STEPS = [
  { stage: 'uploading', label: 'Uploading scan', detail: 'Sending image to backend API' },
  { stage: 'preprocessing', label: 'Preprocessing', detail: 'Decode RGB, resize 224×224, DenseNet normalisation' },
  { stage: 'inference', label: 'Running inference', detail: 'DenseNet-121 15-class forward pass' },
  { stage: 'explaining', label: 'Generating explanation', detail: 'Grad-CAM activation map' },
];
const ORDER = ['uploading', 'preprocessing', 'inference', 'explaining', 'done'];
export function AnalysisStatus({ stage, uploadProgress }) {
  const current = ORDER.indexOf(stage);
  const overall = stage === 'done' ? 100 : Math.max(0, current) * 25 + (stage === 'uploading' ? uploadProgress / 4 : 12);
  return (
    <div className="space-y-5" data-testid="analysis-status" aria-live="polite">
      <div>
        <div className="mb-2 flex items-center justify-between text-[13px]">
          <span className="font-semibold">
            {stage === 'error' ? 'Analysis failed' : stage === 'done' ? 'Analysis complete' : 'Analysing…'}
          </span>
          <span className="font-mono text-muted-foreground tabular" data-testid="analysis-progress-value">
            {Math.round(overall)}%
          </span>
        </div>
        <Progress value={overall} tone={stage === 'error' ? 'danger' : 'primary'} label="Analysis progress" />
      </div>
      <ol className="space-y-1">
        {STEPS.map((s, i) => {
          const done = current > i || stage === 'done';
          const active = current === i;
          return (
            <motion.li
              key={s.stage}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className={cn('flex items-start gap-3 rounded-xl px-3 py-2.5', active && 'bg-primary-soft')}
            >
              <span className="mt-0.5">
                {stage === 'error' && active ? (
                  <CircleAlert className="size-[18px] text-danger" />
                ) : done ? (
                  <CheckCircle2 className="size-[18px] text-success" />
                ) : active ? (
                  <LoaderCircle className="size-[18px] animate-spin text-primary" />
                ) : (
                  <span className="block size-[18px] rounded-full border-2 border-border" />
                )}
              </span>
              <div>
                <p className={cn('text-sm font-semibold', !done && !active && 'text-muted-foreground')}>
                  {s.label}
                  {s.stage === 'uploading' && active && (
                    <span className="ml-2 font-mono text-xs text-muted-foreground">{uploadProgress}%</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">{s.detail}</p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
