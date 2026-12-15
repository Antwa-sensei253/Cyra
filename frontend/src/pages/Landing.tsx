import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Navbar } from '@/components/Navbar';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import heroBg from '@/assets/hero-bg.jpg';
import {
  Target,
  Sparkles,
  Users,
  Download,
  CheckCircle2,
  FileText,
  Globe,
  ArrowUpRight,
} from 'lucide-react';
import {
  animate,
  motion,
  MotionConfig,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

const heroContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

function AnimatedAtsScore({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const shouldReduceMotion = useReducedMotion();
  const [val, setVal] = useState(shouldReduceMotion ? target : 0);

  useEffect(() => {
    if (!inView) return;
    if (shouldReduceMotion) {
      setVal(target);
      return;
    }
    const controls = animate(0, target, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, target, shouldReduceMotion]);

  return (
    <span
      ref={ref}
      className="hidden sm:inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-bold tabular-nums text-emerald-700"
    >
      {val} / 100
    </span>
  );
}

const Landing = () => {
  const { t, direction } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  const headlineWords = t('landing.hero.headline').split(' ');

  const launchpadTools = [
    {
      to: '/demo/resume-builder',
      icon: FileText,
      label: t('nav.builder'),
    },
    {
      to: '/demo/analysis',
      icon: Target,
      label: t('nav.analysis'),
    },
    {
      to: '/demo/job-matcher',
      icon: Users,
      label: t('nav.matcher'),
    },
  ];

  const parserFormats = [
    'Greenhouse',
    'Lever',
    'Workday',
    'Taleo',
    'PDF A4',
    'Arabic RTL',
  ];

  const whyPoints = [
    t('why.1'),
    t('why.2'),
    t('why.3'),
    t('why.4'),
    t('why.5'),
    t('why.6'),
  ];

  const atsMetrics = [
    {
      label: t('landing.preview.keywordsMatched'),
      value: 94,
      color: 'bg-emerald-600',
    },
    {
      label: t('landing.preview.formatting'),
      value: 100,
      color: 'bg-primary',
    },
    {
      label: t('landing.preview.impact'),
      value: 88,
      color: 'bg-foreground',
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navbar variant="landing" />

        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {/* Sculptural Full-Bleed Architectural Hero */}
          <section
            ref={heroRef}
            className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden border-b border-border bg-[#F4F7FC]"
          >
            {/* Bespoke Background Image with Entrance Settle & Scroll Parallax */}
            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { scale: 1.07, opacity: 0.7 }}
              animate={{ scale: 1.02, opacity: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              style={shouldReduceMotion ? undefined : { y: bgY, scale: bgScale }}
              className="pointer-events-none absolute inset-0 z-0"
            >
              <img
                src={heroBg}
                alt=""
                fetchPriority="high"
                className="h-full w-full object-cover object-center select-none"
              />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_65%_at_50%_45%,rgba(255,255,255,0.72)_0%,rgba(244,247,252,0.24)_70%,transparent_100%)]" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background to-transparent" />
            </motion.div>

            <div className="container relative z-10 py-16 md:py-24">
              <motion.div
                variants={heroContainer}
                initial="hidden"
                animate="show"
                className="mx-auto max-w-4xl text-center"
              >
                {/* Kicker */}
                <motion.div variants={heroItem} className="mb-7 flex justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/85 px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-primary animate-pulse"
                    />
                    <span>{t('landing.hero.kicker')}</span>
                  </span>
                </motion.div>

                {/* Word-by-Word Blur-Fade Monumental Headline */}
                <h1
                  className={`mx-auto font-display font-extrabold text-slate-950 text-balance ${
                    direction === 'rtl'
                      ? 'max-w-3xl text-[clamp(2.4rem,1.5rem+4vw,4.35rem)] leading-[1.2] tracking-normal'
                      : 'max-w-4xl text-[clamp(2.75rem,1.55rem+4.6vw,4.9rem)] leading-[1.03] tracking-[-0.035em]'
                  }`}
                >
                  {headlineWords.map((word, idx) => (
                    <motion.span
                      key={`${word}-${idx}`}
                      initial={
                        shouldReduceMotion
                          ? false
                          : { opacity: 0, y: 18, filter: 'blur(6px)' }
                      }
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{
                        duration: 0.48,
                        delay: shouldReduceMotion ? 0 : 0.08 + idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="inline-block me-[0.26em] last:me-0"
                    >
                      {word}
                    </motion.span>
                  ))}
                </h1>

                {/* Subtitle */}
                <motion.p
                  variants={heroItem}
                  className="mx-auto mt-6 max-w-[54ch] text-base font-medium text-slate-600 leading-relaxed text-pretty sm:text-lg md:text-xl"
                >
                  {t('hero.description')}
                </motion.p>

                {/* Primary & Secondary Action Buttons */}
                <motion.div
                  variants={heroItem}
                  className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
                >
                  <motion.div
                    whileHover={{ y: -2, scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  >
                    <Button
                      asChild
                      size="lg"
                      className="group relative min-h-[50px] overflow-hidden rounded-xl bg-[#0B63CE] px-8 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(11,99,206,0.45)] transition-all duration-200 hover:bg-[#0952AE] hover:text-white hover:shadow-[0_18px_36px_-8px_rgba(11,99,206,0.55)]"
                    >
                      <Link to="/dashboard">
                        <span className="relative z-10">{t('hero.cta')}</span>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                        />
                      </Link>
                    </Button>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -2, scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  >
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="min-h-[50px] rounded-xl border-slate-300 bg-white/90 px-8 text-sm font-semibold text-slate-900 shadow-sm backdrop-blur-md transition-all duration-200 hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                    >
                      <Link to="/demo">{t('hero.demo')}</Link>
                    </Button>
                  </motion.div>
                </motion.div>

                {/* Floating Interactive Tool Dock with Shared Glide Highlight */}
                <motion.div variants={heroItem} className="mt-10 flex justify-center">
                  <nav
                    aria-label={t('nav.features')}
                    onMouseLeave={() => setHoveredTool(null)}
                    className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-slate-200/90 bg-white/85 p-1.5 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.12)] backdrop-blur-md"
                  >
                    {launchpadTools.map((tool) => {
                      const isHovered = hoveredTool === tool.to;
                      return (
                        <Link
                          key={tool.to}
                          to={tool.to}
                          onMouseEnter={() => setHoveredTool(tool.to)}
                          onFocus={() => setHoveredTool(tool.to)}
                          onBlur={() => setHoveredTool(null)}
                          className={`group relative inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                            isHovered ? 'text-white' : 'text-slate-700'
                          }`}
                        >
                          {isHovered && (
                            <motion.span
                              layoutId="hero-dock-pill"
                              transition={{
                                type: 'spring',
                                stiffness: 440,
                                damping: 32,
                              }}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-xl bg-slate-900"
                            />
                          )}
                          <tool.icon
                            aria-hidden="true"
                            className={`relative z-10 h-3.5 w-3.5 transition-colors ${
                              isHovered ? 'text-sky-300' : 'text-primary'
                            }`}
                          />
                          <span className="relative z-10">{tool.label}</span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className={`relative z-10 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5 ${
                              isHovered ? 'opacity-100' : 'opacity-55'
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </nav>
                </motion.div>

                {/* Trust & Staggered Parser Compatibility Badges */}
                <motion.div
                  variants={heroItem}
                  className="mt-8 flex flex-col items-center gap-4 text-xs text-slate-600"
                >
                  <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 font-medium">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-4 w-4 text-emerald-600 shrink-0"
                      />
                      {t('hero.social1')}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-4 w-4 text-emerald-600 shrink-0"
                      />
                      {t('hero.social2')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    {parserFormats.map((item, idx) => (
                      <motion.span
                        key={item}
                        initial={
                          shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }
                        }
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                          delay: shouldReduceMotion ? 0 : 0.45 + idx * 0.05,
                          duration: 0.3,
                        }}
                        whileHover={{ y: -2 }}
                        className="rounded-md border border-slate-200/90 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-600 backdrop-blur-sm transition-shadow hover:shadow-sm"
                      >
                        {item}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </section>

          {/* Animated Capabilities Bento Grid */}
          <section id="features" className="py-20 md:py-24">
            <div className="container">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-2xl mb-12"
              >
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground text-balance sm:text-4xl">
                  {t('features.title')}
                </h2>
                <p className="mt-3 text-base text-muted-foreground leading-relaxed text-pretty sm:text-lg">
                  {t('landing.bento.subtitle')}
                </p>
              </motion.div>

              <div className="grid gap-5 lg:grid-cols-12">
                {/* Card 1: ATS Analysis with Animated Bars & Counter */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -3 }}
                  className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-border bg-card p-7 transition-shadow hover:shadow-card"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground mb-4"
                      >
                        <Target className="h-4 w-4" />
                      </div>
                      <h3 className="font-display text-xl font-bold tracking-tight text-foreground">
                        {t('features.ats')}
                      </h3>
                      <p className="mt-2 max-w-md text-sm text-muted-foreground leading-relaxed">
                        {t('features.atsDesc')}
                      </p>
                    </div>
                    <AnimatedAtsScore target={94} />
                  </div>

                  <div className="mt-7 rounded-xl border border-border bg-muted/30 p-4 space-y-3">
                    {atsMetrics.map((metric, idx) => (
                      <div key={metric.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <span className="text-foreground/85">{metric.label}</span>
                          <span className="tabular-nums font-semibold text-foreground">
                            {metric.value}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/80">
                          <motion.div
                            initial={{
                              width: shouldReduceMotion ? `${metric.value}%` : '0%',
                            }}
                            whileInView={{ width: `${metric.value}%` }}
                            viewport={{ once: true, amount: 0.5 }}
                            transition={{
                              duration: 0.85,
                              delay: shouldReduceMotion ? 0 : 0.1 + idx * 0.1,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`h-full rounded-full ${metric.color}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Card 2: AI Enhancement */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -3 }}
                  className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-border bg-card p-7 transition-shadow hover:shadow-card"
                >
                  <div>
                    <div
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground mb-4"
                    >
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-foreground">
                      {t('features.ai')}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                      {t('features.aiDesc')}
                    </p>
                  </div>

                  <div className="mt-7 space-y-2.5">
                    <div className="rounded-lg border border-border bg-muted/40 p-3">
                      <span className="inline-block text-[11px] font-semibold text-muted-foreground mb-1">
                        {t('landing.bento.before')}
                      </span>
                      <p className="text-xs text-muted-foreground line-through decoration-muted-foreground/50">
                        {t('landing.preview.bulletBefore')}
                      </p>
                    </div>
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 0.45, delay: 0.2 }}
                      className="rounded-lg border border-primary/30 bg-primary/[0.04] p-3"
                    >
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary mb-1">
                        <Sparkles aria-hidden="true" className="h-3 w-3" />
                        {t('landing.bento.after')}
                      </span>
                      <p className="text-xs font-medium text-foreground leading-relaxed">
                        {t('landing.preview.bulletAfter')}
                      </p>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Card 3: Job Matching */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -3 }}
                  className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-border bg-card p-7 transition-shadow hover:shadow-card"
                >
                  <div>
                    <div
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground mb-4"
                    >
                      <Users className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-foreground">
                      {t('features.match')}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                      {t('features.matchDesc')}
                    </p>
                  </div>

                  <div className="mt-7 rounded-xl border border-border bg-muted/30 p-4">
                    <div className="flex items-center justify-between border-b border-border pb-2.5 mb-3">
                      <span className="text-xs font-semibold text-foreground">
                        {t('landing.preview.targetRole')}
                      </span>
                      <span className="text-xs font-bold tabular-nums text-primary">
                        89%
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['React', 'TypeScript', 'REST APIs', 'CI/CD'].map((tag, idx) => (
                        <motion.span
                          key={tag}
                          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.85 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{
                            delay: shouldReduceMotion ? 0 : 0.12 + idx * 0.06,
                            type: 'spring',
                            stiffness: 380,
                            damping: 24,
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                        >
                          <CheckCircle2 aria-hidden="true" className="h-3 w-3" />
                          {tag}
                        </motion.span>
                      ))}
                      <span className="inline-flex items-center rounded-md border border-dashed border-amber-500/50 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                        + {t('landing.preview.missingSkill')}
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Card 4: Export & Bilingual Support */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -3 }}
                  className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-border bg-card p-7 transition-shadow hover:shadow-card"
                >
                  <div>
                    <div
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground mb-4"
                    >
                      <Download className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-foreground">
                      {t('features.export')}
                    </h3>
                    <p className="mt-2 max-w-lg text-sm text-muted-foreground leading-relaxed">
                      {t('features.exportDesc')}
                    </p>
                  </div>

                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3.5 transition-colors hover:bg-muted/60">
                      <div
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card border border-border text-foreground"
                      >
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">
                          {t('landing.bento.exportReady')}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {t('landing.preview.formattingVal')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3.5 transition-colors hover:bg-muted/60">
                      <div
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card border border-border text-foreground"
                      >
                        <Globe className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">
                          {t('landing.bento.bilingual')}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          LTR &amp; RTL layout parity
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Why Choose CYRA */}
          <section className="border-t border-border bg-muted/30 py-20 md:py-24">
            <div className="container">
              <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45 }}
                  className="lg:col-span-4 space-y-4"
                >
                  <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground text-balance sm:text-4xl">
                    {t('why.title')}
                  </h2>
                  <p className="text-base text-muted-foreground leading-relaxed text-pretty">
                    {t('why.description')}
                  </p>
                  <div className="pt-2">
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-lg bg-card font-semibold text-foreground hover:bg-slate-900 hover:text-white hover:border-slate-900"
                    >
                      <Link to="/features">{t('landing.why.exploreFeatures')}</Link>
                    </Button>
                  </div>
                </motion.div>

                <ul className="lg:col-span-8 overflow-hidden rounded-2xl border border-border bg-card grid sm:grid-cols-2">
                  {whyPoints.map((point, i) => (
                    <motion.li
                      key={i}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.35,
                        delay: shouldReduceMotion ? 0 : i * 0.05,
                      }}
                      className={`flex items-center gap-3.5 p-6 border-border transition-colors hover:bg-muted/35 ${
                        i % 2 === 0 ? 'sm:border-e' : ''
                      } ${
                        i < 4
                          ? 'border-b'
                          : i === 4
                            ? 'border-b sm:border-b-0'
                            : ''
                      }`}
                    >
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-4 w-4 text-primary shrink-0"
                      />
                      <span className="text-sm font-semibold text-foreground leading-snug">
                        {point}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Closing CTA */}
          <section className="py-16 md:py-24">
            <div className="container">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] px-6 py-14 text-center text-white sm:px-12 md:py-20"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_40%,transparent_100%)]"
                />
                <div className="relative z-10 mx-auto max-w-2xl space-y-6">
                  <h2 className="font-display text-3xl font-extrabold tracking-tight text-white text-balance sm:text-4xl">
                    {t('cta.title')}
                  </h2>
                  <p className="text-base text-slate-300 leading-relaxed text-pretty sm:text-lg">
                    {t('cta.description')}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        asChild
                        size="lg"
                        className="min-h-[46px] rounded-lg bg-white px-7 text-sm font-semibold text-slate-950 hover:bg-slate-100 hover:text-slate-950"
                      >
                        <Link to="/dashboard">{t('cta.button')}</Link>
                      </Button>
                    </motion.div>
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        asChild
                        size="lg"
                        variant="outline"
                        className="min-h-[46px] rounded-lg border-slate-700 bg-transparent px-7 text-sm font-semibold text-white hover:bg-white hover:text-slate-950 hover:border-white"
                      >
                        <Link to="/demo">{t('landing.cta.demoBtn')}</Link>
                      </Button>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-border bg-card py-14">
          <div className="container">
            <div className="grid gap-10 md:grid-cols-4">
              <div className="space-y-3">
                <Link to="/" className="inline-flex items-center rounded-md py-1 transition-opacity hover:opacity-85">
                  <BrandLogo className="h-8" />
                </Link>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                  {t('footer.description')}
                </p>
              </div>
              <div>
                <h3 className="mb-4 text-xs font-bold text-foreground">
                  {t('footer.product')}
                </h3>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <Link
                      to="/dashboard/resume-builder"
                      className="hover:text-foreground transition-colors"
                    >
                      {t('nav.builder')}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/dashboard/analysis"
                      className="hover:text-foreground transition-colors"
                    >
                      {t('nav.analysis')}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/dashboard/job-matcher"
                      className="hover:text-foreground transition-colors"
                    >
                      {t('nav.matcher')}
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="mb-4 text-xs font-bold text-foreground">
                  {t('footer.company')}
                </h3>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <Link
                      to="/features"
                      className="hover:text-foreground transition-colors"
                    >
                      {t('nav.features')}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/demo"
                      className="hover:text-foreground transition-colors"
                    >
                      {t('nav.demo')}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="hover:text-foreground transition-colors"
                    >
                      {t('auth.registerLink')}
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="mb-4 text-xs font-bold text-foreground">
                  {t('footer.legal')}
                </h3>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <Link
                      to="/login"
                      className="hover:text-foreground transition-colors"
                    >
                      {t('nav.signin')}
                    </Link>
                  </li>
                  <li>
                    <span className="text-muted-foreground/75">
                      {t('footer.privacy')}
                    </span>
                  </li>
                  <li>
                    <span className="text-muted-foreground/75">
                      {t('footer.terms')}
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
              <p>
                © {new Date().getFullYear()} CYRA. {t('footer.rights')}
              </p>
              <p className="font-medium">{t('landing.bento.bilingual')}</p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};

export default Landing;
