import { cn } from '../../lib/utils';

export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white text-card-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
        className
      )}
      {...props}
    />
  );
}
