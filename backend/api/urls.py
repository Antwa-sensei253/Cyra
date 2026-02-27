from django.urls import path
from .views import (
    ResumeCreateView, ResumeDetailView, ResumeDeleteView, ResumeListView,
    ResumeExportView, UserProfileView
)

urlpatterns = [
    # Profile
    path('user/profile/', UserProfileView.as_view(), name='user-profile'),

    # Resume Management
    path('resumes/create/', ResumeCreateView.as_view(), name='resume-create'),
    path('resumes/<int:resume_id>/', ResumeDetailView.as_view(), name='resume-detail'),
    path('resumes/<int:resume_id>/delete/', ResumeDeleteView.as_view(), name='resume-delete'),
    path('resumes/', ResumeListView.as_view(), name='resume-list'),
    path('resumes/<int:resume_id>/export/', ResumeExportView.as_view(), name='resume-export'),
]