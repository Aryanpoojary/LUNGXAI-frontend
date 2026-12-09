import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn, getInitials } from '@/utils/helpers';
const TINTS = [
  'bg-primary-soft text-primary',
  'bg-secondary/15 text-secondary',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  'bg-slate-200 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300',
];
const SIZES = { sm: 'size-8 text-[11px]', md: 'size-10 text-xs', lg: 'size-14 text-base', xl: 'size-24 text-2xl' };
export function Avatar({ name, src, size = 'md', className }) {
  const tint = TINTS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % TINTS.length];
  return (
    <AvatarPrimitive.Root
      className={cn('relative inline-flex shrink-0 overflow-hidden rounded-full ring-2 ring-card-solid', SIZES[size], className)}
    >
      {src && <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />}
      <AvatarPrimitive.Fallback className={cn('grid size-full place-items-center font-bold', tint)} delayMs={src ? 300 : 0}>
        {getInitials(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
