import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, CheckCircle, XCircle, TrendingUp, ArrowRight, Loader2, File as FileIcon } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { analysisApi, resumeApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Navbar } from '@/components/Navbar';

interface JobMatchResult {
  match_score: number;
  match_breakdown: {
    keywords: number;
    skills: number;
    experience: number;
    education: number;
  };
  keyword_analysis: {
    matched_keywords: string[];
    missing_keywords: string[];
  };
  recommendations: { section: string; suggested: string }[] | string[];
  skillGap?: { skill: string; yours: number; required: number }[];
  extracted_text?: string;
}

const ensureArray = (val: any, fallback: any[]) => {
  if (Array.isArray(val)) return val;
  return fallback;
};

const safeRender = (val: any, fallback: string = '') => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  try {
    return JSON.stringify(val);
  } catch (e) {
    return fallback;
  }
};

class RenderErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error: any) { return { hasError: true, error }; }
  componentDidCatch(error: any, info: any) { console.error("Caught Render Error:", error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-destructive/10 border border-destructive rounded-lg m-8 overflow-auto break-all">
          <h2 className="font-bold text-destructive mb-4">React Render Crash Captured</h2>
          <pre className="text-xs">{String(this.state.error?.stack || this.state.error)}</pre>
          <pre className="text-xs mt-4 bg-muted p-4">JSON Dump: {JSON.stringify((window as any).lastMatchData, null, 2)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

interface JobMatcherProps {
  isDemo?: boolean;
}

const JobMatcher = ({ isDemo = false }: JobMatcherProps) => {
  const { t, language } = useLanguage();
  const [matched, setMatched] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [jobDesc, setJobDesc] = useState('');
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);

  const queryClient = useQueryClient();

  const { data: resumesData } = useQuery({
    queryKey: ['resumes'],
    queryFn: resumeApi.getAll,
    enabled: !isDemo,
  });
  const resumes = Array.isArray(resumesData) ? resumesData : (resumesData?.resumes || resumesData?.results || []);

  const updateResumeDateMutation = useMutation({
    mutationFn: ({ id, date, score }: { id: string | number, date: string, score: number }) => resumeApi.update(id, { job_match_date: date, job_match_score: score }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] })
  });

  const matchMutation = useMutation({
    mutationFn: (data: FormData) => analysisApi.analyzeJobMatch(data),
    onSuccess: (data) => {
      (window as any).lastMatchData = data;
      setMatchResult(data as JobMatchResult);
      // Normally we'd map backend fields to the frontend expected fields here
      setMatched(true);
      toast.success('Job match analysis complete!');
      if (selectedResumeId && !isDemo) {
        updateResumeDateMutation.mutate({
          id: selectedResumeId,
          date: new Date().toISOString(),
          score: data.match_score
        });
      }
    },
    onError: (error) => {
      toast.error('Failed to analyze job match. Please try again.');
      console.error(error);
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setResumeFile(e.target.files[0]);
      setSelectedResumeId('');
    }
  };

  const handleMatch = () => {
    if (isDemo) {
      setMatchResult(
        language === 'ar'
          ? {
              match_score: 74,
              match_breakdown: {
                keywords: 68,
                skills: 80,
                experience: 72,
                education: 100,
              },
              keyword_analysis: {
                matched_keywords: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
                missing_keywords: ['GraphQL', 'Docker', 'Kubernetes'],
              },
              recommendations: [
                {
                  section: 'المهارات',
                  suggested: 'أضف خبرتك أو مشاريعك في GraphQL ضمن قسم المهارات',
                },
                {
                  section: 'الخبرة العملية',
                  suggested: 'أبرز خبرتك في الحاويات وDocker لتقليص فجوة البنية التحتية',
                },
                {
                  section: 'الملخص المهني',
                  suggested: 'سلّط الضوء على نتائج تحسين أداء الخوادم في مشاريعك السابقة',
                },
              ],
              skillGap: [{ skill: 'GraphQL', yours: 20, required: 80 }],
            }
          : {
              match_score: 74,
              match_breakdown: {
                keywords: 68,
                skills: 80,
                experience: 72,
                education: 100,
              },
              keyword_analysis: {
                matched_keywords: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
                missing_keywords: ['GraphQL', 'Docker', 'Kubernetes'],
              },
              recommendations: [
                { section: 'Skills', suggested: 'Add GraphQL experience or projects to your resume' },
                {
                  section: 'Experience',
                  suggested: 'Consider getting an AWS Associate Certification to cover Docker/Kubernetes gaps',
                },
                {
                  section: 'Summary',
                  suggested: 'Highlight your existing backend optimization work more prominently',
                },
              ],
              skillGap: [{ skill: 'GraphQL', yours: 20, required: 80 }],
            }
      );
      setMatched(true);
      toast.success(t('matcher.title'));
      return;
    }

    if (!resumeFile && !selectedResumeId) {
      toast.warning('Please upload your resume PDF or select an existing one to match.');
      return;
    }
    if (!jobDesc.trim()) {
      toast.warning('Please enter the target job description.');
      return;
    }

    const runMatch = async () => {
      const formData = new FormData();
      if (resumeFile) {
        formData.append('resume_file', resumeFile);
      } else if (selectedResumeId) {
        formData.append('resume_id', selectedResumeId);
      }
      formData.append('job_description', jobDesc);
      matchMutation.mutate(formData);
    };

    runMatch();
  };

  if (!matched) {
    return (
      <div className="min-h-screen bg-background">
        {isDemo && <Navbar variant="landing" />}
        <div className="container max-w-3xl py-8">
          <h1 className="mb-6 text-2xl font-bold">{t('matcher.title')}</h1>
          <div className="grid gap-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base">{t('matcher.resume')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 relative hover:bg-muted/50 transition-colors">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    title="Upload PDF Resume"
                  />
                  {(!resumeFile && !selectedResumeId) ? (
                    <>
                      <Upload className="mb-4 h-10 w-10 text-muted-foreground" />
                      <p className="mb-2 text-base font-semibold">{t('analysis.dropzoneTitle')}</p>
                      <p className="text-sm text-muted-foreground">{t('analysis.dropzoneSub')}</p>
                    </>
                  ) : (
                    <>
                      <FileIcon className="mb-4 h-10 w-10 text-primary" />
                      <p className="mb-2 text-base font-semibold text-primary">
                        {resumeFile ? resumeFile.name : resumes.find((r: any) => r.id === selectedResumeId)?.name}
                      </p>
                      {resumeFile && (
                        <p className="text-sm text-muted-foreground">{(resumeFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      )}
                      <p className="mt-4 text-xs text-muted-foreground underline">{t('analysis.chooseDifferent')}</p>
                    </>
                  )}
                </div>
                {!isDemo && resumes.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2 text-center text-muted-foreground">— {t('analysis.orDivider')} —</p>
                    <select
                      className="w-full flex h-10 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                      value={selectedResumeId}
                      onChange={(e) => {
                        setSelectedResumeId(e.target.value);
                        setResumeFile(null);
                      }}
                    >
                      <option value="">{t('analysis.selectSaved')}</option>
                      {resumes.map((r: any) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base">{t('matcher.jobDesc')}</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea placeholder={t('matcher.pastePlaceholder')} rows={8} value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} />
              </CardContent>
            </Card>

            <Button
              className="w-full gap-2"
              size="lg"
              onClick={handleMatch}
              disabled={matchMutation.isPending}
            >
              {matchMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {matchMutation.isPending ? t('analysis.analyzing') : t('matcher.analyze')}
              {!matchMutation.isPending && <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <RenderErrorBoundary>
      <div className="min-h-screen bg-background">
        {isDemo && <Navbar variant="landing" />}
        <div className="container max-w-4xl py-8">
          <h1 className="mb-6 text-2xl font-bold">{t('matcher.title')}</h1>
          <div className="grid gap-6">
            {/* Score */}
            <Card className="glass-card">
              <CardContent className="py-8 text-center">
                <p className="mb-2 text-sm text-muted-foreground">{t('matcher.matchScore')}</p>
                <p className="mb-4 text-5xl font-bold">{safeRender(matchResult?.match_score || 0)}%</p>
                <Progress value={Number(matchResult?.match_score) || 0} className="mx-auto h-2 max-w-md" />
                <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-primary">{ensureArray(matchResult?.keyword_analysis?.matched_keywords, []).length}</p>
                    <p className="text-xs text-muted-foreground">{t('matcher.matching')}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-destructive">{ensureArray(matchResult?.keyword_analysis?.missing_keywords, []).length}</p>
                    <p className="text-xs text-muted-foreground">{t('matcher.missing')}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-warning">{ensureArray(matchResult?.recommendations, []).length}</p>
                    <p className="text-xs text-muted-foreground">{t('matcher.recommendationsCount')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: t('matcher.skillsMatch'), value: matchResult?.match_breakdown?.skills || 0 },
                { label: t('matcher.experienceMatch'), value: matchResult?.match_breakdown?.experience || 0 },
                { label: t('matcher.keywordMatch'), value: matchResult?.match_breakdown?.keywords || 0 },
                { label: t('matcher.educationMatch'), value: matchResult?.match_breakdown?.education || 0 },
              ].map((item) => (
                <Card key={item.label} className="glass-card hover:shadow-card-hover transition-all">
                  <CardContent className="p-4">
                    <p className="mb-2 text-sm text-muted-foreground">{item.label}</p>
                    <p className="mb-2 text-xl font-bold">{safeRender(item.value)}%</p>
                    <Progress value={Number(item.value) || 0} className="h-1.5" />
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Keywords */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="glass-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle className="h-5 w-5 text-success" />
                    {t('matcher.matching')} ({ensureArray(matchResult?.keyword_analysis?.matched_keywords, []).length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {ensureArray(matchResult?.keyword_analysis?.matched_keywords, []).map((kw: any, idx: number) => (
                      <Badge key={idx} variant="secondary" className="bg-success/10 text-success">{safeRender(kw)}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="glass-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <XCircle className="h-5 w-5 text-destructive" />
                    {t('matcher.missing')} ({ensureArray(matchResult?.keyword_analysis?.missing_keywords, []).length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {ensureArray(matchResult?.keyword_analysis?.missing_keywords, []).map((kw: any, idx: number) => (
                      <Badge key={idx} variant="secondary" className="bg-destructive/10 text-destructive">{safeRender(kw)}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Skill Gap */}
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{t('matcher.skillGap')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {ensureArray(matchResult?.skillGap, []).map((item: any) => (
                  <div key={item.skill || item} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{item.skill}</span>
                      <span className="text-xs text-muted-foreground">
                        {item.yours}% / {item.required}%
                      </span>
                    </div>
                    <div className="relative h-2 rounded-full bg-muted">
                      <div className="absolute inset-y-0 start-0 rounded-full bg-primary/30" style={{ width: `${item.required}%` }} />
                      <div className="absolute inset-y-0 start-0 rounded-full gradient-bg" style={{ width: `${item.yours}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="h-5 w-5 text-info" />
                  {t('matcher.recommendations')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2">
                  {ensureArray(matchResult?.recommendations, []).map((rec: any, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {i + 1}
                      </span>
                      <div>
                        <span className="font-semibold text-xs text-muted-foreground uppercase">{safeRender(rec?.section, 'SUGGESTION')}</span>
                        <p>{safeRender(rec?.suggested, typeof rec === 'string' ? rec : safeRender(rec))}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => setMatched(false)}>{t('matcher.tryAnother')}</Button>
              <Button asChild>
                <Link
                  to={isDemo ? "/register" : (selectedResumeId ? `/dashboard/resume-builder/${selectedResumeId}` : "/dashboard/resume-builder")}
                  state={matchResult && !selectedResumeId ? {
                    importedData: {
                      personal: { name: '' },
                      skills: [],
                      rawText: matchResult.extracted_text || ''
                    }
                  } : undefined}
                >
                  {t('matcher.optimize')}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </RenderErrorBoundary>
  );
};

export default JobMatcher;
