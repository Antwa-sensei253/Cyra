import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { FileText, Target, TrendingUp, ArrowRight, Edit, Download, Eye } from 'lucide-react';

const mockResumes = [
  { name: "Ahmed's Resume", company: 'Tech Corp', score: 92, status: 'Optimized', strengths: ['Strong keywords', 'Clean formatting', 'Quantified results'] },
  { name: "Sarah's Resume", company: 'Design Inc', score: 78, status: 'Good', strengths: ['Creative layout', 'Relevant skills', 'Good summary'] },
  { name: "John's Resume", company: 'Startup LLC', score: 65, status: 'Needs Work', strengths: ['Detailed experience', 'Education listed', 'Contact info complete'] },
];

const Demo = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="landing" />
      <div className="container py-10">
        <div className="mb-10 text-center">
          <h1 className="mb-2 text-3xl font-bold">CYRA Demo Dashboard</h1>
          <p className="mb-4 text-muted-foreground">Experience CYRA with sample data — no account needed</p>
          <Button asChild>
            <Link to="/dashboard">{t('hero.cta')} <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {[
            { icon: FileText, label: 'Total Resumes', value: '3' },
            { icon: Target, label: 'Avg ATS Score', value: '78%' },
            { icon: TrendingUp, label: 'Optimized', value: '1' },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-bg">
                  <stat.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Resume Cards */}
        <h2 className="mb-4 text-lg font-semibold">Sample Resumes</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mockResumes.map((resume) => (
            <Card key={resume.name} className="overflow-hidden transition-all hover:shadow-card-hover">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{resume.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{resume.company}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-2xl font-bold ${resume.score >= 85 ? 'text-success' : resume.score >= 70 ? 'text-warning' : 'text-destructive'}`}>
                    {resume.score}%
                  </span>
                  <Badge variant={resume.score >= 85 ? 'default' : 'secondary'}>{resume.status}</Badge>
                </div>
                <Progress value={resume.score} className="h-1.5" />
                <div className="space-y-1">
                  {resume.strengths.map((s) => (
                    <p key={s} className="text-xs text-muted-foreground">✓ {s}</p>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <Button variant="outline" size="sm" className="flex-1 gap-1">
                    <Edit className="h-3 w-3" /> {t('common.edit')}
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1"><Download className="h-3 w-3" /></Button>
                  <Button variant="outline" size="sm" className="gap-1"><Eye className="h-3 w-3" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Demo;
