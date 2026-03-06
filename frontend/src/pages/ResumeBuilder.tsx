import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Plus, X, Lightbulb, Save, FileDown, ZoomIn, ZoomOut, Sparkles } from 'lucide-react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { resumeApi, aiApi } from '@/lib/api-client';
import { toast } from 'sonner';
import html2pdf from 'html2pdf.js';

interface Experience {
  title: string; company: string; startDate: string; endDate: string; current: boolean; description: string;
}
interface Education {
  degree: string; school: string; gradDate: string; gpa: string;
}

interface ResumeBuilderProps {
  isDemo?: boolean;
}

const ResumeBuilder = ({ isDemo = false }: ResumeBuilderProps) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [zoom, setZoom] = useState(75);
  const [isExporting, setIsExporting] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    personal: true, summary: true, experience: true, education: true, skills: true,
  });

  const [personal, setPersonal] = useState({ name: '', email: '', phone: '', location: '', linkedin: '', website: '' });
  const [summary, setSummary] = useState('');
  const [experiences, setExperiences] = useState<Experience[]>([
    { title: '', company: '', startDate: '', endDate: '', current: false, description: '' },
  ]);
  const [educations, setEducations] = useState<Education[]>([
    { degree: '', school: '', gradDate: '', gpa: '' },
  ]);
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');

  // Fetch existing draft if ID is in the URL
  const { isLoading: isFetchingResume } = useQuery({
    queryKey: ['resume', id],
    queryFn: () => resumeApi.getById(id!),
    enabled: !!id,
  });

  // Since react-query's onSuccess is deprecated for useQuery, we hydrate state in a useEffect
  // Ideally, initialization happens only once when data first loads
  const resumeQuery = queryClient.getQueryData(['resume', id]) as { content?: string } | undefined;
  const location = useLocation();
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    if (resumeQuery?.content && !hasHydrated) {
      try {
        const content = JSON.parse(resumeQuery.content);

        // Check if this content is actually just a dump containing rawText or unparsed experiences
        const isUnparsed = content.experiences?.length === 1 && content.experiences[0].description && content.experiences[0].description.length > 500 && !content.experiences[0].title;

        if (isUnparsed || content.rawText) {
          const rawContent = content.rawText || content.experiences[0].description;
          setHasHydrated(true);

          const processSavedUnparsedData = async () => {
            if (content.personal?.name) setPersonal(prev => ({ ...prev, name: content.personal.name }));
            if (content.skills?.length) setSkills(content.skills);

            const toastId = toast.loading("Processing legacy unparsed resume with AI...");
            try {
              const parsed = await aiApi.parseResume({ raw_text: rawContent });

              if (parsed.personal) {
                setPersonal(prev => ({
                  name: parsed.personal.name || prev.name,
                  email: parsed.personal.email || prev.email,
                  phone: parsed.personal.phone || prev.phone,
                  location: parsed.personal.location || prev.location,
                  linkedin: parsed.personal.linkedin || prev.linkedin,
                  website: parsed.personal.website || prev.website,
                }));
              }
              if (parsed.summary) setSummary(parsed.summary);
              if (parsed.experiences && parsed.experiences.length > 0) setExperiences(parsed.experiences);
              if (parsed.allocations && parsed.allocations.length > 0) setEducations(parsed.educations);
              if (parsed.educations && parsed.educations.length > 0) setEducations(parsed.educations);
              if (parsed.skills && parsed.skills.length > 0) setSkills(parsed.skills);

              toast.success("Resume parsed successfully!", { id: toastId });
            } catch (e) {
              console.error("Failed to parse legacy resume:", e);
              toast.error("AI parsing failed.", { id: toastId });
              setExperiences(content.experiences || []);
            }
          };
          processSavedUnparsedData();

        } else {
          if (content.personal) setPersonal(content.personal);
          if (content.summary) setSummary(content.summary);
          if (content.experiences) setExperiences(content.experiences);
          if (content.educations) setEducations(content.educations);
          if (content.skills) setSkills(content.skills);
          setHasHydrated(true);
        }
      } catch (e) {
        console.error("Failed to parse resume content:", e);
      }
    } else if (location.state?.importedData && !hasHydrated && !id) {
      const data = location.state.importedData;
      setHasHydrated(true);

      const processImportedData = async () => {
        if (data.personal?.name) setPersonal(prev => ({ ...prev, name: data.personal.name }));
        if (data.skills?.length) setSkills(data.skills);

        if (data.rawText) {
          const toastId = toast.loading("Processing imported resume with AI...");
          try {
            const parsed = await aiApi.parseResume({ raw_text: data.rawText });

            if (parsed.personal) {
              setPersonal(prev => ({
                name: parsed.personal.name || prev.name,
                email: parsed.personal.email || prev.email,
                phone: parsed.personal.phone || prev.phone,
                location: parsed.personal.location || prev.location,
                linkedin: parsed.personal.linkedin || prev.linkedin,
                website: parsed.personal.website || prev.website,
              }));
            }
            if (parsed.summary) setSummary(parsed.summary);
            if (parsed.experiences && parsed.experiences.length > 0) setExperiences(parsed.experiences);
            if (parsed.allocations && parsed.allocations.length > 0) setEducations(parsed.educations);
            if (parsed.educations && parsed.educations.length > 0) setEducations(parsed.educations);
            if (parsed.skills && parsed.skills.length > 0) setSkills(parsed.skills);

            toast.success("Resume imported successfully!", { id: toastId });
          } catch (e) {
            console.error("Failed to parse resume:", e);
            toast.error("AI parsing failed. Raw text added to Experience.", { id: toastId });
            setExperiences([{ title: '', company: '', startDate: '', endDate: '', current: false, description: data.rawText }]);
          }
        }
      };

      processImportedData();

      // Clean up state so we don't re-hydrate on refresh
      window.history.replaceState({}, document.title)
    }
  }, [resumeQuery?.content, location.state, hasHydrated, id]);

  const createResumeMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => resumeApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume saved successfully!');
      navigate('/dashboard');
    },
    onError: (error) => {
      toast.error('Failed to save resume. Please try again.');
      console.error(error);
    }
  });

  const updateResumeMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => resumeApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['resume', id] });
      toast.success('Resume updated successfully!');
      navigate('/dashboard');
    },
    onError: (error) => {
      toast.error('Failed to update resume. Please try again.');
      console.error(error);
    }
  });

  const handleSaveDraft = () => {
    // Construct the payload matching the backend structure
    const payload = {
      name: personal.name ? `${personal.name}'s Resume` : 'Untitled Resume',
      content: JSON.stringify({
        personal,
        summary,
        experiences,
        educations,
        skills
      }),
    };
    if (id) {
      updateResumeMutation.mutate(payload);
    } else {
      createResumeMutation.mutate(payload);
    }
  };

  const [isGenerating, setIsGenerating] = useState(false);
  const handleGenerateResume = async () => {
    if (isDemo) {
      toast.success('Generated demo resume!');
      setPersonal({ name: 'John Doe', email: 'john@example.com', phone: '+1 234 567 8900', location: 'New York, NY', linkedin: 'linkedin.com/in/johndoe', website: 'johndoe.com' });
      setSummary('Highly motivated Software Engineer with 5+ years of experience developing scalable web applications. Proven ability to leverage full-stack expertise to build responsive, user-friendly digital solutions. Adept at agile methodologies and collaborating with cross-functional teams to deliver high-quality software on time.');
      setExperiences([
        { title: 'Senior Software Engineer', company: 'Tech Innovations Inc.', startDate: '2021-03-01', endDate: '2024-01-01', current: false, description: '• Architected and implemented a microservices-based backend using Node.js and Docker, improving system scalability by 40%.\n• Led a team of 4 front-end developers to migrate a legacy React application to Next.js, resulting in a 30% reduction in page load times.\n• Mentored junior engineers and conducted code reviews to ensure adherence to best practices.' },
        { title: 'Software Developer', company: 'Web Solutions LLC', startDate: '2018-06-01', endDate: '2021-02-15', current: false, description: '• Developed and maintained RESTful APIs using Python and Django, serving over 1M requests daily.\n• Integrated third-party payment gateways (Stripe, PayPal) decreasing transaction errors by 15%.\n• Built interactive data visualization dashboards using D3.js and React.' }
      ]);
      setEducations([
        { degree: 'Bachelor of Science in Computer Science', school: 'University of Technology', gradDate: '2018-05-15', gpa: '3.8' }
      ]);
      setSkills(['React', 'Node.js', 'TypeScript', 'Python', 'AWS', 'Docker', 'GraphQL']);
      return;
    }

    setIsGenerating(true);
    const toastId = toast.loading('Generating resume with AI...');
    try {
      const payload = {
        personal_info: personal,
        summary: summary,
        work_experience: experiences.map(e => ({ title: e.title, company: e.company, start_date: e.startDate, end_date: e.endDate, responsibilities: e.description })),
        education: educations.map(e => ({ degree: e.degree, institution: e.school, start_date: e.gradDate, end_date: '', description: '' })),
        skills: skills
      };
      const res = await aiApi.generateResume(payload);
      if (res.professional_summary) setSummary(res.professional_summary);
      if (res.work_experience) {
        setExperiences(res.work_experience.map((e: any) => ({
          title: e.title || '', company: e.company || '', startDate: e.start_date || '', endDate: e.end_date || '', current: !e.end_date, description: e.responsibilities || ''
        })));
      }
      if (res.education) {
        setEducations(res.education.map((e: any) => ({
          degree: e.degree || '', school: e.institution || '', gradDate: e.start_date || '', gpa: ''
        })));
      }
      if (res.skills && Array.isArray(res.skills)) setSkills(res.skills);
      toast.success('Resume auto-generated successfully!', { id: toastId });
    } catch (e) {
      toast.error('Failed to generate resume.', { id: toastId });
    } finally {
      setIsGenerating(false);
    }
  };

  const [isEnhancingSummary, setIsEnhancingSummary] = useState(false);
  const handleEnhanceSummary = async () => {
    if (!summary.trim()) return;
    setIsEnhancingSummary(true);
    const toastId = toast.loading('Enhancing summary with AI...');
    try {
      const res = await aiApi.enhanceContent({ section_type: 'professional_summary', content: summary });
      console.log("AI Enhance Summary Response:", res);
      if (res.enhanced) {
        setSummary(() => res.enhanced);
        toast.success('Summary enhanced!', { id: toastId });
      }
    } catch (e) {
      toast.error('Failed to enhance content.', { id: toastId });
    } finally {
      setIsEnhancingSummary(false);
    }
  };

  const [enhancingExps, setEnhancingExps] = useState<Record<number, boolean>>({});
  const handleEnhanceExperience = async (index: number) => {
    const exp = experiences[index];
    if (!exp.description.trim()) return;
    setEnhancingExps(prev => ({ ...prev, [index]: true }));
    const toastId = toast.loading('Enhancing experience with AI...');
    try {
      const res = await aiApi.enhanceContent({ section_type: 'work_experience', content: exp.description });
      console.log("AI Enhance Experience Response:", res);
      if (res.enhanced) {
        setExperiences(prev => {
          const updated = [...prev];
          let cleanEnhanced = res.enhanced;

          if (typeof cleanEnhanced === 'string') {
            // Ensure bullet points are neatly stacked with newlines
            cleanEnhanced = cleanEnhanced.replace(/•/g, '\n• ').replace(/\n+/g, '\n').trim();
          }

          updated[index] = {
            ...updated[index],
            description: cleanEnhanced || updated[index].description,
            title: res.title || updated[index].title,
            company: res.company || updated[index].company,
            startDate: res.start_date || updated[index].startDate,
            endDate: res.end_date || updated[index].endDate
          };

          return updated;
        });
        toast.success('Experience enhanced!', { id: toastId });
      }
    } catch (e) {
      toast.error('Failed to enhance content.', { id: toastId });
    } finally {
      setEnhancingExps(prev => ({ ...prev, [index]: false }));
    }
  };

  const handleExportPdf = () => {
    setIsExporting(true);
    const originalZoom = zoom;

    // Set zoom to 100% so the printed layout is exactly 1:1 scale
    setZoom(100);

    // Provide enough time (800ms) for React to fully commit DOM style updates before capture
    setTimeout(() => {
      const element = document.getElementById('resume-preview-container');
      if (element) {
        const opt = {
          margin: 0,
          filename: `${personal.name || 'resume'}_exported.pdf`,
          image: { type: 'jpeg' as const, quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'in' as const, format: 'letter' as const, orientation: 'portrait' as const }
        };

        html2pdf().set(opt).from(element).save().then(() => {
          setZoom(originalZoom);
          setIsExporting(false);
          toast.success('Resume downloaded successfully!');
        }).catch((err: unknown) => {
          console.error('PDF export error:', err);
          setZoom(originalZoom);
          setIsExporting(false);
          toast.error('Failed to export PDF');
        });
      } else {
        setZoom(originalZoom);
        setIsExporting(false);
        toast.error('Could not find resume content to export');
      }
    }, 800);
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const SectionHeader = ({ id, title }: { id: string; title: string }) => (
    <CollapsibleTrigger
      onClick={() => toggleSection(id)}
      className="flex w-full items-center justify-between rounded-lg p-3 text-sm font-semibold transition-colors hover:bg-muted"
    >
      <div className="flex items-center gap-2">
        {title}
        <button
          onClick={(e) => { e.stopPropagation(); }}
          className="rounded p-0.5 text-muted-foreground hover:text-warning"
        >
          <Lightbulb className="h-3.5 w-3.5" />
        </button>
      </div>
      <ChevronDown className={`h-4 w-4 transition-transform ${openSections[id] ? 'rotate-180' : ''}`} />
    </CollapsibleTrigger>
  );

  return (
    <div className="container py-6">
      {isDemo && (
        <div className="mb-4 rounded-md bg-warning/20 p-3 text-warning-foreground text-sm flex items-center gap-2">
          <Lightbulb className="h-4 w-4" />
          You are using the Demo Resume Builder. Click "Auto-Generate AI" to fill with dummy data, or explore the features. Your changes won't be saved.
          <Link to="/register" className="ml-auto underline font-medium">Sign up to save</Link>
        </div>
      )}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('builder.title')}</h1>
          <p className="text-xs text-muted-foreground">{t('builder.autoSaved')} · just now</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isFetchingResume && <span className="text-xs text-muted-foreground mr-2 self-center">Loading Data...</span>}
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleGenerateResume} disabled={isGenerating}>
            <Sparkles className="h-4 w-4 text-purple-500" />
            {isGenerating ? 'Generating...' : 'Auto-Generate AI'}
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleSaveDraft} disabled={isDemo || createResumeMutation.isPending || updateResumeMutation.isPending}>
            <Save className="h-4 w-4" />
            {createResumeMutation.isPending || updateResumeMutation.isPending ? 'Saving...' : t('builder.saveDraft')}
          </Button>
          <Button size="sm" className="gap-1.5" onClick={handleExportPdf} disabled={isExporting}>
            <FileDown className="h-4 w-4" />
            {isExporting ? 'Exporting...' : t('builder.exportPdf')}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor */}
        <div className="space-y-3">
          {/* Personal Info */}
          <Card>
            <Collapsible open={openSections.personal}>
              <CardHeader className="p-0">
                <SectionHeader id="personal" title={t('builder.personal')} />
              </CardHeader>
              <CollapsibleContent>
                <CardContent className="grid gap-3 p-4 pt-0 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs">Full Name</Label>
                    <Input placeholder="John Doe" value={personal.name} onChange={(e) => setPersonal({ ...personal, name: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs">Email</Label>
                    <Input type="email" placeholder="john@example.com" value={personal.email} onChange={(e) => setPersonal({ ...personal, email: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs">Phone</Label>
                    <Input placeholder="+1 234 567 890" value={personal.phone} onChange={(e) => setPersonal({ ...personal, phone: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs">Location</Label>
                    <Input placeholder="New York, NY" value={personal.location} onChange={(e) => setPersonal({ ...personal, location: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs">LinkedIn</Label>
                    <Input placeholder="linkedin.com/in/johndoe" value={personal.linkedin} onChange={(e) => setPersonal({ ...personal, linkedin: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs">Website</Label>
                    <Input placeholder="johndoe.com" value={personal.website} onChange={(e) => setPersonal({ ...personal, website: e.target.value })} />
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>

          {/* Summary */}
          <Card>
            <Collapsible open={openSections.summary}>
              <CardHeader className="p-0">
                <SectionHeader id="summary" title={t('builder.summary')} />
              </CardHeader>
              <CollapsibleContent>
                <CardContent className="p-4 pt-0">
                  <div className="mb-2 flex justify-end">
                    <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50" onClick={handleEnhanceSummary} disabled={!summary.trim() || isEnhancingSummary}>
                      <Sparkles className="h-3 w-3" />
                      {isEnhancingSummary ? 'Enhancing...' : 'Optimize with AI'}
                    </Button>
                  </div>
                  <Textarea
                    placeholder="A brief professional summary..."
                    rows={4}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                  />
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>

          {/* Experience */}
          <Card>
            <Collapsible open={openSections.experience}>
              <CardHeader className="p-0">
                <SectionHeader id="experience" title={t('builder.experience')} />
              </CardHeader>
              <CollapsibleContent>
                <CardContent className="space-y-4 p-4 pt-0">
                  {experiences.map((exp, i) => (
                    <div key={i} className="relative space-y-3 rounded-lg border border-border bg-muted/30 p-3">
                      {experiences.length > 1 && (
                        <button
                          onClick={() => setExperiences(experiences.filter((_, idx) => idx !== i))}
                          className="absolute right-2 top-2 text-muted-foreground hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <Label className="text-xs">Job Title</Label>
                          <Input value={exp.title} onChange={(e) => {
                            const updated = [...experiences]; updated[i] = { ...exp, title: e.target.value }; setExperiences(updated);
                          }} />
                        </div>
                        <div>
                          <Label className="text-xs">Company</Label>
                          <Input value={exp.company} onChange={(e) => {
                            const updated = [...experiences]; updated[i] = { ...exp, company: e.target.value }; setExperiences(updated);
                          }} />
                        </div>
                        <div>
                          <Label className="text-xs">Start Date</Label>
                          <Input type="date" value={exp.startDate} onChange={(e) => {
                            const updated = [...experiences]; updated[i] = { ...exp, startDate: e.target.value }; setExperiences(updated);
                          }} />
                        </div>
                        {!exp.current && (
                          <div>
                            <Label className="text-xs">End Date</Label>
                            <Input type="date" value={exp.endDate} onChange={(e) => {
                              const updated = [...experiences]; updated[i] = { ...exp, endDate: e.target.value }; setExperiences(updated);
                            }} />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={exp.current}
                          onChange={(e) => {
                            const updated = [...experiences]; updated[i] = { ...exp, current: e.target.checked }; setExperiences(updated);
                          }}
                          className="rounded"
                        />
                        <Label className="text-xs">Currently Working</Label>
                      </div>
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <Label className="text-xs">Description</Label>
                          <Button variant="ghost" size="sm" className="h-6 gap-1 px-2 text-[10px] text-purple-600 hover:text-purple-700 hover:bg-purple-50" onClick={() => handleEnhanceExperience(i)} disabled={!exp.description.trim() || enhancingExps[i]}>
                            <Sparkles className="h-3 w-3" />
                            {enhancingExps[i] ? 'Enhancing...' : 'Optimize with AI'}
                          </Button>
                        </div>
                        <Textarea rows={3} value={exp.description} onChange={(e) => {
                          const updated = [...experiences]; updated[i] = { ...exp, description: e.target.value }; setExperiences(updated);
                        }} />
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setExperiences([...experiences, { title: '', company: '', startDate: '', endDate: '', current: false, description: '' }])}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t('builder.addExperience')}
                  </Button>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>

          {/* Education */}
          <Card>
            <Collapsible open={openSections.education}>
              <CardHeader className="p-0">
                <SectionHeader id="education" title={t('builder.education')} />
              </CardHeader>
              <CollapsibleContent>
                <CardContent className="space-y-4 p-4 pt-0">
                  {educations.map((edu, i) => (
                    <div key={i} className="relative space-y-3 rounded-lg border border-border bg-muted/30 p-3">
                      {educations.length > 1 && (
                        <button
                          onClick={() => setEducations(educations.filter((_, idx) => idx !== i))}
                          className="absolute right-2 top-2 text-muted-foreground hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <Label className="text-xs">Degree</Label>
                          <Input value={edu.degree} onChange={(e) => {
                            const updated = [...educations]; updated[i] = { ...edu, degree: e.target.value }; setEducations(updated);
                          }} />
                        </div>
                        <div>
                          <Label className="text-xs">School</Label>
                          <Input value={edu.school} onChange={(e) => {
                            const updated = [...educations]; updated[i] = { ...edu, school: e.target.value }; setEducations(updated);
                          }} />
                        </div>
                        <div>
                          <Label className="text-xs">Graduation Date</Label>
                          <Input type="date" value={edu.gradDate} onChange={(e) => {
                            const updated = [...educations]; updated[i] = { ...edu, gradDate: e.target.value }; setEducations(updated);
                          }} />
                        </div>
                        <div>
                          <Label className="text-xs">GPA (optional)</Label>
                          <Input value={edu.gpa} onChange={(e) => {
                            const updated = [...educations]; updated[i] = { ...edu, gpa: e.target.value }; setEducations(updated);
                          }} />
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setEducations([...educations, { degree: '', school: '', gradDate: '', gpa: '' }])}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t('builder.addEducation')}
                  </Button>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>

          {/* Skills */}
          <Card>
            <Collapsible open={openSections.skills}>
              <CardHeader className="p-0">
                <SectionHeader id="skills" title={t('builder.skills')} />
              </CardHeader>
              <CollapsibleContent>
                <CardContent className="p-4 pt-0">
                  <div className="mb-3 flex gap-2">
                    <Input
                      placeholder="Add a skill..."
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                    />
                    <Button variant="outline" size="sm" onClick={addSkill}>
                      {t('common.add')}
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="gap-1 pr-1">
                        {skill}
                        <button onClick={() => setSkills(skills.filter((s) => s !== skill))}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        </div>

        {/* Live Preview */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border p-3">
              <CardTitle className="text-sm">{t('builder.livePreview')}</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom(Math.max(50, zoom - 10))}>
                  <ZoomOut className="h-3.5 w-3.5" />
                </Button>
                <span className="min-w-[3rem] text-center text-xs text-muted-foreground">{zoom}%</span>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom(Math.min(150, zoom + 10))}>
                  <ZoomIn className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="overflow-auto bg-muted/30 p-4">
              <div
                id="resume-preview-container"
                className="mx-auto bg-card shadow-card rounded border border-border"
                style={{
                  width: `${(816 * zoom) / 100}px`,
                  minHeight: `${(1056 * zoom) / 100}px`,
                  padding: `${(48 * zoom) / 100}px`,
                  fontSize: `${(14 * zoom) / 100}px`,
                  lineHeight: 1.5,
                  boxSizing: 'border-box'
                }}
              >
                {personal.name && (
                  <h2 style={{ fontSize: `${(22 * zoom) / 100}px`, fontWeight: 700, marginBottom: `${(4 * zoom) / 100}px` }}>
                    {personal.name}
                  </h2>
                )}
                <div className="flex flex-wrap gap-x-3 text-muted-foreground" style={{ fontSize: `${(10 * zoom) / 100}px`, marginBottom: `${(12 * zoom) / 100}px` }}>
                  {personal.email && <span>{personal.email}</span>}
                  {personal.phone && <span>{personal.phone}</span>}
                  {personal.location && <span>{personal.location}</span>}
                </div>

                {summary && (
                  <div style={{ marginBottom: `${(12 * zoom) / 100}px` }}>
                    <h3 style={{ fontSize: `${(13 * zoom) / 100}px`, fontWeight: 600, borderBottom: '1px solid hsl(var(--border))', paddingBottom: `${(3 * zoom) / 100}px`, marginBottom: `${(6 * zoom) / 100}px` }}>
                      Professional Summary
                    </h3>
                    <p>{summary}</p>
                  </div>
                )}

                {experiences.some((e) => e.title || e.company) && (
                  <div style={{ marginBottom: `${(12 * zoom) / 100}px` }}>
                    <h3 style={{ fontSize: `${(13 * zoom) / 100}px`, fontWeight: 600, borderBottom: '1px solid hsl(var(--border))', paddingBottom: `${(3 * zoom) / 100}px`, marginBottom: `${(6 * zoom) / 100}px` }}>
                      Experience
                    </h3>
                    {experiences.filter((e) => e.title || e.company).map((exp, i) => (
                      <div key={i} style={{ marginBottom: `${(8 * zoom) / 100}px` }}>
                        <div style={{ fontWeight: 600 }}>{exp.title}</div>
                        <div className="text-muted-foreground">{exp.company} {exp.startDate && `· ${exp.startDate}`}{exp.current ? ' – Present' : exp.endDate ? ` – ${exp.endDate}` : ''}</div>
                        {exp.description && (
                          <ul style={{ marginTop: `${(3 * zoom) / 100}px`, paddingLeft: `${(15 * zoom) / 100}px`, listStyleType: 'disc' }}>
                            {exp.description.split('\n').filter(line => line.trim()).map((line, j) => (
                              <li key={j} style={{ paddingBottom: `${(2 * zoom) / 100}px` }}>
                                {line.replace(/^•\s*/, '').trim()}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {educations.some((e) => e.degree || e.school) && (
                  <div style={{ marginBottom: `${(12 * zoom) / 100}px` }}>
                    <h3 style={{ fontSize: `${(13 * zoom) / 100}px`, fontWeight: 600, borderBottom: '1px solid hsl(var(--border))', paddingBottom: `${(3 * zoom) / 100}px`, marginBottom: `${(6 * zoom) / 100}px` }}>
                      Education
                    </h3>
                    {educations.filter((e) => e.degree || e.school).map((edu, i) => (
                      <div key={i} style={{ marginBottom: `${(6 * zoom) / 100}px` }}>
                        <div style={{ fontWeight: 600 }}>{edu.degree}</div>
                        <div className="text-muted-foreground">{edu.school} {edu.gradDate && `· ${edu.gradDate}`} {edu.gpa && `· GPA: ${edu.gpa}`}</div>
                      </div>
                    ))}
                  </div>
                )}

                {skills.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: `${(13 * zoom) / 100}px`, fontWeight: 600, borderBottom: '1px solid hsl(var(--border))', paddingBottom: `${(3 * zoom) / 100}px`, marginBottom: `${(6 * zoom) / 100}px` }}>
                      Skills
                    </h3>
                    <p>{skills.join(' · ')}</p>
                  </div>
                )}

              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
