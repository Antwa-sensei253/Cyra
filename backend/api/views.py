from django.http import HttpResponseBadRequest
import requests
from django.shortcuts import redirect
from django.contrib.auth import get_user_model
from django.views import View
from django.conf import settings
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import login
from rest_framework import status
from .serializers import UserRegistrationSerializer
from rest_framework.authtoken.models import Token  # Added Token import
from drf_yasg.utils import swagger_auto_schema

User = get_user_model()
class GoogleLoginView(View):
    def get(self, request):
        code = request.GET.get('code')
        if not code:
            return HttpResponseBadRequest("Missing authorization code")

        # Exchange code for token
        token_url = 'https://oauth2.googleapis.com/token'
        data = {
            'code': code,
            'client_id': settings.GOOGLE_OAUTH2_CLIENT_ID,
            'client_secret': settings.GOOGLE_OAUTH2_CLIENT_SECRET,
            'redirect_uri': settings.GOOGLE_OAUTH2_REDIRECT_URI,
            'grant_type': 'authorization_code',
        }
        response = requests.post(token_url, data=data)
        token_data = response.json()

        if 'access_token' not in token_data:
            return HttpResponseBadRequest("Failed to obtain access token")

        access_token = token_data['access_token']

        # Fetch user profile
        profile_url = 'https://www.googleapis.com/oauth2/v1/userinfo'
        headers = {'Authorization': f'Bearer {access_token}'}
        profile_response = requests.get(profile_url, headers=headers)
        profile_data = profile_response.json()

        # Authenticate or create user
        email = profile_data.get('email')
        if not email:
            return HttpResponseBadRequest("No email in profile data")

        user, created = User.objects.get_or_create(email=email)
        if created:
            user.username = profile_data.get('name', email)
            user.set_unusable_password()
            user.save()

        # Log the user in
        login(request, user)  # This should now work

        # Redirect to a success page
        return redirect('/')
    
class ProtectedView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"message": "This is a protected endpoint!"})
    
class UserRegistrationView(APIView):
    permission_classes = [AllowAny]

    @swagger_auto_schema(
        request_body=UserRegistrationSerializer,
        operation_description="Register a new user account",
        responses={
            201: "User created successfully",
            400: "Invalid input data"
        }
    )
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, created = Token.objects.get_or_create(user=user)
            return Response(
                {
                    "message": "User registered successfully!",
                    "token": token.key
                },
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class UserDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "phone": user.phone,
            "linkedin": user.linkedin,
            "profile_picture": user.profile_picture.url if user.profile_picture else None,
        })

class UserPasswordResetView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        # Logic to send a password reset email
        return Response({"message": "Password reset email sent successfully!"})
class UserPasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        # Logic to reset the password
        return Response({"message": "Password reset successfully!"})
class verifyEmailView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        # Logic to verify email
        return Response({"message": "Email verified successfully!"})
class ResumeCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Logic to create a resume
        return Response({"message": "Resume created successfully!"})

class ResumeDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, resume_id):
        # Logic to fetch a specific resume
        return Response({"message": f"Resume {resume_id} details fetched successfully!"})

class ResumeDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, resume_id):
        # Logic to delete a specific resume
        return Response({"message": f"Resume {resume_id} deleted successfully!"})

class ResumeListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Logic to list all resumes for the user
        return Response({"message": "List of resumes fetched successfully!"})

class JobMatchView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Logic to match a resume with a job
        return Response({"message": "Job match analysis completed successfully!"})

class ResumeExportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, resume_id):
        # Logic to export a resume
        return Response({"message": f"Resume {resume_id} exported successfully!"})