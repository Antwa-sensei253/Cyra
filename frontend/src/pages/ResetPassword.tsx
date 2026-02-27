import { useState } from 'react';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Sparkles, CheckCircle2 } from 'lucide-react';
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
            toast.success('Password has been reset successfully');
        },
        onError: (error: unknown) => {
            const err = error as AxiosError<{ error?: string, new_password?: string[] }>;
            toast.error(err.response?.data?.error || err.response?.data?.new_password?.[0] || 'Failed to reset password');
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        if (newPassword.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }
        if (!uid || !token) {
            toast.error('Invalid reset link');
            return;
        }

        resetMutation.mutate({
            uid,
            token,
            new_password: newPassword
        });
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
            <Link to="/" className="absolute left-4 top-4 flex items-center gap-2 text-lg font-bold tracking-tight md:left-8 md:top-8">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="gradient-text">{t('brand.name')}</span>
            </Link>

            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Set New Password</CardTitle>
                    <CardDescription>
                        {success ? "Your password has been changed." : "Enter your new secure password below."}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {success ? (
                        <div className="flex flex-col items-center gap-4 py-4">
                            <CheckCircle2 className="h-12 w-12 text-green-500" />
                            <p className="text-center text-sm text-muted-foreground">
                                You can now log in with your new password.
                            </p>
                            <Button onClick={() => navigate('/login')} className="w-full">
                                Go to Login
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="password">New Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    disabled={resetMutation.isPending}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    disabled={resetMutation.isPending}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={resetMutation.isPending}>
                                {resetMutation.isPending ? 'Resetting...' : 'Reset Password'}
                            </Button>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
