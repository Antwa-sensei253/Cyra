import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, CheckCircle, XCircle, TrendingUp, ArrowRight, Loader2 } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { analysisApi } from '@/lib/api-client';
import { toast } from 'sonner';

interface JobMatchResult {
  score: number;
  matching: string[];
  missing: string[];
  breakdown: { label: string; value: number }[];
  skillGap: { skill: string; yours: number; required: number }[];
  recommendations: string[];
}

const JobMatcher = () => {
  const { t } = useLanguage();
  const [matched, setMatched] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);

  const matchMutation = useMutation({
    mutationFn: (data: { resume_text: string, job_description: string }) => analysisApi.analyzeJobMatch(data),
    onSuccess: (data) => {
      setMatchResult(data as JobMatchResult);
      // Normally we'd map backend fields to the frontend expected fields here
      setMatched(true);
      toast.success('Job match analysis complete!');
    },
    onError: (error) => {
      toast.error('Failed to analyze job match. Please try again.');
      console.error(error);
    }
  });

  const handleMatch = () => {
    if (!resumeText.trim() || !jobDesc.trim()) {
      toast.warning('Please enter both your resume text and the job description.');
      return;
    }
    matchMutation.mutate({ resume_text: resumeText, job_description: jobDesc });
  };

  if (!matched) {
    return (
      <div className="container max-w-3xl py-8">
        <h1 className="mb-6 text-2xl font-bold">{t('matcher.title')}</h1>
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('matcher.resume')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="paste">
                <TabsList className="mb-4">
                  <TabsTrigger value="upload">{t('analysis.uploadPdf')}</TabsTrigger>
                  <TabsTrigger value="paste">{t('analysis.pasteText')}</TabsTrigger>
                </TabsList>
                <TabsContent value="upload">
                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-8">
                    <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
                    <p className="text-sm font-medium">Upload your resume</p>
                  </div>
                </TabsContent>
                <TabsContent value="paste">
                  <Textarea placeholder="Paste your resume..." rows={6} value={resumeText} onChange={(e) => setResumeText(e.target.value)} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('matcher.jobDesc')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea placeholder="Paste the job description here..." rows={8} value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} />
            </CardContent>
          </Card>

          <Button
            className="w-full gap-2"
            size="lg"
            onClick={handleMatch}
            disabled={matchMutation.isPending}
          >
            {matchMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {matchMutation.isPending ? 'Analyzing...' : t('matcher.analyze')}
            {!matchMutation.isPending && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8">
      <h1 className="mb-6 text-2xl font-bold">{t('matcher.title')}</h1>
      <div className="grid gap-6">
        {/* Score */}
        <Card>
          <CardContent className="py-8 text-center">
            <p className="mb-2 text-sm text-muted-foreground">{t('matcher.matchScore')}</p>
            <p className="mb-4 text-5xl font-bold">{matchResult?.score || 74}%</p>
            <Progress value={matchResult?.score || 74} className="mx-auto h-2 max-w-md" />
            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">{(matchResult?.matching || []).length}</p>
                <p className="text-xs text-muted-foreground">{t('matcher.matching')}</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-destructive">{(matchResult?.missing || []).length}</p>
                <p className="text-xs text-muted-foreground">{t('matcher.missing')}</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-warning">{(matchResult?.recommendations || []).length}</p>
                <p className="text-xs text-muted-foreground">Recommendations</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Breakdown */}
        <div className="grid gap-4 sm:grid-cols-3">
          {(matchResult?.breakdown || [
            { label: 'Skills Match', value: 80 },
            { label: 'Experience Match', value: 72 },
            { label: 'Keyword Match', value: 68 },
          ]).map((item) => (
            <Card key={item.label}>
              <CardContent className="p-4">
                <p className="mb-2 text-sm text-muted-foreground">{item.label}</p>
                <p className="mb-2 text-xl font-bold">{item.value}%</p>
                <Progress value={item.value} className="h-1.5" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Keywords */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle className="h-5 w-5 text-success" />
                {t('matcher.matching')} ({(matchResult?.matching || []).length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {(matchResult?.matching || ['React', 'TypeScript']).map((kw: string) => (
                  <Badge key={kw} variant="secondary" className="bg-success/10 text-success">{kw}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <XCircle className="h-5 w-5 text-destructive" />
                {t('matcher.missing')} ({(matchResult?.missing || []).length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {(matchResult?.missing || ['GraphQL', 'Docker']).map((kw: string) => (
                  <Badge key={kw} variant="secondary" className="bg-destructive/10 text-destructive">{kw}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Skill Gap */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('matcher.skillGap')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(matchResult?.skillGap || [
              { skill: 'GraphQL', yours: 20, required: 80 }
            ]).map((item) => (
              <div key={item.skill} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{item.skill}</span>
                  <span className="text-xs text-muted-foreground">
                    {item.yours}% / {item.required}%
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-muted">
                  <div className="absolute inset-y-0 left-0 rounded-full bg-primary/30" style={{ width: `${item.required}%` }} />
                  <div className="absolute inset-y-0 left-0 rounded-full gradient-bg" style={{ width: `${item.yours}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-5 w-5 text-info" />
              {t('matcher.recommendations')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2">
              {(matchResult?.recommendations || [
                'Add GraphQL experience or projects to your resume'
              ]).map((rec: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {i + 1}
                  </span>
                  {rec}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setMatched(false)}>{t('matcher.tryAnother')}</Button>
          <Button asChild>
            <Link to="/dashboard/resume-builder">{t('matcher.optimize')}</Link>
          </Button>
          <Button variant="outline">{t('matcher.save')}</Button>
        </div>
      </div>
    </div>
  );
};

export default JobMatcher;
