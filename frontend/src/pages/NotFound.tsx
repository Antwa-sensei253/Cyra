import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { useLanguage } from "@/lib/language-context";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar variant="landing" />
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="text-center space-y-4">
          <h1 className="font-display text-6xl font-extrabold tracking-tight text-foreground">
            {t('notfound.title')}
          </h1>
          <p className="text-lg text-muted-foreground">{t('notfound.subtitle')}</p>
          <div className="pt-2">
            <Button asChild className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
              <Link to="/">{t('notfound.back')}</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
