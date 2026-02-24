from django.urls import path
from .views import (
    ResumeCreateView, ResumeDetailView, ResumeDeleteView, ResumeListView,
    JobMatchView,ResumeExportView, UserProfileView
)

urlpatterns = [
    # Profile
    path('profile/', UserProfileView.as_view(), name='user-profile'),

    # Resume Management
    path('resume/create/', ResumeCreateView.as_view(), name='resume-create'),
    path('resume/<int:resume_id>/', ResumeDetailView.as_view(), name='resume-detail'),
    path('resume/<int:resume_id>/delete', ResumeDeleteView.as_view(), name='resume-delete'),
    path('resumes/', ResumeListView.as_view(), name='resume-list'),
    path('resume/export/<int:resume_id>/', ResumeExportView.as_view(), name='resume-export'),
    # Job Matching
    path('job-match/', JobMatchView.as_view(), name='job-match'),
]