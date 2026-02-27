import requests

url = "http://localhost:8000/api/user/profile/"

payload = {
    "name": "Test User",
    "preferences": {
        "jobTitle": "Engineer",
        "salary": "98000",
        "remote": True,
        "industries": ["Tech"]
    },
    "ai_settings": {
        "aiPhrasing": False
    }
}

# Need to authenticate. We'll use the token from before.
import sys
import os
sys.path.append('/app')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
import django
django.setup()
from rest_framework.authtoken.models import Token
token = Token.objects.first()

headers = {
    "Authorization": f"Token {token.key}",
    "Content-Type": "application/json"
}

response = requests.patch(url, json=payload, headers=headers)
print("STATUS CODE:", response.status_code)
print("RESPONSE:", response.json())
