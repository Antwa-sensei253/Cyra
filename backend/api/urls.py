from django.urls import path
from .views import (
    UserRegistrationView, UserDetailView, 
    ResumeCreateView, ResumeDetailView, ResumeDeleteView, ResumeListView,
    JobMatchView, ProtectedView,UserPasswordResetView, UserPasswordResetConfirmView, verifyEmailView,ResumeExportView
)

urlpatterns = [
    path('protected/', ProtectedView.as_view(), name='protected-view'),
    path('register/', UserRegistrationView.as_view(), name='user-register'),
    path('user/', UserDetailView.as_view(), name='user-detail'),
    path('password-reset/', UserPasswordResetView.as_view(), name='password-reset'),
    path('password-reset/confirm/', UserPasswordResetConfirmView.as_view(), name='password-reset-confirm'),
    path('verify-email/', verifyEmailView.as_view(), name='verify-email'),

    # Resume Management
    path('resume/create/', ResumeCreateView.as_view(), name='resume-create'),
    path('resume/<int:resume_id>/', ResumeDetailView.as_view(), name='resume-detail'),
    path('resume/<int:resume_id>/delete', ResumeDeleteView.as_view(), name='resume-delete'),
    path('resumes/', ResumeListView.as_view(), name='resume-list'),
    path('resume/export/<int:resume_id>/', ResumeExportView.as_view(), name='resume-export'),
    # Job Matching
    path('job-match/', JobMatchView.as_view(), name='job-match'),
]