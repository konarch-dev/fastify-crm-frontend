import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#DCE8FF] text-[#1E3A8A]',
        secondary: 'bg-slate-100 text-slate-700',
        purple: 'rounded bg-[#EDE9FE] text-[#6D28D9] px-2 font-semibold',
        count: 'rounded bg-[#E0E7FF] text-[#1E3A8A] px-2',
        success: 'bg-emerald-50 text-emerald-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
