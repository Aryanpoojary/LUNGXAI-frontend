import { BadgeCheck, Microscope, ShieldAlert } from 'lucide-react';
import { heatmapGradient } from '@/components/prediction/GradCamViewer';
import { DISEASE_LABELS } from '@/constants/diseaseLabels';
import { Logo } from './Logo';
const HIGHLIGHTS = [
  { icon: BadgeCheck, title: '78.88% AUC', desc: 'Trained on 112k chest radiographs' },
  { icon: Microscope, title: 'Grad-CAM++', desc: 'Every prediction is explainable' },
  { icon: ShieldAlert, title: 'Uncertainty-aware', desc: 'Flags cases the model is unsure about' },
];
export function AuthLayout({ title, description, children, footer }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Logo />
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <h1 className="text-[30px] font-extrabold tracking-[-0.025em]" data-testid="auth-title">
            {title}
          </h1>
          <p className="mt-2 text-[15px] text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>}
        </main>
      </div>

      <aside className="relative hidden overflow-hidden bg-[#0E1412] p-10 lg:flex lg:flex-col" aria-hidden>
        <div className="relative mx-auto mt-6 w-full max-w-[460px]">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-[11px] text-slate-400">
              <span>CXR · PA · 512×512</span>
              <span className="text-[#8FD8C6]">Grad-CAM++</span>
            </div>
            <div className="relative aspect-[4/3.4]">
              <img src="/images/xray-1.jpg" alt="" className="size-full object-cover opacity-90" />
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: heatmapGradient([
                    { x: 33, y: 60, radius: 15, intensity: 0.85 },
                    { x: 40, y: 46, radius: 9, intensity: 0.5 },
                  ]),
                  mixBlendMode: 'screen',
                  filter: 'blur(6px)',
                }}
              />
            </div>
          </div>
          <div className="glass absolute -bottom-8 -right-6 w-60 rounded-2xl border border-white/10 p-4 text-white [--card:rgba(15,23,42,0.75)]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Prediction</p>
            <p className="mt-1 text-lg font-bold">{DISEASE_LABELS[7]}</p>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Confidence</span>
                <span className="font-mono">92.4%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10">
                <div className="h-full w-[92%] rounded-full bg-primary" />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Uncertainty</span>
                <span className="font-mono text-green-400">± 6.1% · Low</span>
              </div>
            </div>
          </div>
        </div>
        <div className="relative mt-auto grid grid-cols-3 gap-6 pt-20">
          {HIGHLIGHTS.map((h) => (
            <div key={h.title}>
              <h.icon className="size-5 text-[#8FD8C6]" />
              <p className="mt-3 text-sm font-bold text-white">{h.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{h.desc}</p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
