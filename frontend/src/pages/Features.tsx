import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import {
  Target,
  Sparkles,
  Users,
  Download,
  ShieldCheck,
  Zap,
  LayoutTemplate,
} from 'lucide-react';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';

const Features = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const mainFeatures = [
    {
      title: t('featuresMain.scannerTitle'),
      description: t('featuresMain.scannerDesc'),
      icon: Target,
    },
    {
      title: t('featuresMain.aiTitle'),
      description: t('featuresMain.aiDesc'),
      icon: Sparkles,
    },
    {
      title: t('featuresMain.matchTitle'),
      description: t('featuresMain.matchDesc'),
      icon: Users,
    },
    {
      title: t('featuresMain.exportTitle'),
      description: t('featuresMain.exportDesc'),
      icon: Download,
    },
  ];

  const additionalFeatures = [
    {
      title: t('featuresMain.privacyTitle'),
      desc: t('featuresMain.privacyDesc'),
      icon: ShieldCheck,
    },
    {
      title: t('featuresMain.fastTitle'),
      desc: t('featuresMain.fastDesc'),
      icon: Zap,
    },
    {
      title: t('featuresMain.templatesTitle'),
      desc: t('featuresMain.templatesDesc'),
      icon: LayoutTemplate,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navbar variant="landing" />

        <main id="main-content" className="flex-1">
          {/* Header Section */}
          <section className="border-b border-border bg-card/70 pt-16 pb-20 text-center">
            <div className="container">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <h1 className="mx-auto mb-5 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-foreground text-balance sm:text-5xl">
                  {t('featuresMain.title')}
                </h1>
                <p className="mx-auto max-w-[58ch] text-base text-muted-foreground leading-relaxed text-pretty sm:text-lg">
                  {t('featuresMain.subtitle')}
                </p>
              </motion.div>
            </div>
          </section>

          {/* Core Features Grid */}
          <section className="container py-16 md:py-24">
            <div className="grid gap-6 md:grid-cols-2">
              {mainFeatures.map((feature, idx) => (
                <motion.article
                  key={idx}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.4,
                    delay: shouldReduceMotion ? 0 : idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -4 }}
                  className="group rounded-2xl border border-border bg-card p-8 transition-shadow hover:border-foreground/20 hover:shadow-card"
                >
                  <div
                    aria-hidden="true"
                    className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary"
                  >
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
                    {feature.title}
                  </h2>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed sm:text-base">
                    {feature.description}
                  </p>
                </motion.article>
              ))}
            </div>
          </section>

          {/* Secondary Features Strip */}
          <section className="border-y border-border bg-muted/30">
            <div className="container py-16">
              <div className="grid gap-8 sm:grid-cols-3">
                {additionalFeatures.map((feat, i) => (
                  <motion.div
                    key={i}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.35,
                      delay: shouldReduceMotion ? 0 : i * 0.08,
                    }}
                    className="flex flex-col items-center text-center space-y-3"
                  >
                    <div
                      aria-hidden="true"
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-primary"
                    >
                      <feat.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-foreground">
                      {feat.title}
                    </h3>
                    <p className="max-w-xs text-sm text-muted-foreground leading-relaxed">
                      {feat.desc}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Call To Action */}
          <section className="container py-16 md:py-24">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45 }}
              className="mx-auto max-w-4xl rounded-2xl border border-slate-800 bg-[#0F172A] px-6 py-14 text-center text-white sm:px-12"
            >
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-white text-balance sm:text-4xl">
                {t('featuresMain.ctaTitle')}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-slate-300 leading-relaxed text-pretty sm:text-lg">
                {t('featuresMain.ctaDesc')}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    asChild
                    size="lg"
                    className="min-h-[46px] rounded-xl bg-white px-7 text-sm font-semibold text-slate-950 hover:bg-slate-100 hover:text-slate-950"
                  >
                    <Link to="/register">{t('featuresMain.ctaBtn')}</Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="min-h-[46px] rounded-xl border-slate-700 bg-transparent px-7 text-sm font-semibold text-white hover:bg-white hover:text-slate-950 hover:border-white"
                  >
                    <Link to="/demo">{t('featuresMain.demoBtn')}</Link>
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
};

export default Features;
