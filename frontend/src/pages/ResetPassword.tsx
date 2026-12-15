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
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export default function ResetPassword() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { uid, token } = useParams<{ uid: string; token: string }>();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);

  const resetMutation = useMutation({
    mutationFn: (data: Record<string, string>) => authApi.resetPasswordConfirm(data),
    onSuccess: () => {
      setSuccess(true);
      toast.success(t('auth.resetSuccessToast'));
    },
    onError: (error: unknown) => {
      const err = error as AxiosError<{ error?: string; new_password?: string[] }>;
      toast.error(
        err.response?.data?.error ||
          err.response?.data?.new_password?.[0] ||
          t('auth.resetFailedToast')
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error(t('auth.passwordMismatch'));
      return;
    }
    if (newPassword.length < 8) {
      toast.error(t('auth.passwordMinLen'));
      return;
    }
    if (!uid || !token) {
      toast.error(t('auth.invalidResetLink'));
      return;
    }

    resetMutation.mutate({
      uid,
      token,
      new_password: newPassword,
    });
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
          <CardTitle className="font-display text-2xl font-bold">{t('auth.newPasswordTitle')}</CardTitle>
          <CardDescription>
            {success ? t('auth.passwordChangedDesc') : t('auth.enterNewPasswordDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="flex flex-col items-center gap-4 py-4">
              <CheckCircle2 aria-hidden="true" className="h-12 w-12 text-emerald-600" />
              <p className="text-center text-sm text-muted-foreground">{t('auth.canLoginDesc')}</p>
              <Button onClick={() => navigate('/login')} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
                {t('auth.goToLogin')}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">{t('profile.newPassword')}</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={resetMutation.isPending}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={resetMutation.isPending}
                  required
                />
              </div>
              <Button type="submit" className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90" disabled={resetMutation.isPending}>
                {resetMutation.isPending ? t('auth.resetting') : t('auth.resetBtn')}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
