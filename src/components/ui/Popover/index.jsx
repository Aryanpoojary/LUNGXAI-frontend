import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '@/utils/helpers';
export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export function PopoverContent({ className, align = 'start', ...props }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={8}
        className={cn('z-50 w-72 rounded-xl border border-border bg-card-solid p-4 shadow-pop focus:outline-none', className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
