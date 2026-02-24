from django.urls import path
from .views import (
    UserRegistrationView, UserDetailView,
     ProtectedView, LoginView, LogoutView
)

urlpatterns = [
    path('protected/', ProtectedView.as_view(), name='protected-view'),
    path('register/', UserRegistrationView.as_view(), name='user-register'),
    path('user/', UserDetailView.as_view(), name='user-detail'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
]