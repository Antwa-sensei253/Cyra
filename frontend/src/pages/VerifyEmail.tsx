import { useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Sparkles, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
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
            toast.success('Email verified successfully!');
        },
        onError: (error: unknown) => {
            const err = error as AxiosError<{ error?: string, message?: string }>;
            toast.error(err.response?.data?.error || err.response?.data?.message || 'Failed to verify email. Link may be invalid or expired.');
        }
    });

    useEffect(() => {
        if (uid && token && !verifyAttempted.current) {
            verifyAttempted.current = true;
            verifyMutation.mutate({ uid, token });
        }
    }, [uid, token, verifyMutation]);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
            <Link to="/" className="absolute left-4 top-4 flex items-center gap-2 text-lg font-bold tracking-tight md:left-8 md:top-8">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="gradient-text">{t('brand.name')}</span>
            </Link>

            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Email Verification</CardTitle>
                    <CardDescription>
                        {verifyMutation.isPending && "Verifying your email address..."}
                        {verifyMutation.isSuccess && "Your email has been verified!"}
                        {verifyMutation.isError && "Verification failed"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center gap-6 py-4">
                        {verifyMutation.isPending && (
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        )}

                        {verifyMutation.isSuccess && (
                            <>
                                <CheckCircle2 className="h-16 w-16 text-green-500" />
                                <p className="text-center text-sm text-muted-foreground">
                                    Thank you for verifying your email. Your account is now fully active.
                                </p>
                                <Button onClick={() => navigate('/dashboard')} className="w-full">
                                    Go to Dashboard
                                </Button>
                            </>
                        )}

                        {verifyMutation.isError && (
                            <>
                                <XCircle className="h-16 w-16 text-destructive" />
                                <p className="text-center text-sm text-muted-foreground">
                                    We couldn't verify your email. The link might be invalid or expired.
                                </p>
                                <Button onClick={() => navigate('/login')} className="w-full">
                                    Return to Login
                                </Button>
                            </>
                        )}

                        {/* Fallback state just in case it takes a moment to trigger */}
                        {!verifyMutation.isPending && !verifyMutation.isSuccess && !verifyMutation.isError && (
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
