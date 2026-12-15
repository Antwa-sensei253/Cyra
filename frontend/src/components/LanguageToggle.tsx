import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
      aria-label={language === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}
      className="h-9 gap-1.5 rounded-lg border-border/80 bg-card/80 px-3 text-xs font-semibold text-foreground hover:bg-muted hover:text-foreground"
    >
      <Globe aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
      <span>{language === 'en' ? 'العربية' : 'EN'}</span>
    </Button>
  );
}
