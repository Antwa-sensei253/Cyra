from django.urls import path
from .views import (
    UserRegistrationView, UserDetailView, 
    ResumeCreateView, ResumeDetailView, ResumeDeleteView, ResumeListView,
    JobMatchView, ProtectedView
)

urlpatterns = [
    path('protected/', ProtectedView.as_view(), name='protected-view'),
    path('register/', UserRegistrationView.as_view(), name='user-register'),
    path('user/', UserDetailView.as_view(), name='user-detail'),
    
    # Resume Management
    path('resume/create/', ResumeCreateView.as_view(), name='resume-create'),
    path('resume/<int:resume_id>/', ResumeDetailView.as_view(), name='resume-detail'),
    path('resume/<int:resume_id>/delete', ResumeDeleteView.as_view(), name='resume-delete'),
    path('resumes/', ResumeListView.as_view(), name='resume-list'),
    
    # Job Matching
    path('job-match/', JobMatchView.as_view(), name='job-match'),
]