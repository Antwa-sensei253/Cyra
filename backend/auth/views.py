from django.contrib.auth import get_user_model, authenticate
from auth.authentication import ExpiringTokenAuthentication
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.throttling import AnonRateThrottle
from drf_yasg.utils import swagger_auto_schema

from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings

from auth.serializers import (
    UserRegistrationSerializer, 
    LoginSerializer,
    RequestPasswordResetSerializer,
    ResetPasswordConfirmSerializer,
    RequestEmailVerificationSerializer,
    VerifyEmailSerializer,
    ChangePasswordSerializer
)

User = get_user_model()


class UserDetailView(APIView):
    authentication_classes = [ExpiringTokenAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            "email": user.email,
        })

    @swagger_auto_schema(
        operation_description="Delete current user account",
        responses={200: "User deleted successfully", 401: "Unauthorized"},
    )
    def delete(self, request):
        user = request.user
        user.delete()
        return Response({"message": "User account permanently deleted."}, status=status.HTTP_200_OK)


class ProtectedView(APIView):
    authentication_classes = [ExpiringTokenAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"message": "This is a protected endpoint!"})


class UserRegistrationView(APIView):
    authentication_classes = [ExpiringTokenAuthentication]
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    @swagger_auto_schema(
        request_body=UserRegistrationSerializer,
        operation_description="Register a new user account",
        responses={
            201: "User created successfully",
            400: "Invalid input data",
        },
    )
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, created = Token.objects.get_or_create(user=user)
            return Response(
                {
                    "message": "User registered successfully!",
                    "token": token.key,
                },
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    authentication_classes = [ExpiringTokenAuthentication]
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    @swagger_auto_schema(
        request_body=LoginSerializer,
        operation_description="User login endpoint",
        responses={
            200: "Login successful",
            400: "Invalid credentials",
        },
    )
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data["email"]
            password = serializer.validated_data["password"]

            user = authenticate(request, username=email, password=password)
            if user is not None:
                # Delete existing token to force a new one
                Token.objects.filter(user=user).delete()
                token = Token.objects.create(user=user)
                return Response(
                    {
                        "message": "Login successful!",
                        "token": token.key,
                    },
                    status=status.HTTP_200_OK,
                )

            return Response(
                {"error": "Invalid username or password."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LogoutView(APIView):
    authentication_classes = [ExpiringTokenAuthentication]
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        operation_description="User logout endpoint",
        responses={
            200: "Logout successful",
            401: "Unauthorized",
        },
    )
    def post(self, request):
        try:
            request.user.auth_token.delete()
            return Response(
                {"message": "Logout successful!"},
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {"error": "Something went wrong while logging out."},
                status=status.HTTP_400_BAD_REQUEST
            )

class RequestPasswordResetView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    @swagger_auto_schema(
        request_body=RequestPasswordResetSerializer,
        responses={200: "Password reset link sent"},
    )
    def post(self, request):
        serializer = RequestPasswordResetSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            try:
                user = User.objects.get(email=email)
                uid = urlsafe_base64_encode(force_bytes(user.pk))
                token = default_token_generator.make_token(user)
                
                frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173').rstrip('/')
                reset_link = f"{frontend_url}/reset-password/{uid}/{token}/"

                # Fail with a clear message when SMTP is not configured.
                settings.require_email_settings()
                send_mail(
                    "Password Reset Request",
                    f"Reset your password using this link: {reset_link}",
                    "noreply@aijobmatcher.com",
                    [email],
                    fail_silently=False,
                )
            except User.DoesNotExist:
                pass # Don't reveal if user exists to prevent email enumeration
                
            return Response({"message": "If an account with this email exists, a password reset link has been sent."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ResetPasswordConfirmView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    @swagger_auto_schema(
        request_body=ResetPasswordConfirmSerializer,
        responses={200: "Password has been reset", 400: "Invalid token or data"},
    )
    def post(self, request):
        serializer = ResetPasswordConfirmSerializer(data=request.data)
        if serializer.is_valid():
            uid = serializer.validated_data['uid']
            token = serializer.validated_data['token']
            new_password = serializer.validated_data['new_password']
            
            try:
                uid_decoded = force_str(urlsafe_base64_decode(uid))
                user = User.objects.get(pk=uid_decoded)
            except (TypeError, ValueError, OverflowError, User.DoesNotExist):
                user = None

            if user is not None and default_token_generator.check_token(user, token):
                user.set_password(new_password)
                user.save()
                return Response({"message": "Password has been reset successfully."}, status=status.HTTP_200_OK)
            else:
                return Response({"error": "Invalid token or user ID."}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class RequestEmailVerificationView(APIView):
    authentication_classes = [ExpiringTokenAuthentication]
    permission_classes = [IsAuthenticated]
    throttle_classes = [AnonRateThrottle]

    @swagger_auto_schema(
        responses={200: "Verification email sent"},
    )
    def post(self, request):
        user = request.user
        
        # Check if already verified
        if hasattr(user, 'profile') and user.profile.is_email_verified:
            return Response({"message": "Email is already verified."}, status=status.HTTP_400_BAD_REQUEST)

        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173').rstrip('/')
        verify_link = f"{frontend_url}/verify-email/{uid}/{token}/"

        # Fail with a clear message when SMTP is not configured.
        settings.require_email_settings()
        send_mail(
            "Verify your email",
            f"Please verify your email using this link: {verify_link}",
            "noreply@aijobmatcher.com",
            [user.email],
            fail_silently=False,
        )
        return Response({"message": "Verification email sent."}, status=status.HTTP_200_OK)

class VerifyEmailView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    @swagger_auto_schema(
        request_body=VerifyEmailSerializer,
        responses={200: "Email successfully verified", 400: "Invalid link"},
    )
    def post(self, request):
        serializer = VerifyEmailSerializer(data=request.data)
        if serializer.is_valid():
            uid = serializer.validated_data['uid']
            token = serializer.validated_data['token']
            
            try:
                uid_decoded = force_str(urlsafe_base64_decode(uid))
                user = User.objects.get(pk=uid_decoded)
            except (TypeError, ValueError, OverflowError, User.DoesNotExist):
                user = None

            if user is not None and default_token_generator.check_token(user, token):
                profile = getattr(user, 'profile', None)
                if profile:
                    profile.is_email_verified = True
                    profile.save()
                    return Response({"message": "Email successfully verified."}, status=status.HTTP_200_OK)
                return Response({"error": "User profile not found."}, status=status.HTTP_400_BAD_REQUEST)
            else:
                return Response({"error": "Invalid verification link."}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ChangePasswordView(APIView):
    authentication_classes = [ExpiringTokenAuthentication]
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        request_body=ChangePasswordSerializer,
        responses={200: "Password changed successfully", 400: "Invalid old password or data"},
    )
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if serializer.is_valid():
            user = request.user
            if not user.check_password(serializer.validated_data['old_password']):
                return Response({"old_password": ["Wrong password."]}, status=status.HTTP_400_BAD_REQUEST)
            
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            return Response({"message": "Password updated successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
