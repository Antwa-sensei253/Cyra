import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { LanguageToggle } from '@/components/LanguageToggle';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Home, PlusCircle, Target, Users, User, Menu, X, LogOut, Settings } from 'lucide-react';

interface NavbarProps {
  variant?: 'landing' | 'dashboard';
}

export function Navbar({ variant = 'landing' }: NavbarProps) {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const dashboardLinks = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: Home },
    { to: '/dashboard/resume-builder', label: t('nav.builder'), icon: PlusCircle },
    { to: '/dashboard/analysis', label: t('nav.analysis'), icon: Target },
    { to: '/dashboard/job-matcher', label: t('nav.matcher'), icon: Users },
  ];

  const isActive = (path: string) => location.pathname === path;

  if (variant === 'landing') {
    return (
      <header className="sticky top-0 z-50 border-b border-border/80 bg-card/85 backdrop-blur-md">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-4 focus:z-[60] focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-background focus:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          {t('landing.nav.skip')}
        </a>
        <div className="container flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className="flex items-center rounded-md py-1 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <BrandLogo className="h-8" />
            </Link>

            <nav aria-label={t('landing.nav.primary')} className="hidden items-center gap-1 md:flex">
              <Link
                to="/features"
                aria-current={isActive('/features') ? 'page' : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive('/features')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                }`}
              >
                {t('nav.features')}
              </Link>
              <Link
                to="/demo"
                aria-current={isActive('/demo') ? 'page' : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive('/demo')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                }`}
              >
                {t('nav.demo')}
              </Link>
            </nav>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            <LanguageToggle />
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="h-9 rounded-lg px-3.5 text-sm font-medium text-foreground hover:bg-muted hover:text-foreground"
            >
              <Link to="/login">{t('nav.signin')}</Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 hover:text-primary-foreground"
            >
              <Link to="/dashboard">{t('landing.nav.getStarted')}</Link>
            </Button>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="landing-mobile-nav"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X aria-hidden="true" className="h-4 w-4" /> : <Menu aria-hidden="true" className="h-4 w-4" />}
          </button>
        </div>
        {mobileOpen && (
          <div id="landing-mobile-nav" className="border-t border-border bg-card px-4 py-4 md:hidden">
            <nav aria-label={t('landing.nav.primary')} className="flex flex-col gap-1">
              <Link
                to="/features"
                aria-current={isActive('/features') ? 'page' : undefined}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-foreground hover:bg-muted"
                onClick={() => setMobileOpen(false)}
              >
                {t('nav.features')}
              </Link>
              <Link
                to="/demo"
                aria-current={isActive('/demo') ? 'page' : undefined}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-foreground hover:bg-muted"
                onClick={() => setMobileOpen(false)}
              >
                {t('nav.demo')}
              </Link>
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-border pt-3">
                <LanguageToggle />
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" size="sm" className="h-9 rounded-lg text-foreground hover:bg-muted hover:text-foreground">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>{t('nav.signin')}</Link>
                  </Button>
                  <Button asChild size="sm" className="h-9 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)}>{t('landing.nav.getStarted')}</Link>
                  </Button>
                </div>
              </div>
            </nav>
          </div>
        )}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 glass-panel">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center rounded-md py-1 transition-opacity hover:opacity-85">
            <BrandLogo className="h-7" />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {dashboardLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors ${isActive(link.to)
                  ? 'bg-primary/10 font-medium text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-primary/10">
                <User className="h-4 w-4 text-primary" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to="/dashboard/profile" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  {t('nav.settings')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2 cursor-pointer" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                {t('nav.logout')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="border-t border-border bg-card p-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {dashboardLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${isActive(link.to) ? 'bg-primary/10 font-medium text-primary' : 'text-muted-foreground'
                  }`}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
