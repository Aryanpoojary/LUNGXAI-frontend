import { motion } from 'framer-motion';
import { CircleAlert, FileImage, UploadCloud } from 'lucide-react';
import { useRef, useState } from 'react';
import { ACCEPTED_FORMATS, MAX_UPLOAD_MB } from '@/utils/constants';
import { cn } from '@/utils/helpers';
const VALID = /\.(png|jpe?g|dcm|dicom)$/i;
export function UploadPanel({ onFile, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(null);
  const accept = (file) => {
    if (!file) return;
    if (!VALID.test(file.name)) return setError('Unsupported file. Use PNG, JPEG or DICOM (.dcm).');
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return setError(`File is larger than ${MAX_UPLOAD_MB} MB.`);
    setError(null);
    onFile(file);
  };
  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) accept(e.dataTransfer.files[0]);
  };
  return (
    <div>
      <motion.div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload chest X-ray. Drag and drop or press Enter to browse files"
        aria-disabled={disabled}
        data-testid="upload-dropzone"
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !disabled && (e.preventDefault(), inputRef.current?.click())}
        onDragOver={(e) => (e.preventDefault(), setDragging(true))}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        animate={{ scale: dragging ? 1.01 : 1 }}
        className={cn(
          'relative flex min-h-[360px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20',
          dragging ? 'border-primary bg-primary-soft' : 'border-border bg-card-solid/50 hover:border-primary/50 hover:bg-primary-soft/40',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <div className="relative">
          <div className="relative mx-auto mb-6 grid size-20 place-items-center">
            <span className="absolute inset-0 rounded-[22px] bg-primary/10" />
            <span className="absolute inset-2 rounded-2xl bg-primary/15" />
            <UploadCloud className="relative size-8 text-primary" strokeWidth={1.8} aria-hidden />
          </div>
          <p className="text-lg font-bold tracking-tight">{dragging ? 'Release to upload' : 'Drag & drop a chest X-ray'}</p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            or <span className="font-semibold text-primary underline-offset-4 hover:underline">browse files</span> from your computer or
            PACS export
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {ACCEPTED_FORMATS.map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card-solid px-2.5 py-1 font-mono text-[11px] font-medium text-muted-foreground"
              >
                <FileImage className="size-3.5" aria-hidden /> {f}
              </span>
            ))}
            <span className="text-xs text-muted-foreground">· up to {MAX_UPLOAD_MB} MB</span>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.dcm,.dicom,image/png,image/jpeg,application/dicom"
          className="sr-only"
          tabIndex={-1}
          data-testid="upload-file-input"
          onChange={(e) => {
            accept(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </motion.div>
      {error && (
        <p role="alert" className="mt-3 flex items-center gap-2 text-sm font-medium text-danger" data-testid="upload-error">
          <CircleAlert className="size-4" aria-hidden /> {error}
        </p>
      )}
    </div>
  );
}
