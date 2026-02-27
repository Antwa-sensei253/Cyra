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
            title: 'ATS Scanner & Analysis',
            description: 'Get an instant score on how well your resume matches a target job description. We highlight missing keywords, readability issues, and formatting errors.',
            icon: Target,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10'
        },
        {
            title: 'AI Resume Optimization',
            description: 'Let Cyra automatically rewrite your bullet points to be more impactful. Our AI extracts your core achievements and aligns them with industry standards.',
            icon: Sparkles,
            color: 'text-purple-500',
            bg: 'bg-purple-500/10'
        },
        {
            title: 'Job Matching Algorithm',
            description: 'Discover roles that fit your background. We compare your parsed resume against active job listings and score them by compatibility.',
            icon: Users,
            color: 'text-green-500',
            bg: 'bg-green-500/10'
        },
        {
            title: 'One-Click Export',
            description: 'Download your polished resume in beautiful, ATS-friendly PDF formats instantly. Your data belongs to you.',
            icon: Download,
            color: 'text-orange-500',
            bg: 'bg-orange-500/10'
        }
    ];

    const additionalFeatures = [
        { title: 'Privacy First', desc: 'Secure encryption and complete data ownership.', icon: ShieldCheck },
        { title: 'Lightning Fast', desc: 'Real-time previews and instantaneous AI generation.', icon: Zap },
        { title: 'Clean Templates', desc: 'Modern layouts designed specifically to pass ATS parsers.', icon: LayoutTemplate }
    ];

    return (
        <div className="min-h-screen bg-background">
            <Navbar variant="landing" />

            {/* Header Section */}
            <section className="relative overflow-hidden border-b border-border/50 bg-card/30 pt-16 pb-24 text-center">
                <div className="container relative z-10">
                    <h1 className="mb-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-foreground">
                        Everything You Need to <span className="gradient-text">Land the Job</span>
                    </h1>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground md:text-xl">
                        Cyra combines the structural strictness of ATS parsers with the creative power of advanced AI models to give you an unfair advantage.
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
                        Ready to level up your career?
                    </h2>
                    <p className="max-w-[42rem] pb-4 leading-normal text-muted-foreground sm:text-xl sm:leading-8">
                        Join Cyra today and experience the easiest way to build professional, optimized resumes.
                    </p>
                    <div className="flex gap-4">
                        <Button asChild size="lg" className="rounded-full px-8">
                            <Link to="/register">
                                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                            <Link to="/demo">Try Demo</Link>
                        </Button>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default Features;
