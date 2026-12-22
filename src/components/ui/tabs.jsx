import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '../../lib/utils';

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      className={cn('inline-flex items-center gap-6 border-b border-slate-200 px-4 w-full', className)}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex items-center gap-2 py-3 text-[13.5px] font-medium text-slate-600 border-b-2 border-transparent transition-colors hover:text-slate-900 data-[state=active]:border-[#A21CAF] data-[state=active]:text-slate-900 data-[state=active]:font-semibold cursor-pointer focus-visible:outline-none',
        className
      )}
      {...props}
    />
  );
}

export const TabsContent = TabsPrimitive.Content;
