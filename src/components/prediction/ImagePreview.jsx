import { Contrast, FileScan, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { cn } from '@/utils/helpers';
/** Radiology-style viewer with zoom and invert controls. */
export function ImagePreview({ src, alt, isDicom, overlay, className, caption, testId = 'image-preview' }) {
  const [zoom, setZoom] = useState(1);
  const [invert, setInvert] = useState(false);
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-[#232826] bg-[#0b0d0c]', className)} data-testid={testId}>
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <div className="min-w-0 truncate font-mono text-[11px] text-slate-400">{caption}</div>
        <div className="flex items-center gap-0.5">
          <Tooltip content="Zoom out">
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-slate-300 hover:bg-white/10 hover:text-white"
              onClick={() => setZoom((z) => Math.max(1, z - 0.25))}
              aria-label="Zoom out"
              data-testid={`${testId}-zoom-out`}
            >
              <ZoomOut />
            </Button>
          </Tooltip>
          <span className="w-10 text-center font-mono text-[11px] text-slate-400 tabular">{Math.round(zoom * 100)}%</span>
          <Tooltip content="Zoom in">
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-slate-300 hover:bg-white/10 hover:text-white"
              onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
              aria-label="Zoom in"
              data-testid={`${testId}-zoom-in`}
            >
              <ZoomIn />
            </Button>
          </Tooltip>
          <Tooltip content="Invert">
            <Button
              variant="ghost"
              size="icon-sm"
              className={cn('text-slate-300 hover:bg-white/10 hover:text-white', invert && 'bg-white/10 text-white')}
              onClick={() => setInvert((v) => !v)}
              aria-label="Invert image"
              aria-pressed={invert}
              data-testid={`${testId}-invert`}
            >
              <Contrast />
            </Button>
          </Tooltip>
          <Tooltip content="Reset">
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-slate-300 hover:bg-white/10 hover:text-white"
              onClick={() => (setZoom(1), setInvert(false))}
              aria-label="Reset view"
            >
              <RotateCcw />
            </Button>
          </Tooltip>
        </div>
      </div>
      <div className="relative aspect-square overflow-hidden">
        {src && !isDicom ? (
          <div className="size-full transition-transform duration-300 ease-out" style={{ transform: `scale(${zoom})` }}>
            <img src={src} alt={alt} className={cn('size-full object-contain', invert && 'invert')} draggable={false} />
            {overlay}
          </div>
        ) : (
          <div className="grid size-full place-items-center text-center text-slate-400">
            <div>
              <FileScan className="mx-auto size-12 text-slate-500" strokeWidth={1.4} aria-hidden />
              <p className="mt-3 text-sm font-semibold text-slate-200">DICOM file attached</p>
              <p className="mt-1 text-xs">Pixel data is decoded on the server during preprocessing.</p>
            </div>
          </div>
        )}
        <span className="pointer-events-none absolute left-3 top-3 font-mono text-[10px] font-semibold text-slate-300/80">R</span>
        <span className="pointer-events-none absolute right-3 top-3 font-mono text-[10px] font-semibold text-slate-300/80">L</span>
      </div>
    </div>
  );
}
