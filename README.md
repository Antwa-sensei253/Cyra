# AI-Job-Matcher
## AI Job Matcher API Guide using Postman

### Prerequisites

1. [Postman](https://www.postman.com/downloads/) installed on your computer
2. Access to the AI Job Matcher API
3. Basic understanding of HTTP requests

## Setting Up Postman

### 1. Install and Open Postman

Download and install Postman from [postman.com](https://www.postman.com/downloads/), then open the application.

### 2. Create a New Collection

1. Click on "Collections" in the sidebar
2. Click the "+" button to create a new collection
3. Name it "AI Job Matcher API"
4. Click "Create"

## API Endpoints

Based on the GitHub repository structure, here are the main endpoints we'll be working with:

### Authentication Endpoints

1. **Register User**
   - Method: POST
   - URL: `{base_url}/api/auth/register`

2. **Login User**
   - Method: POST
   - URL: `{base_url}/api/auth/login`

### Job and Resume Endpoints

1. **Upload Resume**
   - Method: POST
   - URL: `{base_url}/api/resumes`

2. **Get Job Matches**
   - Method: GET
   - URL: `{base_url}/api/matches`

3. **Get Job Details**
   - Method: GET
   - URL: `{base_url}/api/jobs/{jobId}`

## Creating Requests in Postman

### 1. Setting the Base URL

Create an environment variable for the base URL:

1. Click on "Environments" in the sidebar
2. Click the "+" button to create a new environment
3. Name it "AI Job Matcher"
4. Add a variable:
   - Variable: `base_url`
   - Initial Value: The base URL of the deployed API (e.g., `https://ai-job-matcher-api.herokuapp.com`)
5. Click "Save"
6. Select the "AI Job Matcher" environment from the dropdown in the top right

### 2. User Registration

1. In your collection, click the "..." menu button and select "Add Request"
2. Name it "Register User"
3. Set the request type to "POST"
4. Set the URL to: `{{base_url}}/api/auth/register`
5. Go to the "Body" tab
6. Select "raw" and "JSON" format
7. Add the following JSON:
   ```json
   {
     "username": "your_username",
     "email": "your_email@example.com",
     "password": "your_password"
   }
   ```
8. Click "Save" and then "Send" to test the request

### 3. User Login

1. Add a new request and name it "Login User"
2. Set the request type to "POST"
3. Set the URL to: `{{base_url}}/api/auth/login`
4. In the "Body" tab with "raw" and "JSON" format, add:
   ```json
   {
     "email": "your_email@example.com",
     "password": "your_password"
   }
   ```
5. Click "Save" and "Send"
6. The response should include a token. Copy this token for use in subsequent requests

### 4. Store Authentication Token

1. Go to the "Tests" tab in your login request
2. Add the following script to automatically save the token:
   ```javascript
   if (pm.response.code === 200) {
     var jsonData = pm.response.json();
     pm.environment.set("authToken", jsonData.token);
   }
   ```
3. Send the request again to save the token

### 5. Upload Resume

1. Add a new request and name it "Upload Resume"
2. Set the request type to "POST"
3. Set the URL to: `{{base_url}}/api/resumes`
4. Go to the "Authorization" tab
5. Select "Bearer Token" from the dropdown
6. In the Token field, enter: `{{authToken}}`
7. Go to the "Body" tab
8. Select "form-data"
9. Add a key named "resume" with type "File" and select your resume PDF
10. Click "Save" and "Send"

### 6. Get Job Matches

1. Add a new request and name it "Get Job Matches"
2. Set the request type to "GET"
3. Set the URL to: `{{base_url}}/api/matches`
4. Set the Authorization to Bearer Token with `{{authToken}}`
5. Click "Save" and "Send"
6. The response should include a list of job matches based on your resume

### 7. Get Job Details

1. Add a new request and name it "Get Job Details"
2. Set the request type to "GET"
3. Set the URL to: `{{base_url}}/api/jobs/{jobId}`
   - Replace `{jobId}` with an actual job ID from your matches
4. Set the Authorization to Bearer Token with `{{authToken}}`
5. Click "Save" and "Send"
6. The response should include detailed information about the selected job

## Testing the API Flow

To properly test the complete API flow:

1. Register a new user (or login if already registered)
2. Use the received token for all subsequent requests
3. Upload your resume
4. Get job matches based on your resume
5. Get details for specific jobs from your matches

## Troubleshooting

If you encounter issues:

1. **Authentication errors**: Make sure your token is valid and properly set
2. **404 errors**: Verify the API endpoints are correct
3. **400 errors**: Check your request body for correct formatting
4. **500 errors**: These are server-side issues, check the API logs

## Advanced: Creating a Postman Collection

You can export your collection to share with others:

1. Click the "..." next to your collection name
2. Select "Export"
3. Choose a version (usually v2.1)
4. Save the JSON file
5. This file can be imported by others to quickly set up the same requests
