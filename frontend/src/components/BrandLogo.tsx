import cyraLogo from '@/assets/سيرة Navy Arabic Wordmark_no_bg.png';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <img
      src={cyraLogo}
      alt="CYRA — سيرة"
      className={cn('h-8 w-auto object-contain select-none', className)}
    />
  );
}
