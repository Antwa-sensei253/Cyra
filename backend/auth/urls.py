from django.urls import path
from .views import (
    UserRegistrationView,
    UserDetailView,
    ProtectedView,
    LoginView,
    LogoutView,
    RequestPasswordResetView,
    ResetPasswordConfirmView,
    RequestEmailVerificationView,
    VerifyEmailView,
    ChangePasswordView
)

urlpatterns = [
    path('protected/', ProtectedView.as_view(), name='protected-view'),
    path('register/', UserRegistrationView.as_view(), name='user-register'),
    path('user/', UserDetailView.as_view(), name='user-detail'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('password-reset/', RequestPasswordResetView.as_view(), name='password_reset'),
    path('password-reset/confirm/', ResetPasswordConfirmView.as_view(), name='password_reset_confirm'),
    path('email-verify/', RequestEmailVerificationView.as_view(), name='email_verify'),
    path('email-verify/confirm/', VerifyEmailView.as_view(), name='email_verify_confirm'),
    path('password-change/', ChangePasswordView.as_view(), name='password_change'),
]