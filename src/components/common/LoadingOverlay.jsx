import { AnimatePresence, motion } from 'framer-motion';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/utils/helpers';
export function LoadingOverlay({ show, message = 'Loading…', fullscreen }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="status"
          aria-live="polite"
          data-testid="loading-overlay"
          className={cn(
            'z-40 flex flex-col items-center justify-center gap-3 bg-background/70 backdrop-blur-sm',
            fullscreen ? 'fixed inset-0' : 'absolute inset-0 rounded-[inherit]',
          )}
        >
          <LoaderCircle className="size-7 animate-spin text-primary" aria-hidden />
          <p className="text-sm font-medium text-muted-foreground">{message}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
