import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText, CheckCircle, XCircle, AlertTriangle, Copy, ArrowRight, Loader2, File } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { analysisApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Navbar } from '@/components/Navbar';

interface AnalysisResult {
  score: number;
  level: string;
  breakdown: { label: string; value: number }[];
  strengths: string[];
  issues: string[];
  suggestions: { priority: string; text: string; suggestion: string }[];
}

interface AnalysisProps {
  isDemo?: boolean;
}

const Analysis = ({ isDemo = false }: AnalysisProps) => {
  const { t } = useLanguage();
  const [analyzed, setAnalyzed] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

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

      const mappedResult: AnalysisResult = {
        score: isNaN(parsedScore) ? 0 : parsedScore,
        level: data.rating_level || data.level || 'Unknown',
        breakdown,
        strengths,
        issues,
        suggestions
      };

      setAnalysisResult(mappedResult);
      setAnalyzed(true);
      toast.success('Resume analyzed successfully!');
    },
    onError: (error) => {
      toast.error('Failed to analyze resume. Please try again.');
      console.error(error);
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleAnalyze = () => {
    if (isDemo) {
      setAnalysisResult({
        score: 82,
        level: 'Good',
        breakdown: [
          { label: 'Keyword Match', value: 78 },
          { label: 'Formatting', value: 90 },
          { label: 'Content Quality', value: 75 }
        ],
        strengths: [
          'Strong action verbs used throughout',
          'Clear section organization'
        ],
        issues: [
          'Missing relevant keywords for target role'
        ],
        suggestions: [
          { priority: 'High', text: 'Add industry-specific keywords', suggestion: 'Include keywords like "agile", "CI/CD", "microservices" in your experience section.' }
        ]
      });
      setAnalyzed(true);
      toast.success('Demo resume analyzed successfully!');
      return;
    }

    if (!resumeFile) {
      toast.warning('Please upload your resume PDF to analyze.');
      return;
    }
    const formData = new FormData();
    formData.append('resume_file', resumeFile);
    formData.append('analysis_type', 'enhanced'); // Using enhanced analysis mode as default
    analyzeMutation.mutate(formData);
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
            <Card>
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
                  {!resumeFile ? (
                    <>
                      <Upload className="mb-4 h-10 w-10 text-muted-foreground" />
                      <p className="mb-2 text-base font-semibold">Drag & drop your resume PDF</p>
                      <p className="text-sm text-muted-foreground">or click to browse your files</p>
                    </>
                  ) : (
                    <>
                      <File className="mb-4 h-10 w-10 text-primary" />
                      <p className="mb-2 text-base font-semibold text-primary">{resumeFile.name}</p>
                      <p className="text-sm text-muted-foreground">{(resumeFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      <p className="mt-4 text-xs text-muted-foreground underline">Click to choose a different file</p>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('analysis.howItWorks')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {['Content Parsing', 'Keyword Analysis', 'Scoring', 'Recommendations'].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full gradient-bg text-xs font-bold text-primary-foreground">
                        {i + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{step}</p>
                        <p className="text-xs text-muted-foreground">
                          {['Extract resume data', 'Compare keywords', 'Calculate compatibility', 'Generate suggestions'][i]}
                        </p>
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
              {analyzeMutation.isPending ? 'Analyzing...' : t('analysis.analyze')}
              {!analyzeMutation.isPending && <ArrowRight className="h-4 w-4" />}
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
          <Card className="text-center">
            <CardContent className="py-8">
              <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-primary">
                <span className="text-3xl font-bold">{analysisResult?.score || 0}%</span>
              </div>
              <p className="text-lg font-semibold">{analysisResult?.level || 'Good'}</p>
              <p className="text-sm text-muted-foreground">Your resume has good ATS compatibility</p>
            </CardContent>
          </Card>

          {/* Breakdown */}
          <div className="grid gap-4 sm:grid-cols-3">
            {(analysisResult?.breakdown || []).map((item) => (
              <Card key={item.label}>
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
            <Card>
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
            <Card>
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
          <Card>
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
                    <button className="absolute right-2 top-2 text-muted-foreground hover:text-foreground">
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setAnalyzed(false)}>{t('analysis.another')}</Button>
            <Button asChild>
              <Link to={isDemo ? "/register" : "/dashboard/resume-builder"}>{t('analysis.improve')}</Link>
            </Button>
            <Button variant="outline">{t('analysis.download')}</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
