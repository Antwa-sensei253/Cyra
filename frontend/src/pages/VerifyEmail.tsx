import { useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/language-context';
import { LanguageToggle } from '@/components/LanguageToggle';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export default function VerifyEmail() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { uid, token } = useParams<{ uid: string; token: string }>();
  const verifyAttempted = useRef(false);

  const verifyMutation = useMutation({
    mutationFn: (data: Record<string, string>) => authApi.verifyEmail(data),
    onSuccess: () => {
      toast.success(t('auth.verifySuccessToast'));
    },
    onError: (error: unknown) => {
      const err = error as AxiosError<{ error?: string; message?: string }>;
      toast.error(
        err.response?.data?.error ||
          err.response?.data?.message ||
          t('auth.verifyFailedToast')
      );
    },
  });

  useEffect(() => {
    if (uid && token && !verifyAttempted.current) {
      verifyAttempted.current = true;
      verifyMutation.mutate({ uid, token });
    }
  }, [uid, token, verifyMutation]);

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
          <CardTitle className="font-display text-2xl font-bold">{t('auth.verifyTitle')}</CardTitle>
          <CardDescription>
            {verifyMutation.isPending && t('auth.verifyingDesc')}
            {verifyMutation.isSuccess && t('auth.verifiedDesc')}
            {verifyMutation.isError && t('auth.verifyFailedDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-6 py-4">
            {verifyMutation.isPending && (
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            )}

            {verifyMutation.isSuccess && (
              <>
                <CheckCircle2 aria-hidden="true" className="h-16 w-16 text-emerald-600" />
                <p className="text-center text-sm text-muted-foreground">
                  {t('auth.verifiedBody')}
                </p>
                <Button onClick={() => navigate('/dashboard')} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
                  {t('auth.goToDashboard')}
                </Button>
              </>
            )}

            {verifyMutation.isError && (
              <>
                <XCircle aria-hidden="true" className="h-16 w-16 text-destructive" />
                <p className="text-center text-sm text-muted-foreground">
                  {t('auth.verifyFailedBody')}
                </p>
                <Button onClick={() => navigate('/login')} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
                  {t('auth.returnLogin')}
                </Button>
              </>
            )}

            {!verifyMutation.isPending && !verifyMutation.isSuccess && !verifyMutation.isError && (
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
