import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { AxiosError } from 'axios';
import { useLanguage } from '@/lib/language-context';
import { LanguageToggle } from '@/components/LanguageToggle';
import { BrandLogo } from '@/components/BrandLogo';

export default function Register() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
      };
      const response = await authApi.register(payload);
      localStorage.setItem('token', response.token);
      toast.success(t('auth.registerSuccess'));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const error = err as AxiosError<{ email?: string[] }>;
      const errorMsg = error.response?.data?.email?.[0] || t('auth.registerFailed');
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4 bg-background">
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center rounded-md py-1 transition-opacity hover:opacity-85">
          <BrandLogo className="h-8" />
        </Link>
        <LanguageToggle />
      </div>

      <Card className="w-full max-w-md rounded-2xl border-border shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="font-display text-2xl font-bold tracking-tight">
            {t('auth.registerTitle')}
          </CardTitle>
          <CardDescription>{t('auth.registerDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Mail aria-hidden="true" className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={t('auth.email')}
                  aria-label={t('auth.email')}
                  autoComplete="email"
                  className="ps-9"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative">
                <Lock aria-hidden="true" className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder={t('auth.password')}
                  aria-label={t('auth.password')}
                  autoComplete="new-password"
                  className="ps-9"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative">
                <Lock aria-hidden="true" className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder={t('auth.confirmPassword')}
                  aria-label={t('auth.confirmPassword')}
                  autoComplete="new-password"
                  className="ps-9"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={loading}
            >
              {loading ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : t('auth.registerBtn')}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              {t('auth.signinBtn')}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
