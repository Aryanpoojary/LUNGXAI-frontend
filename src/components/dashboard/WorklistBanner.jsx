import { ArrowRight, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { heatmapGradient } from '@/components/prediction/GradCamViewer';
import { useReviewQueue } from '@/hooks/usePrediction';
import { formatPercent } from '@/utils/helpers';
/** Dark hero band that surfaces the radiologist's pending worklist. */
export function WorklistBanner() {
  const { data = [] } = useReviewQueue();
  const urgent = data.filter((p) => p.uncertaintyLevel === 'High').length;
  const preview = data.slice(0, 3);
  return (
    <section
      className="relative mb-6 overflow-hidden rounded-2xl border border-white/5 bg-[#10201c] p-6 text-white shadow-card sm:p-8"
      data-testid="worklist-banner"
      aria-label="Review worklist"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#3fb39b]/20 blur-3xl" aria-hidden />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8FD8C6]">
            <ShieldAlert className="size-3.5" aria-hidden /> Uncertainty triage
          </p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-[28px]">
            {data.length ? (
              <>
                {data.length} scans need your eyes
                {urgent > 0 && <span className="text-[#F0C29E]"> · {urgent} urgent</span>}
              </>
            ) : (
              'Your review queue is clear'
            )}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/65">
            Ordered by model uncertainty, so the cases the AI is least sure about reach a radiologist first.
          </p>
          <Link
            to="/review"
            data-testid="worklist-open-queue"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#10201c] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#e6f1ed]"
          >
            Open review queue <ArrowRight className="size-4" />
          </Link>
        </div>

        {preview.length > 0 && (
          <ul className="flex gap-3" aria-label="Most uncertain scans">
            {preview.map((p, i) => (
              <li key={p.id} className={i === 2 ? 'hidden sm:block' : undefined} style={{ transform: `translateY(${i % 2 ? 12 : 0}px)` }}>
                <Link
                  to={`/analysis/${p.id}`}
                  className="group block w-[112px] overflow-hidden rounded-xl border border-white/10 bg-black sm:w-[132px]"
                  data-testid={`worklist-scan-${p.id}`}
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={p.imageUrl}
                      alt={`Scan for ${p.patientName}`}
                      className="size-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{ backgroundImage: heatmapGradient(p.heatmap), mixBlendMode: 'screen', opacity: 0.75, filter: 'blur(5px)' }}
                      aria-hidden
                    />
                    <span className="absolute left-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-white backdrop-blur">
                      ± {formatPercent(p.uncertainty)}
                    </span>
                  </div>
                  <div className="px-2.5 py-2">
                    <p className="truncate text-xs font-semibold">{p.patientName}</p>
                    <p className="truncate text-[11px] text-white/55">{p.disease}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
