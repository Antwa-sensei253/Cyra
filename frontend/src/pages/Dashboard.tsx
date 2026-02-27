import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { FileText, Plus, Edit, Calendar, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resumeApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

const Dashboard = () => {
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['resumes'],
    queryFn: resumeApi.getAll,
  });

  const deleteResumeMutation = useMutation({
    mutationFn: (id: string | number) => resumeApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume deleted successfully!');
    },
    onError: () => {
      toast.error('Failed to delete resume.');
    }
  });

  // Handle both array responses and DRF dictionary responses
  const resumes = Array.isArray(data) ? data : (data?.resumes || data?.results || []);

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-success';
    if (score >= 70) return 'text-warning';
    return 'text-destructive';
  };

  const getStatusVariant = (status: string) => {
    if (status === 'Optimized') return 'default';
    if (status === 'Good') return 'secondary';
    return 'destructive';
  };

  return (
    <div className="container py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('dashboard.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('dashboard.subtitle')}</p>
        </div>
        <Button asChild className="gap-2">
          <Link to="/dashboard/resume-builder">
            <Plus className="h-4 w-4" />
            {t('dashboard.create')}
          </Link>
        </Button>
      </div>

      <h2 className="mb-4 text-lg font-semibold">{t('dashboard.myResumes')}</h2>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-3">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card className="flex flex-col items-center justify-center py-16 text-destructive">
          <p className="mb-2 font-medium">Failed to load resumes</p>
        </Card>
      ) : resumes.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16">
          <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
          <p className="mb-2 font-medium">{t('dashboard.empty')}</p>
          <p className="mb-6 text-sm text-muted-foreground">{t('dashboard.emptyDesc')}</p>
          <Button asChild>
            <Link to="/dashboard/resume-builder">{t('dashboard.firstResume')}</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume: { id: string | number, name: string, content?: string, created_at: string }) => (
            <Card key={resume.id} className="group relative overflow-hidden transition-all hover:shadow-card-hover">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold">{resume.name}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {(() => {
                          try {
                            const parsed = JSON.parse(resume.content || '{}');
                            return parsed?.experiences?.[0]?.title || parsed?.personal?.name || 'No title set';
                          } catch (e) {
                            return 'No title set';
                          }
                        })()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deleteResumeMutation.mutate(resume.id);
                    }}
                    className="h-8 w-8 p-0 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
                    disabled={deleteResumeMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Resume ID: {resume.id}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {new Date(resume.created_at).toLocaleDateString()}
                </div>
                <div className="flex gap-2 pt-1">
                  <Button asChild variant="outline" size="sm" className="flex-1 gap-1">
                    <Link to={`/dashboard/resume-builder/${resume.id}`}>
                      <Edit className="h-3 w-3" />
                      {t('common.edit')}
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
