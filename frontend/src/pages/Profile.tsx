import { useState } from 'react';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Trash2, FileText, Download, KeyRound, UserX } from 'lucide-react';

const Profile = () => {
  const { t } = useLanguage();
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1 234 567 890',
    location: 'New York, NY',
    linkedin: 'linkedin.com/in/johndoe',
    website: 'johndoe.com',
  });
  const [jobTitle, setJobTitle] = useState('Software Engineer');
  const [salary, setSalary] = useState('80000');
  const [remote, setRemote] = useState(true);
  const [industries, setIndustries] = useState(['Technology', 'Finance']);
  const [aiPhrasing, setAiPhrasing] = useState(true);
  const [aiKeywords, setAiKeywords] = useState(true);
  const [aiSuggest, setAiSuggest] = useState(false);

  const savedResumes = [
    { name: 'Software Engineer Resume', updated: '2 hours ago', score: 92 },
    { name: 'Product Manager CV', updated: '1 day ago', score: 78 },
  ];

  return (
    <div className="container py-8">
      <h1 className="mb-6 text-2xl font-bold">{t('profile.title')}</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Personal */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('profile.personal')}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {Object.entries(profile).map(([key, val]) => (
                <div key={key}>
                  <Label className="text-xs capitalize">{key}</Label>
                  <Input
                    value={val}
                    onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Job Prefs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('profile.preferences')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-xs">Desired Job Title</Label>
                  <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                </div>
                <div>
                  <Label className="text-xs">Minimum Salary</Label>
                  <Input type="number" value={salary} onChange={(e) => setSalary(e.target.value)} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Remote Work Only</Label>
                <Switch checked={remote} onCheckedChange={setRemote} />
              </div>
              <div>
                <Label className="mb-2 block text-xs">Preferred Industries</Label>
                <div className="flex flex-wrap gap-2">
                  {industries.map((ind) => (
                    <Badge key={ind} variant="secondary" className="gap-1 pr-1">
                      {ind}
                      <button onClick={() => setIndustries(industries.filter((i) => i !== ind))}>
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('profile.aiSettings')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-0">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">Enhance Phrasing</p>
                  <p className="text-xs text-muted-foreground">AI suggests better wording</p>
                </div>
                <Switch checked={aiPhrasing} onCheckedChange={setAiPhrasing} />
              </div>
              <Separator />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">Auto-Optimize Keywords</p>
                  <p className="text-xs text-muted-foreground">Auto-optimize for job matches</p>
                </div>
                <Switch checked={aiKeywords} onCheckedChange={setAiKeywords} />
              </div>
              <Separator />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">Suggest Improvements</p>
                  <p className="text-xs text-muted-foreground">Get AI tips while building</p>
                </div>
                <Switch checked={aiSuggest} onCheckedChange={setAiSuggest} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Saved Resumes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('profile.savedResumes')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {savedResumes.map((r, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.updated}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">{r.score}%</Badge>
                    <button className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Account Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('profile.account')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Download className="h-4 w-4" />
                {t('profile.exportData')}
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <KeyRound className="h-4 w-4" />
                {t('profile.changePassword')}
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 text-destructive hover:bg-destructive hover:text-destructive-foreground">
                <UserX className="h-4 w-4" />
                {t('profile.deleteAccount')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-8">
        <Button size="lg" className="w-full sm:w-auto">{t('profile.save')}</Button>
      </div>
    </div>
  );
};

export default Profile;
