from django.contrib import admin
from django.urls import path, include
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from rest_framework import permissions
from rest_framework.authtoken.views import obtain_auth_token  # Import obtain_auth_token
from api.views import GoogleLoginView

# Swagger Schema View
schema_view = get_schema_view(
   openapi.Info(
      title="API",
      default_version='v1',
      description="Test description",
      terms_of_service="https://www.google.com/policies/terms/",
      contact=openapi.Contact(email="contact@snippets.local"),
      license=openapi.License(name="BSD License"),
   ),
   public=True,
   permission_classes=(permissions.AllowAny,),
)

urlpatterns = [
   path('admin/', admin.site.urls),
   path('oauth/', include('oauth2_provider.urls', namespace='oauth2_provider')),  # OAuth Toolkit URLs
   path('auth/callback/', GoogleLoginView.as_view(), name='google-callback'),  # Callback URL
   path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),  # Swagger UI
   path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),  # ReDoc UI
   path('api-token-auth/', obtain_auth_token, name='api_token_auth'),
   path('api/', include('api.urls')),  # API URLs
] 