from django.http import HttpResponseBadRequest
import requests
from django.shortcuts import redirect
from django.contrib.auth import get_user_model  # Import get_user_model
from django.views import View
from django.conf import settings
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import login


class ProtectedView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"message": "This is a protected endpoint!"})
    
User = get_user_model()  # Now this will work


from django.contrib.auth import login  # Add this import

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