import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText, CheckCircle, XCircle, AlertTriangle, Copy, ArrowRight, Loader2, File as FileIcon, BookOpen } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { analysisApi, aiApi, resumeApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Navbar } from '@/components/Navbar';

interface AnalysisResult {
  score: number;
  level: string;
  breakdown: { label: string; value: number }[];
  strengths: string[];
  issues: string[];
  suggestions: { priority: string; text: string; suggestion: string }[];
  predictedField?: string;
  courses?: { title: string; url: string }[];
  name?: string;
  skills?: string[];
  extractedText?: string;
}

interface AnalysisProps {
  isDemo?: boolean;
}

const Analysis = ({ isDemo = false }: AnalysisProps) => {
  const { t, language } = useLanguage();
  const [analyzed, setAnalyzed] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const queryClient = useQueryClient();

  const { data: resumesData } = useQuery({
    queryKey: ['resumes'],
    queryFn: resumeApi.getAll,
    enabled: !isDemo,
  });
  const resumes = Array.isArray(resumesData) ? resumesData : (resumesData?.resumes || resumesData?.results || []);

  const updateResumeDateMutation = useMutation({
    mutationFn: ({ id, date }: { id: string | number, date: string }) => resumeApi.update(id, { ats_analysis_date: date }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] })
  });

  const analyzeMutation = useMutation({
    mutationFn: (data: FormData) => analysisApi.analyzeAts(data),
    onSuccess: (data: any) => {
      // Map backend response to frontend format
      const breakdown = [];
      if (data.section_scores) {
        if (data.section_scores.structure !== undefined) breakdown.push({ label: 'Structure', value: data.section_scores.structure });
        if (data.section_scores.keywords !== undefined) breakdown.push({ label: 'Keywords', value: data.section_scores.keywords });
        if (data.section_scores.formatting !== undefined) breakdown.push({ label: 'Formatting', value: data.section_scores.formatting });
        if (data.section_scores.content !== undefined) breakdown.push({ label: 'Content', value: data.section_scores.content });
      }

      const issues: string[] = [];
      if (data.issues_found) {
        Object.values(data.issues_found).forEach((categoryIssues: any) => {
          if (Array.isArray(categoryIssues)) {
            categoryIssues.forEach((issue: any) => {
              if (issue && issue.message) issues.push(issue.message);
            });
          }
        });
      }

      const suggestions = (data.improvement_suggestions || []).map((s: any) => ({
        priority: s.priority ? s.priority.charAt(0).toUpperCase() + s.priority.slice(1) : 'Medium',
        text: s.section || 'General',
        suggestion: s.message
      }));

      const strengths: string[] = [];
      if (data.general_feedback) {
        strengths.push(data.general_feedback);
      }

      const rawScore = data.ats_score !== undefined ? data.ats_score : data.score;
      const parsedScore = typeof rawScore === 'string' ? parseInt(rawScore, 10) : (typeof rawScore === 'number' ? rawScore : 0);
      const predictedField = data.predicted_field || null;

      const processResult = async () => {
        let courses: { title: string; url: string }[] = [];
        if (predictedField) {
          try {
            const courseRes = await aiApi.getCourseRecommendations({ field: predictedField, limit: 3 });
            if (courseRes && courseRes.courses) {
              courses = courseRes.courses;
            }
          } catch (e) {
            console.error('Failed to fetch course recommendations:', e);
          }
        }

        const mappedResult: AnalysisResult = {
          score: isNaN(parsedScore) ? 0 : parsedScore,
          level: data.rating_level || data.level || 'Unknown',
          breakdown,
          strengths,
          issues,
          suggestions,
          predictedField,
          courses,
          name: data.name || '',
          skills: data.skills || [],
          extractedText: data.extracted_text || ''
        };

        setAnalysisResult(mappedResult);
        setAnalyzed(true);
        toast.success('Resume analyzed successfully!');
        if (selectedResumeId && !isDemo) {
          updateResumeDateMutation.mutate({ id: selectedResumeId, date: new Date().toISOString() });
        }
      };

      processResult();
    },
    onError: (error) => {
      toast.error('Failed to analyze resume. Please try again.');
      console.error(error);
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setResumeFile(e.target.files[0]);
      setSelectedResumeId('');
    }
  };

  const handleAnalyze = () => {
    if (isDemo) {
      setAnalysisResult(
        language === 'ar'
          ? {
              score: 82,
              level: t('demo.statusGood'),
              breakdown: [
                { label: t('matcher.keywordMatch'), value: 78 },
                { label: t('landing.preview.formatting'), value: 90 },
                { label: t('landing.preview.impact'), value: 75 },
              ],
              strengths: [
                'استخدام أفعال قيادية واضحة في وصف الخبرات',
                'تنظيم منطقي وواضح لأقسام السيرة الذاتية',
              ],
              issues: ['نقص في بعض الكلمات المفتاحية للوظيفة المستهدفة'],
              suggestions: [
                {
                  priority: 'High',
                  text: 'إضافة كلمات مفتاحية متخصصة بالمجال',
                  suggestion:
                    'أضف مصطلحات مثل "Agile" و"CI/CD" و"Microservices" ضمن قسم الخبرة العملية.',
                },
              ],
              predictedField: 'تطوير الويب',
              courses: [
                {
                  title: 'The Complete Full-Stack Web Development Bootcamp',
                  url: 'https://www.udemy.com/course/the-complete-web-development-bootcamp/',
                },
                {
                  title: 'Advanced React and GraphQL',
                  url: 'https://advancedreact.com/',
                },
              ],
            }
          : {
              score: 82,
              level: t('demo.statusGood'),
              breakdown: [
                { label: 'Keyword Match', value: 78 },
                { label: 'Formatting', value: 90 },
                { label: 'Content Quality', value: 75 },
              ],
              strengths: [
                'Strong action verbs used throughout',
                'Clear section organization',
              ],
              issues: ['Missing relevant keywords for target role'],
              suggestions: [
                {
                  priority: 'High',
                  text: 'Add industry-specific keywords',
                  suggestion:
                    'Include keywords like "agile", "CI/CD", "microservices" in your experience section.',
                },
              ],
              predictedField: 'Web Development',
              courses: [
                {
                  title: 'The Complete Full-Stack Web Development Bootcamp',
                  url: 'https://www.udemy.com/course/the-complete-web-development-bootcamp/',
                },
                {
                  title: 'Advanced React and GraphQL',
                  url: 'https://advancedreact.com/',
                },
              ],
            }
      );
      setAnalyzed(true);
      toast.success(t('analysis.title'));
      return;
    }

    if (!resumeFile && !selectedResumeId) {
      toast.warning('Please upload your resume PDF or select an existing one to analyze.');
      return;
    }

    const runAnalysis = async () => {
      const formData = new FormData();
      if (resumeFile) {
        formData.append('resume_file', resumeFile);
      } else if (selectedResumeId) {
        formData.append('resume_id', selectedResumeId);
      }
      formData.append('analysis_type', 'enhanced'); // Using enhanced analysis mode as default
      analyzeMutation.mutate(formData);
    };

    runAnalysis();
  };

  const getPriorityColor = (p: string) => {
    if (p === 'High') return 'destructive';
    if (p === 'Medium') return 'default';
    return 'secondary';
  };

  if (!analyzed) {
    return (
      <div className="min-h-screen bg-background">
        {isDemo && <Navbar variant="landing" />}
        <div className="container max-w-3xl py-8">
          <h1 className="mb-6 text-2xl font-bold">{t('analysis.title')}</h1>
          <div className="grid gap-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base">{t('analysis.upload')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 sm:p-12 relative hover:bg-muted/50 transition-colors">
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
                <CardTitle className="text-base">{t('analysis.howItWorks')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { title: t('analysis.step1'), desc: t('analysis.step1Desc') },
                    { title: t('analysis.step2'), desc: t('analysis.step2Desc') },
                    { title: t('analysis.step3'), desc: t('analysis.step3Desc') },
                    { title: t('analysis.step4'), desc: t('analysis.step4Desc') },
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full gradient-bg text-xs font-bold text-primary-foreground">
                        {i + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{step.title}</p>
                        <p className="text-xs text-muted-foreground">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Button
              className="w-full gap-2"
              size="lg"
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending}
            >
              {analyzeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {analyzeMutation.isPending ? t('analysis.analyzing') : t('analysis.analyze')}
              {!analyzeMutation.isPending && <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {isDemo && <Navbar variant="landing" />}
      <div className="container max-w-4xl py-8">
        <h1 className="mb-6 text-2xl font-bold">{t('analysis.title')}</h1>
        <div className="grid gap-6">
          {/* Score */}
          <Card className="glass-card text-center">
            <CardContent className="py-8">
              <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-primary">
                <span className="text-3xl font-bold">{analysisResult?.score || 0}%</span>
              </div>
              <p className="text-lg font-semibold">{analysisResult?.level || t('demo.statusGood')}</p>
              <p className="text-sm text-muted-foreground">{t('analysis.compatSummary')}</p>
            </CardContent>
          </Card>

          {/* Breakdown */}
          <div className="grid gap-4 sm:grid-cols-3">
            {(analysisResult?.breakdown || []).map((item) => (
              <Card key={item.label} className="glass-card hover:shadow-card-hover transition-all">
                <CardContent className="p-4">
                  <p className="mb-2 text-sm text-muted-foreground">{item.label}</p>
                  <p className="mb-2 text-xl font-bold">{item.value}%</p>
                  <Progress value={item.value} className="h-1.5" />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Strengths & Issues */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle className="h-5 w-5 text-success" />
                  {t('analysis.strengths')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {(analysisResult?.strengths || []).map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <XCircle className="h-5 w-5 text-destructive" />
                  {t('analysis.issues')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {(analysisResult?.issues || []).map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Suggestions */}
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-5 w-5 text-warning" />
                {t('analysis.suggestions')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(analysisResult?.suggestions || []).map((s, i: number) => (
                <div key={i} className="rounded-lg border border-border bg-muted/30 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge variant={getPriorityColor(s.priority) as 'default' | 'destructive' | 'secondary' | 'outline'}>{s.priority}</Badge>
                    <span className="text-sm font-medium">{s.text}</span>
                  </div>
                  <div className="relative rounded-md bg-card p-3 font-mono text-xs text-muted-foreground">
                    {s.suggestion}
                    <button className="absolute end-2 top-2 text-muted-foreground hover:text-foreground">
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Courses */}
          {analysisResult?.courses && analysisResult.courses.length > 0 && (
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <BookOpen className="h-5 w-5 text-primary" />
                  {t('analysis.coursesTitle')}
                  {analysisResult.predictedField && (
                    <span className="text-muted-foreground text-sm font-normal ms-1">
                      {t('analysis.coursesFor')} {analysisResult.predictedField}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analysisResult.courses.map((course, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border border-border bg-muted/30 p-4 hover:bg-muted/50 transition-colors gap-3">
                    <span className="text-sm font-medium">{course.title}</span>
                    <Button variant="outline" size="sm" asChild className="shrink-0">
                      <a href={course.url} target="_blank" rel="noopener noreferrer">{t('analysis.viewCourse')}</a>
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setAnalyzed(false)}>{t('analysis.another')}</Button>
            <Button asChild>
              <Link
                to={isDemo ? "/register" : (selectedResumeId ? `/dashboard/resume-builder/${selectedResumeId}` : "/dashboard/resume-builder")}
                state={analysisResult && !selectedResumeId ? {
                  importedData: {
                    personal: { name: analysisResult.name || '' },
                    skills: analysisResult.skills || [],
                    rawText: analysisResult.extractedText || ''
                  }
                } : undefined}
              >
                {t('analysis.improve')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
