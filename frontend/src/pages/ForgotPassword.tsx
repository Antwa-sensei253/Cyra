import { useState } from 'react';
import { useLanguage } from '@/lib/language-context';
import { LanguageToggle } from '@/components/LanguageToggle';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const resetMutation = useMutation({
    mutationFn: (data: { email: string }) => authApi.requestPasswordReset(data),
    onSuccess: () => {
      setSubmitted(true);
      toast.success(t('auth.resetEmailSentToast'));
    },
    onError: (error: unknown) => {
      const err = error as AxiosError<{ email?: string[] }>;
      toast.error(err.response?.data?.email?.[0] || t('auth.resetEmailFailedToast'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error(t('auth.enterEmailToast'));
      return;
    }
    resetMutation.mutate({ email });
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center rounded-md py-1 transition-opacity hover:opacity-85">
          <BrandLogo className="h-8" />
        </Link>
        <LanguageToggle />
      </div>

      <Card className="w-full max-w-sm rounded-2xl border-border shadow-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-display text-2xl font-bold">{t('auth.resetTitle')}</CardTitle>
          <CardDescription>
            {submitted ? t('auth.resetSentDesc') : t('auth.resetPromptDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="flex flex-col gap-4">
              <Button asChild variant="outline" className="w-full rounded-xl text-foreground hover:bg-muted hover:text-foreground">
                <Link to="/login">{t('auth.returnLogin')}</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t('common.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={resetMutation.isPending}
                  required
                />
              </div>
              <Button type="submit" className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90" disabled={resetMutation.isPending}>
                {resetMutation.isPending ? t('auth.sendingLink') : t('auth.sendResetLink')}
              </Button>
              <div className="text-center text-sm">
                <Link to="/login" className="inline-flex items-center justify-center gap-1 text-primary hover:underline">
                  <ArrowLeft aria-hidden="true" className="h-3 w-3 rtl:-scale-x-100" />
                  <span>{t('auth.backToLogin')}</span>
                </Link>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
