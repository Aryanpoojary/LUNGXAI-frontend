import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from '@/utils/helpers';
export const Dropdown = DropdownPrimitive.Root;
export const DropdownTrigger = DropdownPrimitive.Trigger;
export function DropdownContent({ className, align = 'end', ...props }) {
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        align={align}
        sideOffset={8}
        className={cn('z-50 min-w-52 rounded-xl border border-border bg-card-solid p-1.5 shadow-pop', className)}
        {...props}
      />
    </DropdownPrimitive.Portal>
  );
}
export function DropdownItem({ className, ...props }) {
  return (
    <DropdownPrimitive.Item
      className={cn(
        'flex cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none data-[highlighted]:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}
export function DropdownLabel({ className, ...props }) {
  return <DropdownPrimitive.Label className={cn('px-2.5 py-2 text-sm', className)} {...props} />;
}
export function DropdownSeparator({ className, ...props }) {
  return <DropdownPrimitive.Separator className={cn('-mx-1.5 my-1.5 h-px bg-border', className)} {...props} />;
}
