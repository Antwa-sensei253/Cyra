import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { LanguageToggle } from '@/components/LanguageToggle';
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
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-lg">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="text-xl font-bold tracking-tight">
            <span className="gradient-text">CYRA</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {t('nav.features')}
            </Link>
            <Link to="/demo" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {t('nav.demo')}
            </Link>
            <LanguageToggle />
            <Button asChild size="sm">
              <Link to="/login">{t('nav.signin')}</Link>
            </Button>
          </nav>
          <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {mobileOpen && (
          <div className="border-t border-border bg-card p-4 md:hidden">
            <nav className="flex flex-col gap-3">
              <Link to="/#features" className="text-sm text-muted-foreground" onClick={() => setMobileOpen(false)}>
                {t('nav.features')}
              </Link>
              <Link to="/demo" className="text-sm text-muted-foreground" onClick={() => setMobileOpen(false)}>
                {t('nav.demo')}
              </Link>
              <LanguageToggle />
              <Button asChild size="sm">
                <Link to="/login" onClick={() => setMobileOpen(false)}>{t('nav.signin')}</Link>
              </Button>
            </nav>
          </div>
        )}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-lg">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="text-lg font-bold tracking-tight">
            <span className="gradient-text">CYRA</span>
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
