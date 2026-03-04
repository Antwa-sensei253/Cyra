import { useState } from 'react';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Trash2, FileText, Download, KeyRound, UserX, ExternalLink } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resumeApi, profileApi, authApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"

const Profile = () => {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: profileData } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
  });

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

  useEffect(() => {
    if (profileData) {
      setProfile({
        name: profileData.name || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        location: profileData.location || '',
        linkedin: profileData.linkedin || '',
        website: profileData.website || '',
      });
      if (profileData.preferences) {
        setJobTitle(profileData.preferences.jobTitle || '');
        setSalary(profileData.preferences.salary || '');
        setRemote(profileData.preferences.remote !== false);
        setIndustries(profileData.preferences.industries || []);
      }
      if (profileData.ai_settings) {
        setAiPhrasing(profileData.ai_settings.aiPhrasing !== false);
        setAiKeywords(profileData.ai_settings.aiKeywords !== false);
        setAiSuggest(profileData.ai_settings.aiSuggest !== false);
      }
    }
  }, [profileData]);

  // Change Password State
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const changePasswordMutation = useMutation({
    mutationFn: (data: Record<string, string>) => authApi.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed successfully');
      setIsPasswordDialogOpen(false);
      setOldPassword('');
      setNewPassword('');
    },
    onError: (error: unknown) => {
      const axiosError = error as AxiosError<{ old_password?: string[]; new_password?: string[] }>;
      const msg = axiosError.response?.data?.old_password?.[0] || axiosError.response?.data?.new_password?.[0] || 'Failed to change password';
      toast.error(msg);
    }
  });

  const handleChangePassword = () => {
    if (!oldPassword || !newPassword) {
      toast.error('Both fields are required');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    changePasswordMutation.mutate({
      old_password: oldPassword,
      new_password: newPassword
    });
  };

  const { data: resumeData, isLoading: isResumesLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: resumeApi.getAll,
  });

  const savedResumes = Array.isArray(resumeData) ? resumeData : (resumeData?.resumes || resumeData?.results || []);

  const deleteResumeMutation = useMutation({
    mutationFn: (id: string | number) => resumeApi.delete(id),
    onSuccess: () => {
      toast.success('Resume deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
    onError: () => toast.error('Failed to delete resume')
  });

  const deleteAccountMutation = useMutation({
    mutationFn: () => authApi.deleteAccount(),
    onSuccess: () => {
      toast.success('Account deleted successfully');
      localStorage.removeItem('token');
      navigate('/login');
    },
    onError: () => toast.error('Failed to delete account')
  });

  const saveProfileMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => profileApi.update(data),
    onSuccess: () => {
      toast.success('Profile saved successfully');
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: () => toast.error('Failed to save profile')
  });

  const handleDeleteAccount = () => {
    deleteAccountMutation.mutate();
  };

  const handleSaveProfile = () => {
    saveProfileMutation.mutate({
      name: profile.name,
      phone: profile.phone,
      location: profile.location,
      linkedin: profile.linkedin,
      website: profile.website,
      preferences: { jobTitle, salary, remote, industries },
      ai_settings: { aiPhrasing, aiKeywords, aiSuggest }
    });
  };

  const handleExportData = () => {
    try {
      const exportObject = {
        profile,
        preferences: { jobTitle, salary, remote, industries },
        aiSettings: { aiPhrasing, aiKeywords, aiSuggest },
        resumes: savedResumes
      };

      const jsonString = JSON.stringify(exportObject, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.href = url;
      downloadAnchorNode.download = "cyra_user_data_export.json";
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      document.body.removeChild(downloadAnchorNode);
      URL.revokeObjectURL(url);

      toast.success("User Data exported successfully!");
    } catch (e) {
      toast.error("Failed to export your data");
    }
  };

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
                  <Label className="text-xs capitalize">{t(`profile.${key}`)}</Label>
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
                  <Label className="text-xs">{t('profile.jobTitle')}</Label>
                  <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                </div>
                <div>
                  <Label className="text-xs">{t('profile.salary')}</Label>
                  <Input type="number" value={salary} onChange={(e) => setSalary(e.target.value)} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">{t('profile.remoteOnly')}</Label>
                <Switch checked={remote} onCheckedChange={setRemote} />
              </div>
              <div>
                <Label className="mb-2 block text-xs">{t('profile.industries')}</Label>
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
                  <p className="text-sm font-medium">{t('profile.aiPhrasing')}</p>
                  <p className="text-xs text-muted-foreground">{t('profile.aiPhrasingDesc')}</p>
                </div>
                <Switch checked={aiPhrasing} onCheckedChange={setAiPhrasing} />
              </div>
              <Separator />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">{t('profile.aiKeywords')}</p>
                  <p className="text-xs text-muted-foreground">{t('profile.aiKeywordsDesc')}</p>
                </div>
                <Switch checked={aiKeywords} onCheckedChange={setAiKeywords} />
              </div>
              <Separator />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">{t('profile.aiSuggest')}</p>
                  <p className="text-xs text-muted-foreground">{t('profile.aiSuggestDesc')}</p>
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
              {isResumesLoading ? (
                <p className="text-sm text-muted-foreground p-3">Loading resumes...</p>
              ) : savedResumes.length === 0 ? (
                <p className="text-sm text-muted-foreground p-3">No resumes created yet.</p>
              ) : (
                savedResumes.map((r: { id: number | string; name: string; created_at: string }) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <div>
                        <p className="text-sm font-medium">{r.name || 'Untitled Resume'}</p>
                        <p className="text-xs text-muted-foreground">ID: {r.id} · {new Date(r.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button asChild variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Link to={`/dashboard/resume-builder/${r.id}`}>
                          <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => deleteResumeMutation.mutate(r.id)}
                        disabled={deleteResumeMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Account Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('profile.account')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2" onClick={handleExportData}>
                <Download className="h-4 w-4" />
                {t('profile.exportData')}
              </Button>
              <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <KeyRound className="h-4 w-4" />
                    {t('profile.changePassword')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('profile.changePassword')}</DialogTitle>
                    <DialogDescription>
                      {t('profile.passwordDesc')}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="old_password">{t('profile.currentPassword')}</Label>
                      <Input
                        id="old_password"
                        type="password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new_password">{t('profile.newPassword')}</Label>
                      <Input
                        id="new_password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      onClick={handleChangePassword}
                      disabled={changePasswordMutation.isPending}
                    >
                      {changePasswordMutation.isPending ? t('profile.updating') : t('profile.updatePassword')}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start gap-2 text-destructive hover:bg-destructive hover:text-destructive-foreground">
                    <UserX className="h-4 w-4" />
                    {t('profile.deleteAccount')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('profile.deleteAccount')}</DialogTitle>
                    <DialogDescription>
                      {t('profile.deleteDesc')}
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button
                      variant="destructive"
                      type="button"
                      onClick={handleDeleteAccount}
                      disabled={deleteAccountMutation.isPending}
                    >
                      {deleteAccountMutation.isPending ? t('profile.deleting') : t('profile.confirmDelete')}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-8">
        <Button
          size="lg"
          className="w-full sm:w-auto"
          onClick={handleSaveProfile}
          disabled={saveProfileMutation.isPending}
        >
          {saveProfileMutation.isPending ? 'Saving...' : t('profile.save')}
        </Button>
      </div>
    </div>
  );
};

export default Profile;
