from django.db import models
from django.contrib.auth.models import User

class Resume(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=255, default="My Resume")  # ✅ NEW
    file = models.FileField(upload_to='resumes/', null=True, blank=True)
    content = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    ats_analysis_date = models.DateTimeField(null=True, blank=True)
    ats_score = models.IntegerField(null=True, blank=True)  # NEW
    job_match_date = models.DateTimeField(null=True, blank=True)
    job_match_score = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.username} - {self.name}"

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    name = models.CharField(max_length=255, blank=True)
    image = models.ImageField(upload_to='profile_images/', null=True, blank=True)
    educations = models.JSONField(default=list, blank=True)
    phone = models.CharField(max_length=50, blank=True)
    location = models.CharField(max_length=255, blank=True)
    linkedin = models.URLField(blank=True)
    website = models.URLField(blank=True)
    preferences = models.JSONField(default=dict, blank=True)
    ai_settings = models.JSONField(default=dict, blank=True)
    is_email_verified = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.user.username}'s Profile"

# Signal to create a profile automatically when a user is created
from django.db.models.signals import post_save
from django.dispatch import receiver

@receiver(post_save, sender=User)
def create_or_update_user_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.create(user=instance)
    instance.profile.save()

class JobMatchReport(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='job_matches')
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE, related_name='job_matches')
    job_description = models.TextField()
    match_score = models.IntegerField()
    analysis_data = models.JSONField(help_text="Full breakdown of the ATS analysis")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Job Match {self.id} - Score: {self.match_score}% - User: {self.user.username}"
