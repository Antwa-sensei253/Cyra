#ai/services/llm_service.py
import requests
import json
import os
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
import re

class LLMService:
    """Base service for Groq LLM API interactions"""
    def __init__(self):
        if not settings.GROQ_API_KEY:
            raise ImproperlyConfigured(
                "GROQ_API_KEY is not set. The AI endpoints need it; set it in the "
                "environment (or the Space's secrets) and restart the app."
            )
        self.api_key = settings.GROQ_API_KEY
        self.api_url = settings.GROQ_API_ENDPOINT
        self.model = settings.GROQ_MODEL_NAME

    def _extract_clean_json(self, raw_content):
        """
        Extracts clean JSON from the raw API response.
        
        Args:
            raw_content (str): Raw content from the API response
        
        Returns:
            str: Cleaned JSON string
        """
        # Remove leading/trailing whitespace
        raw_content = raw_content.strip()
        
        # Try direct parsing first
        # We use strict=False to allow literal newlines inside string values (which the LLM often generates)
        try:
            json.loads(raw_content, strict=False)
            return raw_content
        except json.JSONDecodeError:
            pass
        
        # Try to fix common JSON structural issues before extraction
        # Check for missing closing brackets in arrays
        try:
            # Use a balanced bracket counter to detect and fix unbalanced brackets
            fixed_content = self._balance_json_brackets(raw_content)
            json.loads(fixed_content, strict=False)
            return fixed_content
        except json.JSONDecodeError:
            pass
        
        # Remove common markdown blocks safely
        raw_content = raw_content.replace('```json', '').replace('```', '').strip()
        
        # Safely extract the outermost braces using string indexing instead of regex (prevents catastrophic backtracking)
        start_idx = raw_content.find('{')
        end_idx = raw_content.rfind('}')
        
        if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
            clean_content = raw_content[start_idx:end_idx+1]
        else:
            clean_content = raw_content
            
        # Try parsing the cleaned content
        try:
            # Validate the extracted JSON (allow control chars like unescaped \n)
            json.loads(clean_content, strict=False)
            return clean_content
        except json.JSONDecodeError:
            # Try to balance brackets in the cleaned content
            try:
                fixed_clean_content = self._balance_json_brackets(clean_content)
                json.loads(fixed_clean_content, strict=False)
                return fixed_clean_content
            except json.JSONDecodeError:
                pass
        
        # If no valid JSON is found, fallback to returning the raw content
        return raw_content

    def _balance_json_brackets(self, json_str):
        """
        Attempts to balance brackets in malformed JSON strings
        
        Args:
            json_str (str): Potentially malformed JSON string
            
        Returns:
            str: JSON string with balanced brackets
        """
        # Count opening and closing brackets
        open_curly = json_str.count('{')
        close_curly = json_str.count('}')
        open_square = json_str.count('[')
        close_square = json_str.count(']')
        
        # Add missing closing curly brackets
        if open_curly > close_curly:
            json_str += '}' * (open_curly - close_curly)
        
        # Add missing closing square brackets
        if open_square > close_square:
            # Find the right position to insert closing square brackets
            # This is a simplistic approach - in a real scenario, you'd need more sophisticated parsing
            last_open_pos = -1
            for i in range(len(json_str) - 1, -1, -1):
                if json_str[i] == '[':
                    last_open_pos = i
                    break
            
            if last_open_pos != -1:
                # Insert missing closing brackets before the last closing curly bracket
                last_curly = json_str.rfind('}')
                if last_curly != -1 and last_curly > last_open_pos:
                    # Insert before the last curly bracket
                    json_str = json_str[:last_curly] + ']' * (open_square - close_square) + json_str[last_curly:]
                else:
                    # Append at the end
                    json_str += ']' * (open_square - close_square)
        
        return json_str

    def call_llm_api(self, prompt, system_prompt = """You are an expert recruiter and ATS specialist. 
                Analyze job descriptions and resumes for compatibility. 
                Respond ONLY with valid JSON using the specified format, 
                without any additional text or explanations."""
        ,temperature=0.7, max_tokens=1000):
        """Make an API call to Groq LLM service"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "temperature": temperature,
            "max_tokens": max_tokens
        }
        
        try:
            response = requests.post(self.api_url, headers=headers, json=payload, timeout=30)
            response.raise_for_status()  # Raise exception for 4XX/5XX responses
            
            # Extract the content from the response
            raw_content = response.json()["choices"][0]["message"]["content"]
            
            # Extract clean JSON
            clean_json = self._extract_clean_json(raw_content)
            
            return clean_json

        except requests.exceptions.RequestException as e:
            # Log the error
            print(f"Groq API request failed: {str(e)}")
            if hasattr(e, 'response') and e.response:
                print(f"Response: {e.response.text}")
            raise Exception(f"Failed to communicate with Groq API: {str(e)}")
        
        except Exception as e:
            print(f"Failed to parse JSON response: {str(e)}")
            raise Exception(f"Failed to parse AI response: {str(e)}")