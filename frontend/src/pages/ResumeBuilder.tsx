import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Plus, X, Lightbulb, Save, FileDown, ZoomIn, ZoomOut } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { resumeApi } from '@/lib/api-client';
import { toast } from 'sonner';

interface Experience {
  title: string; company: string; startDate: string; endDate: string; current: boolean; description: string;
}
interface Education {
  degree: string; school: string; gradDate: string; gpa: string;
}

const ResumeBuilder = () => {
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
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    if (resumeQuery?.content && !hasHydrated) {
      try {
        const content = JSON.parse(resumeQuery.content);
        if (content.personal) setPersonal(content.personal);
        if (content.summary) setSummary(content.summary);
        if (content.experiences) setExperiences(content.experiences);
        if (content.educations) setEducations(content.educations);
        if (content.skills) setSkills(content.skills);
        setHasHydrated(true);
      } catch (e) {
        console.error("Failed to parse resume content:", e);
      }
    }
  }, [resumeQuery?.content, hasHydrated]);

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

  const handleExportPdf = () => {
    setIsExporting(true);
    const originalZoom = zoom;

    // Set zoom to 100% so the printed layout is exactly 1:1 scale
    setZoom(100);

    // Provide enough time (800ms) for React to fully commit DOM style updates before capture
    setTimeout(() => {
      window.print();

      // Restore the UI
      setZoom(originalZoom);
      setIsExporting(false);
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
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('builder.title')}</h1>
          <p className="text-xs text-muted-foreground">{t('builder.autoSaved')} · just now</p>
        </div>
        <div className="flex gap-2">
          {isFetchingResume && <span className="text-xs text-muted-foreground mr-2 self-center">Loading Data...</span>}
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleSaveDraft} disabled={createResumeMutation.isPending || updateResumeMutation.isPending}>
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
                        <Label className="text-xs">Description</Label>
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
                        {exp.description && <p style={{ marginTop: `${(3 * zoom) / 100}px` }}>{exp.description}</p>}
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

                {!personal.name && !summary && skills.length === 0 && (
                  <div className="flex h-64 items-center justify-center text-muted-foreground" style={{ fontSize: `${(14 * zoom) / 100}px` }}>
                    Start typing to see your resume preview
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
