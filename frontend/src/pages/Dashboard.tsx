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
import { Input } from '@/components/ui/input';
import { Check, X } from 'lucide-react';
import { Resume, ResumeData } from '@/types/resume';
import { motion } from 'framer-motion';

const container: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item: any = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

// Helper function to safely extract the subtitle from raw JSON content
const getResumeSubtitle = (contentStr?: string, fallback: string = ''): string => {
  if (!contentStr) return fallback;
  try {
    const parsed = JSON.parse(contentStr) as ResumeData;
    return parsed?.experiences?.[0]?.title || parsed?.personal?.name || fallback;
  } catch (e) {
    return fallback;
  }
};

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
      toast.success(t('dashboard.deletedToast'));
    },
    onError: () => {
      toast.error(t('dashboard.deleteErrorToast'));
    }
  });

  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editName, setEditName] = useState("");

  const updateResumeMutation = useMutation({
    mutationFn: ({ id, name }: { id: string | number, name: string }) => resumeApi.update(id, { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      setEditingId(null);
      toast.success(t('dashboard.renamedToast'));
    },
    onError: () => {
      toast.error(t('dashboard.renameErrorToast'));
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
    <div className="container max-w-[1400px] py-12 md:py-20">
      <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">{t('dashboard.title')}</h1>
          <p className="text-lg text-muted-foreground">{t('dashboard.subtitle')}</p>
        </div>
        <Button asChild className="gap-2">
          <Link to="/dashboard/resume-builder">
            <Plus className="h-4 w-4" />
            {t('dashboard.create')}
          </Link>
        </Button>
      </div>

      <h2 className="mb-6 text-2xl font-bold">{t('dashboard.myResumes')}</h2>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
          <p className="mb-2 font-medium">{t('dashboard.loadError')}</p>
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
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {resumes.map((resume: Resume) => (
            <motion.div key={resume.id} variants={item}>
              <Card className="glass-card group relative overflow-hidden transition-all hover:shadow-card-hover">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 w-full truncate pr-2">
                        {editingId === resume.id ? (
                          <div className="flex items-center gap-1 mt-1">
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="h-7 text-sm py-0 px-2 w-full min-w-[100px]"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (editName.trim()) {
                                    updateResumeMutation.mutate({ id: resume.id, name: editName });
                                  }
                                } else if (e.key === 'Escape') {
                                  setEditingId(null);
                                }
                              }}
                              onClick={(e) => e.stopPropagation()}
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 shrink-0 text-success hover:bg-success hover:text-success-foreground"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (editName.trim()) {
                                  updateResumeMutation.mutate({ id: resume.id, name: editName });
                                }
                              }}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 shrink-0"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setEditingId(null);
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="group/title flex items-center gap-2">
                            <CardTitle className="text-sm font-semibold truncate" title={resume.name}>
                              {resume.name}
                            </CardTitle>
                            <Button
                              title="Rename Resume"
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 opacity-0 group-hover/title:opacity-100 transition-opacity p-0"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setEditingId(resume.id);
                                setEditName(resume.name);
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        )}

                        {editingId !== resume.id && (
                          <p className="text-xs text-muted-foreground truncate" title={getResumeSubtitle(resume.content, t('dashboard.noTitle'))}>
                            {getResumeSubtitle(resume.content, t('dashboard.noTitle'))}
                          </p>
                        )}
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
                  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {t('dashboard.created')} {new Date(resume.created_at).toLocaleDateString()}
                    </div>
                    {resume.ats_analysis_date && (
                      <div className="flex items-center gap-1 text-primary">
                        <Calendar className="h-3 w-3" />
                        {t('dashboard.atsAnalyzed')} {new Date(resume.ats_analysis_date).toLocaleDateString()}
                        {typeof resume.ats_score === 'number' && (
                          <Badge variant="outline" className="ms-2 text-[10px] h-4 leading-none">
                            {t('dashboard.score')} {resume.ats_score}%
                          </Badge>
                        )}
                      </div>
                    )}
                    {resume.job_match_date && (
                      <div className="flex items-center gap-1 text-primary">
                        <Calendar className="h-3 w-3" />
                        Job Matched: {new Date(resume.job_match_date).toLocaleDateString()}
                        {typeof resume.job_match_score === 'number' && (
                          <Badge variant="outline" className="ml-2 text-[10px] h-4 leading-none">
                            Match: {resume.job_match_score}%
                          </Badge>
                        )}
                      </div>
                    )}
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
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default Dashboard;
