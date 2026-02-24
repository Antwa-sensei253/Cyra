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
from auth.serializers import UserRegistrationSerializer, LoginSerializer
from rest_framework.authtoken.models import Token
from drf_yasg.utils import swagger_auto_schema
from django.contrib.auth import authenticate
from api.models import Resume

from api.serializers import ResumeCreateSerializer, ProfileSerializer  # ✅ NEW
from api.models import Resume, Profile
from rest_framework import generics

User = get_user_model()

# ---------------- User Views ----------------
class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        # Always return the profile of the currently authenticated user.
        # Use get_or_create to gracefully handle existing users who don't have a profile yet.
        profile, created = Profile.objects.get_or_create(user=self.request.user)
        return profile
class UserDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            "email": user.email,
        })


# ---------------- Resume Views ----------------
class ResumeCreateView(APIView):
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        request_body=ResumeCreateSerializer,
        operation_description="Create a resume for the authenticated user",
        responses={200: "Resume created successfully", 400: "Bad request"}
    )
    def post(self, request):
        name = request.data.get("name", "My Resume")
        content = request.data.get("content")

        if not content:
            return Response({"error": "Resume content is required."}, status=status.HTTP_400_BAD_REQUEST)

        resume = Resume.objects.create(
            user=request.user,
            name=name,
            content=content
        )

        return Response({"message": "Resume created successfully!", "resume_id": resume.id})


class ResumeDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, resume_id):
        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
            return Response({
                "id": resume.id,
                "name": resume.name,
                "content": resume.content,
                "created_at": resume.created_at
            })
        except Resume.DoesNotExist:
            return Response({"error": "Resume not found."}, status=status.HTTP_404_NOT_FOUND)


class ResumeDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, resume_id):
        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
            resume.delete()
            return Response({"message": f"Resume {resume_id} deleted successfully!"})
        except Resume.DoesNotExist:
            return Response({"error": "Resume not found."}, status=status.HTTP_404_NOT_FOUND)


class ResumeListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        resumes = Resume.objects.filter(user=request.user)
        data = [
            {"id": r.id, "name": r.name, "created_at": r.created_at} for r in resumes
        ]
        return Response({"resumes": data})


class JobMatchView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        content = request.data.get("content")
        if not content:
            return Response({"error": "Resume content is required."}, status=status.HTTP_400_BAD_REQUEST)

        # --- تحليل الريسوم هنا ---
        analyzed_content = f"Analyzed: {content}"

        resume = Resume.objects.create(
            user=request.user,
            name=request.data.get("name", "Analyzed Resume"),
            content=analyzed_content
        )

        return Response({
            "message": "Job match analysis completed and resume saved successfully!",
            "resume_id": resume.id
        })


class ResumeExportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, resume_id):
        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
            return Response({
                "id": resume.id,
                "name": resume.name,
                "content": resume.content
            })
        except Resume.DoesNotExist:
            return Response({"error": "Resume not found."}, status=status.HTTP_404_NOT_FOUND)


# ---------------- Auth Views ----------------
class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    @swagger_auto_schema(
        request_body=LoginSerializer,
        operation_description="User login endpoint",
        responses={200: "Login successful", 400: "Invalid credentials"}
    )
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            password = serializer.validated_data['password']
            user = authenticate(request, username=email, password=password)

            if user is not None:
                token, created = Token.objects.get_or_create(user=user)
                return Response({
                    "message": "Login successful!",
                    "token": token.key
                }, status=status.HTTP_200_OK)

            return Response({"error": "Invalid username or password."}, status=status.HTTP_400_BAD_REQUEST)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
