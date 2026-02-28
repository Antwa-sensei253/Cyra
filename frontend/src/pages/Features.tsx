import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/language-context';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Sparkles, Users, Download, ArrowRight, ShieldCheck, Zap, LayoutTemplate } from 'lucide-react';

const Features = () => {
    const { t } = useLanguage();

    const mainFeatures = [
        {
            title: t('featuresMain.scannerTitle'),
            description: t('featuresMain.scannerDesc'),
            icon: Target,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10'
        },
        {
            title: t('featuresMain.aiTitle'),
            description: t('featuresMain.aiDesc'),
            icon: Sparkles,
            color: 'text-purple-500',
            bg: 'bg-purple-500/10'
        },
        {
            title: t('featuresMain.matchTitle'),
            description: t('featuresMain.matchDesc'),
            icon: Users,
            color: 'text-green-500',
            bg: 'bg-green-500/10'
        },
        {
            title: t('featuresMain.exportTitle'),
            description: t('featuresMain.exportDesc'),
            icon: Download,
            color: 'text-orange-500',
            bg: 'bg-orange-500/10'
        }
    ];

    const additionalFeatures = [
        { title: t('featuresMain.privacyTitle'), desc: t('featuresMain.privacyDesc'), icon: ShieldCheck },
        { title: t('featuresMain.fastTitle'), desc: t('featuresMain.fastDesc'), icon: Zap },
        { title: t('featuresMain.templatesTitle'), desc: t('featuresMain.templatesDesc'), icon: LayoutTemplate }
    ];

    return (
        <div className="min-h-screen bg-background">
            <Navbar variant="landing" />

            {/* Header Section */}
            <section className="relative overflow-hidden border-b border-border/50 bg-card/30 pt-16 pb-24 text-center">
                <div className="container relative z-10">
                    <h1 className="mb-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-foreground">
                        {t('featuresMain.title').replace(t('featuresMain.titleHighlight'), '')} <span className="gradient-text">{t('featuresMain.titleHighlight')}</span>
                    </h1>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground md:text-xl">
                        {t('featuresMain.subtitle')}
                    </p>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
            </section>

            {/* Core Features Grid */}
            <section className="container py-24">
                <div className="grid gap-8 md:grid-cols-2">
                    {mainFeatures.map((feature, idx) => (
                        <Card key={idx} className="group relative overflow-hidden transition-all hover:shadow-lg hover:border-primary/20">
                            <CardHeader>
                                <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.bg} transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                                    <feature.icon className={`h-7 w-7 ${feature.color}`} />
                                </div>
                                <CardTitle className="text-2xl">{feature.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Secondary Features Strip */}
            <section className="bg-card">
                <div className="container py-16">
                    <div className="grid gap-8 sm:grid-cols-3">
                        {additionalFeatures.map((feat, i) => (
                            <div key={i} className="flex flex-col items-center text-center space-y-3">
                                <div className="rounded-full bg-primary/10 p-4 text-primary">
                                    <feat.icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-semibold">{feat.title}</h3>
                                <p className="text-sm text-muted-foreground">{feat.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Call To Action */}
            <section className="container py-24 text-center">
                <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 rounded-3xl bg-primary/5 p-10 ring-1 ring-primary/20 sm:p-14">
                    <h2 className="text-3xl font-bold leading-[1.1] sm:text-3xl md:text-5xl text-foreground">
                        {t('featuresMain.ctaTitle')}
                    </h2>
                    <p className="max-w-[42rem] pb-4 leading-normal text-muted-foreground sm:text-xl sm:leading-8">
                        {t('featuresMain.ctaDesc')}
                    </p>
                    <div className="flex gap-4">
                        <Button asChild size="lg" className="rounded-full px-8">
                            <Link to="/register">
                                {t('featuresMain.ctaBtn')} <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                            <Link to="/demo">{t('featuresMain.demoBtn')}</Link>
                        </Button>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default Features;
