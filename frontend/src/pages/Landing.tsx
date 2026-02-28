import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Target, Sparkles, Users, Download, CheckCircle, ArrowRight } from 'lucide-react';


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
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg-subtle" />
        <div className="container relative py-20 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6 animate-fade-in">
              <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs font-medium">
                <Sparkles className="h-3 w-3" />
                {t('hero.badge')}
              </Badge>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl lg:text-6xl">
                {t('hero.title')}{' '}
                <span className="gradient-text">{t('hero.titleHighlight')}</span>
              </h1>
              <p className="max-w-lg text-lg text-muted-foreground">
                {t('hero.description')}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="gap-2">
                  <Link to="/dashboard">
                    {t('hero.cta')}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="gap-2 border-foreground/20 bg-navy text-primary-foreground hover:bg-navy-light hover:text-primary-foreground">
                  <Link to="/demo">{t('hero.demo')}</Link>
                </Button>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-success" />
                  {t('hero.social1')}
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-success" />
                  {t('hero.social2')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border/50 bg-card py-20">
        <div className="container">
          <h2 className="mb-12 text-center text-3xl font-bold">{t('features.title')}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <div
                key={i}
                className="group rounded-xl border border-border bg-background p-6 shadow-card transition-all hover:shadow-card-hover"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg gradient-bg">
                  <f.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <h3 className="mb-2 font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose */}
      <section className="py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-3 text-3xl font-bold">{t('why.title')}</h2>
            <p className="mb-10 text-muted-foreground">{t('why.description')}</p>
          </div>
          <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
            {whyPoints.map((point, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
                <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm font-medium">{point}</span>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild size="lg">
              <Link to="/dashboard">{t('hero.cta')}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="gradient-bg py-20">
        <div className="container text-center">
          <h2 className="mb-4 text-3xl font-bold text-primary-foreground">{t('cta.title')}</h2>
          <p className="mb-8 text-primary-foreground/80">{t('cta.description')}</p>
          <Button asChild size="lg" variant="secondary">
            <Link to="/dashboard">{t('cta.button')}</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <span className="text-lg font-bold gradient-text">CYRA</span>
              <p className="mt-2 text-sm text-muted-foreground">
                {t('footer.description')}
              </p>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold">{t('footer.product')}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/dashboard/resume-builder" className="hover:text-foreground">{t('nav.builder')}</Link></li>
                <li><Link to="/dashboard/analysis" className="hover:text-foreground">{t('nav.analysis')}</Link></li>
                <li><Link to="/dashboard/job-matcher" className="hover:text-foreground">{t('nav.matcher')}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold">{t('footer.company')}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">{t('footer.about')}</a></li>
                <li><a href="#" className="hover:text-foreground">{t('footer.blog')}</a></li>
                <li><a href="#" className="hover:text-foreground">{t('footer.careers')}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold">{t('footer.legal')}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">{t('footer.privacy')}</a></li>
                <li><a href="#" className="hover:text-foreground">{t('footer.terms')}</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} CYRA. {t('footer.rights')}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
