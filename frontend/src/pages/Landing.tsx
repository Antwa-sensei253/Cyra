import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Target, Sparkles, Users, Download, CheckCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const fadeUp: any = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } }
};

const staggerContainer: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};


const Landing = () => {
  const { t } = useLanguage();

  const features = [
    { icon: Target, title: t('features.ats'), desc: t('features.atsDesc') },
    { icon: Sparkles, title: t('features.ai'), desc: t('features.aiDesc') },
    { icon: Users, title: t('features.match'), desc: t('features.matchDesc') },
    { icon: Download, title: t('features.export'), desc: t('features.exportDesc') },
  ];

  const whyPoints = [
    t('why.1'), t('why.2'), t('why.3'), t('why.4'), t('why.5'), t('why.6'),
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="landing" />

      {/* Hero */}
      <section className="relative overflow-hidden w-full min-h-[90vh] flex items-center">
        <div className="container relative py-20 md:py-40 z-10">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="space-y-8"
            >
              <motion.div variants={fadeUp}>
                <Badge variant="secondary" className="gap-2 px-4 py-2 text-sm font-medium bg-primary/20 text-primary border-primary/30">
                  <Sparkles className="h-4 w-4" />
                  {t('hero.badge')}
                </Badge>
              </motion.div>
              <motion.h1 variants={fadeUp} className="text-5xl font-black leading-tight tracking-tight md:text-6xl lg:text-7xl">
                {t('hero.title')}{' '}
                <span className="gradient-text">{t('hero.titleHighlight')}</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="max-w-xl text-xl text-muted-foreground font-medium leading-relaxed">
                {t('hero.description')}
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 pt-4">
                <Button asChild size="lg" className="h-14 px-8 text-lg font-bold shadow-glow hover:shadow-card-hover transition-all">
                  <Link to="/dashboard" className="gap-2">
                    {t('hero.cta')}
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-14 px-8 text-lg font-bold border-border bg-white/50 backdrop-blur-md hover:bg-black/5 transition-all text-foreground">
                  <Link to="/demo">{t('hero.demo')}</Link>
                </Button>
              </motion.div>
              <motion.div variants={fadeUp} className="flex items-center gap-6 text-sm text-foreground/80 font-medium pt-2">
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success/20">
                    <CheckCircle className="h-3.5 w-3.5 text-success" />
                  </span>
                  {t('hero.social1')}
                </span>
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success/20">
                    <CheckCircle className="h-3.5 w-3.5 text-success" />
                  </span>
                  {t('hero.social2')}
                </span>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 border-t border-white/5">
        <div className="container">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center text-4xl font-extrabold tracking-tight"
          >
            {t('features.title')}
          </motion.h2>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {features.map((f, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="glass-card group p-8 transition-all hover:-translate-y-2 hover:shadow-card-hover"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl gradient-bg shadow-glow">
                  <f.icon className="h-7 w-7 text-primary-foreground" />
                </div>
                <h3 className="mb-3 text-xl font-bold">{f.title}</h3>
                <p className="text-base text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Choose */}
      <section className="py-24 border-t border-white/5">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-6 text-4xl font-extrabold"
            >
              {t('why.title')}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mb-14 text-xl text-muted-foreground leading-relaxed"
            >
              {t('why.description')}
            </motion.p>
          </div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2"
          >
            {whyPoints.map((point, i) => (
              <motion.div key={i} variants={fadeUp} className="flex items-center gap-4 rounded-xl glass-card py-5 px-6">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <CheckCircle className="h-5 w-5 text-primary" />
                </span>
                <span className="text-base font-semibold">{point}</span>
              </motion.div>
            ))}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-16 text-center"
          >
            <Button asChild size="lg" className="h-14 px-10 text-lg font-bold shadow-glow">
              <Link to="/dashboard">{t('hero.cta')}</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 my-10 mx-auto max-w-6xl w-[90%] rounded-3xl gradient-bg overflow-hidden relative shadow-glow">
        <div className="absolute inset-0 bg-white/20" />
        <div className="container relative text-center z-10">
          <h2 className="mb-6 text-4xl font-extrabold text-foreground">{t('cta.title')}</h2>
          <p className="mb-10 text-xl text-foreground/90 max-w-2xl mx-auto">{t('cta.description')}</p>
          <Button asChild size="lg" variant="secondary" className="h-14 px-10 text-lg font-bold text-white bg-navy hover:bg-navy-light">
            <Link to="/dashboard">{t('cta.button')}</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass-panel py-16 border-t border-border mt-auto">
        <div className="container">
          <div className="grid gap-12 md:grid-cols-4">
            <div className="space-y-4">
              <span className="text-2xl font-black gradient-text tracking-tight">CYRA</span>
              <p className="text-base text-muted-foreground leading-relaxed pr-4">
                {t('footer.description')}
              </p>
            </div>
            <div>
              <h4 className="mb-5 text-base font-bold text-foreground">{t('footer.product')}</h4>
              <ul className="space-y-3 text-sm text-muted-foreground font-medium">
                <li><Link to="/dashboard/resume-builder" className="hover:text-primary transition-colors">{t('nav.builder')}</Link></li>
                <li><Link to="/dashboard/analysis" className="hover:text-primary transition-colors">{t('nav.analysis')}</Link></li>
                <li><Link to="/dashboard/job-matcher" className="hover:text-primary transition-colors">{t('nav.matcher')}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-5 text-base font-bold text-foreground">{t('footer.company')}</h4>
              <ul className="space-y-3 text-sm text-muted-foreground font-medium">
                <li><a href="#" className="hover:text-primary transition-colors">{t('footer.about')}</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">{t('footer.blog')}</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">{t('footer.careers')}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-5 text-base font-bold text-foreground">{t('footer.legal')}</h4>
              <ul className="space-y-3 text-sm text-muted-foreground font-medium">
                <li><a href="#" className="hover:text-primary transition-colors">{t('footer.privacy')}</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">{t('footer.terms')}</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-16 border-t border-white/5 pt-8 text-center text-sm font-medium text-muted-foreground">
            © {new Date().getFullYear()} CYRA. {t('footer.rights')}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
