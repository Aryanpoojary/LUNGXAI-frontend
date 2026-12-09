import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/utils/helpers';
export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;
export function TabsList({ className, ...props }) {
  return <TabsPrimitive.List className={cn('inline-flex items-center gap-1 rounded-xl bg-muted p-1', className)} {...props} />;
}
export function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-[13px] font-semibold text-muted-foreground transition-[background-color,color,box-shadow] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-card-solid data-[state=active]:text-foreground data-[state=active]:shadow-sm [&_svg]:size-4',
        className,
      )}
      {...props}
    />
  );
}
