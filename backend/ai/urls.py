from django.urls import path
from .views import GenerateResumeContentView, EnhanceContentView, JobMatchAnalysisView
from .views import AnalyzeResumeView, CourseRecommendationView, ParseResumeView

urlpatterns = [
    path('generate-resume/', GenerateResumeContentView.as_view(), name='generate-resume'),
    path('enhance-content/', EnhanceContentView.as_view(), name='enhance-content'),
    path('analyze/job-match/', JobMatchAnalysisView.as_view(), name='job-match-analysis'),
    path('analyze/ats/', AnalyzeResumeView.as_view(), name='analyze-resume'),
    path('parse-resume/', ParseResumeView.as_view(), name='parse-resume'),
    path('course-recommendations/', CourseRecommendationView.as_view(), name='course-recommendations'),

]