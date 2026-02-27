import { useState } from 'react';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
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
            toast.success('Password reset email sent');
        },
        onError: (error: unknown) => {
            const err = error as AxiosError<{ email?: string[] }>;
            toast.error(err.response?.data?.email?.[0] || 'Failed to request password reset');
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter your email');
            return;
        }
        resetMutation.mutate({ email });
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
            <Link to="/" className="absolute left-4 top-4 flex items-center gap-2 text-lg font-bold tracking-tight md:left-8 md:top-8">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="gradient-text">{t('brand.name')}</span>
            </Link>

            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Reset Password</CardTitle>
                    <CardDescription>
                        {submitted
                            ? "Check your email for a reset link."
                            : "Enter your email address to receive a password reset link."}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {submitted ? (
                        <div className="flex flex-col gap-4">
                            <Button asChild variant="outline" className="w-full">
                                <Link to="/login">Return to login</Link>
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">{t('common.email')}</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={resetMutation.isPending}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={resetMutation.isPending}>
                                {resetMutation.isPending ? 'Sending Link...' : 'Send Reset Link'}
                            </Button>
                            <div className="text-center text-sm">
                                <Link to="/login" className="flex items-center justify-center gap-1 text-primary hover:underline">
                                    <ArrowLeft className="h-3 w-3" /> Back to login
                                </Link>
                            </div>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
