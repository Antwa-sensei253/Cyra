from django.http import HttpResponseBadRequest
import requests
from django.shortcuts import redirect
from django.contrib.auth import get_user_model
from django.views import View
from django.conf import settings
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
from auth.serializers import UserRegistrationSerializer
from auth.serializers import LoginSerializer
from rest_framework.authtoken.models import Token  # Added Token import
from drf_yasg.utils import swagger_auto_schema
from django.contrib.auth.views import LoginView
from django.contrib.auth import authenticate


User = get_user_model()
    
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






    permission_classes = [AllowAny]

    @swagger_auto_schema(
        request_body=LoginSerializer,
        operation_description="User login endpoint",
        responses={
            200: "Login successful",
            400: "Invalid credentials"
        }
    )
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            username = serializer.validated_data['username']
            password = serializer.validated_data['password']
            user = authenticate(request, username=username, password=password)
            if user is not None:
                token, created = Token.objects.get_or_create(user=user)
                return Response({
                    "message": "Login successful!",
                    "token": token.key
                }, status=status.HTTP_200_OK)
            else:
                return Response({"error": "Invalid username or password."}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)