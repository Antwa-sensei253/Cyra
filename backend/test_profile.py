import sys
import os

# Append project dir so django can import settings
sys.path.append('/app')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

import django
django.setup()

from django.contrib.auth import get_user_model
from api.models import Profile

User = get_user_model()
user = User.objects.filter(email='testuser@example.com').first()
if user and hasattr(user, 'profile'):
    print(f"PREFERENCES: {user.profile.preferences}")
    print(f"AI_SETTINGS: {user.profile.ai_settings}")
else:
    print("User or Profile not found.")
