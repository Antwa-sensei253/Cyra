import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  FileText,
  Target,
  Users,
  Edit,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';

interface SampleResume {
  id: string;
  name: string;
  role: string;
  company: string;
  score: number;
  category: 'optimized' | 'needsWork';
  statusLabel: string;
  summary: string;
  skills: string[];
  diagnostics: string[];
}

const Demo = () => {
  const { t, language } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<'all' | 'optimized' | 'needsWork'>('all');
  const [selectedSample, setSelectedSample] = useState<SampleResume | null>(null);

  const samples: SampleResume[] =
    language === 'ar'
      ? [
          {
            id: 'ahmed',
            name: 'سيرة أحمد المنصور',
            role: 'مهندس برمجيات أول',
            company: 'Tech Corp',
            score: 92,
            category: 'optimized',
            statusLabel: t('demo.statusOptimized'),
            summary:
              'خبرة 6 سنوات في تطوير تطبيقات الويب عالية الأداء باستخدام React وNode.js مع تحسين زمن الاستجابة بنسبة 38% عبر 120 ألف مستخدم نشط.',
            skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'CI/CD'],
            diagnostics: [
              'توزيع ممتاز للكلمات المفتاحية التقنية',
              'تنسيق عمود واحد نظيف قابل للقراءة الآلية',
              'إنجازات مدعومة بأرقام ونسب واضحة',
            ],
          },
          {
            id: 'sarah',
            name: 'سيرة سارة الحربي',
            role: 'مصممة منتجات رقمية',
            company: 'Design Studio',
            score: 78,
            category: 'optimized',
            statusLabel: t('demo.statusGood'),
            summary:
              'مصممة تجارب مستخدم وأنظمة تصميم لأنظمة التجارة الإلكترونية والتطبيقات المالية مع خبرة في أبحاث المستخدمين والاختبارات التفاعلية.',
            skills: ['Figma', 'Design Systems', 'UX Research', 'Prototyping'],
            diagnostics: [
              'ملخص مهني واضح ومباشر',
              'مهارات متوافقة مع الوصف الوظيفي',
              'يمكن إضافة مؤشرات قياس لأثر التصميم',
            ],
          },
          {
            id: 'khaled',
            name: 'سيرة خالد الزهراني',
            role: 'أخصائي عمليات ومشاريع',
            company: 'Growth Logistics',
            score: 64,
            category: 'needsWork',
            statusLabel: t('demo.statusNeedsWork'),
            summary:
              'متخصص في تنسيق العمليات التشغيلية وإدارة الموردين وتحسين سلاسل الإمداد اليومية داخل الشركات الناشئة.',
            skills: ['Operations', 'Supply Chain', 'Excel', 'Vendor Management'],
            diagnostics: [
              'تحتاج نقاط الخبرة إلى أفعال قيادية وإنجازات رقمية',
              'نقص في الكلمات المفتاحية الخاصة بإدارة المشاريع (Agile / KPI)',
              'بيانات التواصل والتعليم مكتملة بشكل سليم',
            ],
          },
        ]
      : [
          {
            id: 'ahmed',
            name: "Ahmed's Engineering Resume",
            role: 'Senior Software Engineer',
            company: 'Tech Corp',
            score: 92,
            category: 'optimized',
            statusLabel: t('demo.statusOptimized'),
            summary:
              '6+ years building scalable web applications with React and Node.js, reducing checkout API latency by 38% across 120K monthly active users.',
            skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'CI/CD'],
            diagnostics: [
              'Strong role-aligned technical keyword coverage',
              'Clean single-column parser-friendly layout',
              'Quantified impact metrics across recent roles',
            ],
          },
          {
            id: 'sarah',
            name: "Sarah's Product Design Resume",
            role: 'Product Designer',
            company: 'Design Studio',
            score: 78,
            category: 'optimized',
            statusLabel: t('demo.statusGood'),
            summary:
              'Product designer specializing in multi-brand design systems and fintech onboarding journeys, partnering directly with engineering squads.',
            skills: ['Figma', 'Design Systems', 'UX Research', 'Prototyping'],
            diagnostics: [
              'Clear executive summary with strong domain terms',
              'Relevant core design skills extracted cleanly',
              'Adding conversion metrics would raise ATS score',
            ],
          },
          {
            id: 'khaled',
            name: "Khaled's Operations Resume",
            role: 'Operations Specialist',
            company: 'Growth Logistics',
            score: 64,
            category: 'needsWork',
            statusLabel: t('demo.statusNeedsWork'),
            summary:
              'Operations coordinator managing daily vendor workflows, inventory tracking, and regional fulfillment schedules.',
            skills: ['Operations', 'Supply Chain', 'Excel', 'Vendor Management'],
            diagnostics: [
              'Experience bullets need measurable outcomes and action verbs',
              'Missing standard operational keywords (KPIs, SLA, Lean)',
              'Education and contact hierarchy parsed accurately',
            ],
          },
        ];

  const filteredSamples = samples.filter((item) => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  const handleDownloadSample = (sample: SampleResume) => {
    const content = [
      `${sample.name} — ${sample.role} (${sample.company})`,
      `${t('analysis.score')}: ${sample.score}% (${sample.statusLabel})`,
      '',
      sample.summary,
      '',
      `${t('builder.skills')}: ${sample.skills.join(', ')}`,
      '',
      `${t('demo.dialogHighlights')}:`,
      ...sample.diagnostics.map((d) => `- ${d}`),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sample.id}-resume-summary.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(t('demo.downloadedToast'));
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-600';
    if (score >= 70) return 'text-amber-600';
    return 'text-destructive';
  };

  const getBarColor = (score: number) => {
    if (score >= 85) return 'bg-emerald-600';
    if (score >= 70) return 'bg-amber-500';
    return 'bg-destructive';
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navbar variant="landing" />

        <main id="main-content" className="flex-1">
          {/* Editorial Demo Header */}
          <section className="border-b border-border bg-card/70 py-14 md:py-20">
            <div className="container">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto max-w-3xl text-center space-y-5"
              >
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground text-balance sm:text-5xl">
                  {t('demo.title')}
                </h1>
                <p className="mx-auto max-w-[56ch] text-base text-muted-foreground leading-relaxed text-pretty sm:text-lg">
                  {t('demo.subtitle')}
                </p>

                {/* Direct Tool Shortcuts */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      asChild
                      size="lg"
                      className="min-h-[44px] rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                    >
                      <Link to="/demo/resume-builder" className="inline-flex items-center gap-2">
                        <FileText aria-hidden="true" className="h-4 w-4" />
                        <span>{t('nav.builder')}</span>
                      </Link>
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="min-h-[44px] rounded-xl border-border bg-card px-6 text-sm font-semibold text-foreground hover:bg-slate-900 hover:text-white hover:border-slate-900"
                    >
                      <Link to="/demo/analysis" className="inline-flex items-center gap-2">
                        <Target aria-hidden="true" className="h-4 w-4" />
                        <span>{t('nav.analysis')}</span>
                      </Link>
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="min-h-[44px] rounded-xl border-border bg-card px-6 text-sm font-semibold text-foreground hover:bg-slate-900 hover:text-white hover:border-slate-900"
                    >
                      <Link to="/demo/job-matcher" className="inline-flex items-center gap-2">
                        <Users aria-hidden="true" className="h-4 w-4" />
                        <span>{t('nav.matcher')}</span>
                      </Link>
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Sample Resumes Section */}
          <section className="container py-14 md:py-20">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
                {t('demo.sampleResumes')}
              </h2>

              <div
                role="tablist"
                aria-label={t('demo.sampleResumes')}
                className="inline-flex rounded-xl border border-border bg-card p-1"
              >
                {(
                  [
                    { id: 'all', label: t('demo.filterAll') },
                    { id: 'optimized', label: t('demo.filterOptimized') },
                    { id: 'needsWork', label: t('demo.filterNeedsWork') },
                  ] as const
                ).map((tab) => {
                  const selected = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setFilter(tab.id)}
                      className={`relative min-h-[32px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected ? 'text-background' : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="demo-filter-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-lg bg-foreground shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredSamples.map((resume, idx) => (
                  <motion.article
                    key={resume.id}
                    layout
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: 0.35,
                      delay: shouldReduceMotion ? 0 : idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -4 }}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-shadow hover:border-foreground/25 hover:shadow-card"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                        <div className="flex items-center gap-3">
                          <div
                            aria-hidden="true"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground"
                          >
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-base font-bold text-foreground truncate">
                              {resume.name}
                            </h3>
                            <p className="text-xs text-muted-foreground truncate">
                              {resume.role} — {resume.company}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-display text-3xl font-extrabold tabular-nums ${getScoreColor(
                              resume.score
                            )}`}
                          >
                            {resume.score}%
                          </span>
                          <Badge
                            variant={resume.score >= 85 ? 'default' : 'secondary'}
                            className="font-semibold"
                          >
                            {resume.statusLabel}
                          </Badge>
                        </div>

                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <motion.div
                            initial={{ width: shouldReduceMotion ? `${resume.score}%` : '0%' }}
                            animate={{ width: `${resume.score}%` }}
                            transition={{
                              duration: 0.8,
                              delay: shouldReduceMotion ? 0 : 0.15 + idx * 0.08,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`h-full rounded-full ${getBarColor(resume.score)}`}
                          />
                        </div>
                      </div>

                      <ul className="mt-5 space-y-2">
                        {resume.diagnostics.map((diag, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed"
                          >
                            {resume.score >= 70 ? (
                              <CheckCircle2
                                aria-hidden="true"
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                              />
                            ) : (
                              <AlertCircle
                                aria-hidden="true"
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                              />
                            )}
                            <span>{diag}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex items-center gap-2 border-t border-border pt-4">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="flex-1 gap-1.5 rounded-lg text-foreground hover:bg-slate-900 hover:text-white hover:border-slate-900"
                      >
                        <Link to="/demo/resume-builder">
                          <Edit aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>{t('common.edit')}</span>
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSample(resume)}
                        aria-label={`${t('demo.previewBtn')} ${resume.name}`}
                        className="gap-1.5 rounded-lg text-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>{t('demo.previewBtn')}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadSample(resume)}
                        aria-label={`${t('demo.downloadBtn')} ${resume.name}`}
                        className="rounded-lg text-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Download aria-hidden="true" className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          </section>
        </main>

        {/* Interactive Sample Preview Dialog */}
        <Dialog
          open={Boolean(selectedSample)}
          onOpenChange={(open) => {
            if (!open) setSelectedSample(null);
          }}
        >
          <DialogContent className="max-w-lg rounded-2xl">
            {selectedSample && (
              <>
                <DialogHeader>
                  <DialogTitle className="font-display text-xl font-bold">
                    {selectedSample.name}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedSample.role} — {selectedSample.company} ({selectedSample.score}%)
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 pt-2">
                  <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-foreground leading-relaxed">
                    {selectedSample.summary}
                  </p>

                  <div>
                    <h4 className="mb-2 text-xs font-bold text-foreground">
                      {t('demo.dialogSkills')}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSample.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-2 text-xs font-bold text-foreground">
                      {t('demo.dialogHighlights')}
                    </h4>
                    <ul className="space-y-1.5">
                      {selectedSample.diagnostics.map((d, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-muted-foreground"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                          />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                    <Button
                      asChild
                      className="flex-1 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Link to="/demo/resume-builder">
                        <span>{t('demo.dialogOpenBuilder')}</span>
                        <ArrowUpRight aria-hidden="true" className="ms-1.5 h-4 w-4 rtl:-scale-x-100" />
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="flex-1 rounded-lg text-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Link to="/demo/analysis">{t('demo.dialogOpenAnalysis')}</Link>
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MotionConfig>
  );
};

export default Demo;
