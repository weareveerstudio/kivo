import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

const sizeMap = {
  sm: { svg: 24, text: 'text-base' },
  md: { svg: 32, text: 'text-lg' },
  lg: { svg: 36, text: 'text-xl' },
};

export function Logo({ className, size = 'md', showText = true }: LogoProps) {
  const { svg, text } = sizeMap[size];

  // Binary Black tile with a Hollowing Pink cartouche bite at the
  // bottom-left, echoing the VEER mark described in DESIGN.md.
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg
        width={svg}
        height={svg}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="32" height="32" fill="currentColor" className="text-foreground" />
        <path d="M0 32 A12 12 0 0 0 12 20 L0 20 Z" fill="hsl(var(--primary))" />
        <path d="M9 9h14M9 15h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {showText && (
        <span className={cn('font-serif tracking-tight leading-none', text)}>
          Bill
          <span className="ml-1.5 align-middle font-mono text-[0.55em] uppercase tracking-[0.18em] text-muted-foreground">
            veer
          </span>
        </span>
      )}
    </div>
  );
}
