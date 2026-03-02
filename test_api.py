import requests
import json
import uuid

base_url = "http://localhost:8000/api"

# Register a new user
unique_id = str(uuid.uuid4())[:8]
email = f"testuser_{unique_id}@example.com"
password = "TestPassword123!"

reg_data = {
    "email": email,
    "password": password,
    "first_name": "Test",
    "last_name": "User"
}

reg_response = requests.post(f"{base_url}/auth/register/", json=reg_data)

login_response = requests.post(f"{base_url}/auth/login/", json={"email": email, "password": password})
token = login_response.json().get('token')

# Call ATS Analyzer
url = f"{base_url}/ai/analyze/ats/"
file_path = "c:/Users/Antwa/Desktop/project_cyra_client/Cyra_backend_client/test_resume.pdf"

with open(file_path, 'rb') as f:
    files = {'resume_file': ('test_resume.pdf', f, 'application/pdf')}
    data = {'analysis_type': 'enhanced'}
    headers = {'Authorization': f'Token {token}'}
    
    response = requests.post(url, files=files, data=data, headers=headers)
    
    print(f"ATS Status: {response.status_code}")
    print(f"ATS Response: {response.text}")
