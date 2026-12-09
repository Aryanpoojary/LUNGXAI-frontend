import { Flame, Microscope } from 'lucide-react';
import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { MODEL_INFO } from '@/utils/constants';
import { cn } from '@/utils/helpers';
import { ImagePreview } from './ImagePreview';
/** Jet-style colormap rendered as layered radial gradients. */
export function heatmapGradient(regions) {
  return regions
    .map(({ x, y, radius, intensity: a }) => {
      const r = radius * 1.6;
      return `radial-gradient(${r}% ${r * 1.1}% at ${x}% ${y}%, rgba(224,48,30,${a}) 0%, rgba(240,138,36,${a * 0.85}) 28%, rgba(240,212,58,${a * 0.6}) 48%, rgba(31,138,112,${a * 0.35}) 70%, rgba(31,138,112,0) 100%)`;
    })
    .join(',');
}
function HeatmapLayer({ regions, opacity, solid }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage: `${heatmapGradient(regions)}, linear-gradient(rgba(16,34,31,${solid ? 0.92 : 0}), rgba(16,34,31,${solid ? 0.92 : 0}))`,
        opacity,
        filter: 'blur(6px) saturate(1.2)',
        mixBlendMode: solid ? 'normal' : 'screen',
      }}
    />
  );
}
export function GradCamViewer({ imageUrl, gradcamUrl, regions = [], disease }) {
  const [mode, setMode] = useState('overlay');
  const [opacity, setOpacity] = useState(0.75);
  const topActivation = regions.reduce(
    (top, region) => (region.intensity > top.intensity ? region : top),
    { x: 0, y: 0, intensity: 0 },
  );
  return (
    <Card data-testid="gradcam-viewer">
      <CardHeader
        icon={<Microscope />}
        title="Grad-CAM explainability"
        description={`Regions that most influenced the “${disease}” prediction`}
        action={
          <Tabs value={mode} onValueChange={(v) => setMode(v)}>
            <TabsList aria-label="Heatmap view mode">
              <TabsTrigger value="overlay" data-testid="gradcam-mode-overlay">
                <Flame /> <span className="hidden sm:inline">Overlay</span>
              </TabsTrigger>
              <TabsTrigger value="heatmap" data-testid="gradcam-mode-heatmap">
                Heatmap
              </TabsTrigger>
              <TabsTrigger value="original" data-testid="gradcam-mode-original">
                Original
              </TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />
      <CardContent className="space-y-4">
        <ImagePreview
          src={gradcamUrl && mode === 'heatmap' ? gradcamUrl : imageUrl || gradcamUrl}
          alt="Chest X-ray with Grad-CAM heatmap"
          testId="gradcam-image"
          caption={`${MODEL_INFO.explainability}`}
          overlay={
            mode !== 'original' &&
            (gradcamUrl ? (
              mode === 'overlay' && (
                <img
                  src={gradcamUrl}
                  alt=""
                  aria-hidden
                  className="pointer-events-none absolute inset-0 size-full object-contain"
                  style={{ opacity }}
                />
              )
            ) : (
              <HeatmapLayer regions={regions} opacity={mode === 'heatmap' ? 1 : opacity} solid={mode === 'heatmap'} />
            ))
          }
        />
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          {regions.length > 0 ? (
            <p className="text-xs text-muted-foreground" data-testid="gradcam-top-activation">
              Top activated region: relative image position {Math.round(topActivation.x)}%, {Math.round(topActivation.y)}%
            </p>
          ) : (
            <span />
          )}
          <label className={cn('flex items-center gap-3 text-[13px] font-medium', mode !== 'overlay' && 'opacity-50')}>
            <span className="w-28 shrink-0 text-muted-foreground">Overlay opacity</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={opacity}
              disabled={mode !== 'overlay'}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full"
              aria-label="Heatmap overlay opacity"
              data-testid="gradcam-opacity-slider"
            />
            <span className="w-10 text-right font-mono text-xs tabular">{Math.round(opacity * 100)}%</span>
          </label>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground" aria-label="Activation colour scale, low to high">
            Low
            <span
              className="h-2 w-28 rounded-full"
              style={{ background: 'linear-gradient(90deg,#10221f,#1f8a70,#f0d43a,#f08a24,#e0301e)' }}
            />
            High
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
