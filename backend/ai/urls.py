from django.urls import path
from .views import GenerateResumeContentView, EnhanceContentView, JobMatchAnalysisView
from .views import AnalyzeResumeView, CourseRecommendationView

urlpatterns = [
    path('generate-resume/', GenerateResumeContentView.as_view(), name='generate-resume'),
    path('enhance-content/', EnhanceContentView.as_view(), name='enhance-content'),
    path('job-match-analysis/', JobMatchAnalysisView.as_view(), name='job-match-analysis'),
    path('analyze-resume/', AnalyzeResumeView.as_view(), name='analyze-resume'),
    path('course-recommendations/', CourseRecommendationView.as_view(), name='course-recommendations'),

]