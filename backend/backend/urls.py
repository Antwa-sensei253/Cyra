from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi

schema_view = get_schema_view(
    openapi.Info(
        title="Resume Builder API",
        default_version='v1',
        description="API for Resume Builder with AI assistance",
        terms_of_service="https://www.example.com/terms/",
        contact=openapi.Contact(email="contact@example.com"),
        license=openapi.License(name="BSD License"),
    ),
    public=True,
    permission_classes=[permissions.AllowAny],
)


def health(request):
    """Root health check.

    Hugging Face Spaces probes the app on /, so answering with JSON keeps the
    Space healthy instead of logging a 404 on every check.
    """
    return JsonResponse({"status": "ok", "service": "cyra-api"})


urlpatterns = [
    path('', health, name='health'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),  # Your existing API endpoints
    path('api/ai/', include('ai.urls')),  # New AI endpoints
    path('api/auth/', include('auth.urls')),  # Authentication endpoints

    # Swagger URLs
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
]
