#ai/services/job_matcher.py
import json
from .llm_service import LLMService

class JobMatcherService:
    """Service for job description analysis and resume matching"""
    
    def __init__(self):
        self.llm_service = LLMService()
    
    def analyze_job_match(self, resume_content, job_description):
        """Analyze match between resume and job description"""
        
        prompt = self._create_job_matching_prompt(resume_content, job_description)
        
        system_prompt = "You are an expert recruiter and ATS specialist. Analyze the resume and job description and provide the response in the specified JSON format. Do not include any additional text or explanations."
        
        response = self.llm_service.call_llm_api(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=0.7
        )
        
        # Parse JSON response - add error handling as needed
        try:
            data = json.loads(response)
            
            # Ensure scores are integers
            if "match_score" in data:
                try:
                    data["match_score"] = int(round(float(data["match_score"])))
                except (ValueError, TypeError):
                    pass
            
            if "match_breakdown" in data and isinstance(data["match_breakdown"], dict):
                for key, val in data["match_breakdown"].items():
                    try:
                        data["match_breakdown"][key] = int(round(float(val)))
                    except (ValueError, TypeError):
                        pass
                        
            return data
        except json.JSONDecodeError:
            # If response isn't valid JSON, return an error
            return {
                "error": "Failed to parse AI response",
                "raw_response": response,
                "match_score": 0,
                "recommendations": []
            }
    
    def _create_job_matching_prompt(self, resume_content, job_description):
        prompt = f"""
        Analyze the match between this resume and job description. Provide a detailed analysis including:
        
        1. An overall match score (0-100) indicating how well the resume aligns with the job description.
        2. Key requirements extracted from the job description.
        3. Qualifications from the resume that match the job requirements.
        4. Qualifications that are missing or need improvement.
        5. A match breakdown with percentage scores (0-100) for keywords, skills, experience, and education.
        6. A keyword analysis listing matched keywords with their match strength (e.g., 'TypeScript (high)') and missing keywords with their frequency and importance (e.g., 'React (3x Important)').
        7. Specific recommendations to improve the resume for this role, targeting sections like Summary, Skills, etc.
        
        JOB DESCRIPTION:
        {job_description}
        
        RESUME CONTENT:
        {resume_content}
        
        Return the analysis in the following JSON format:
        {{
            "match_score": <integer>,
            "match_breakdown": {{
                "keywords": <integer>,
                "skills": <integer>,
                "experience": <integer>,
                "education": <integer>
            }},
            "keyword_analysis": {{
                "matched_keywords": ["string (frequency importance)", ...],
                "missing_keywords": ["string (match_strength)", ...]
            }},
            "recommendations": [
                {{"section": "string", "suggested": "string"}},
                ...
            ]
        }}
        
        Example for keyword_analysis:
        "keyword_analysis": {{
            "missing_keywords": ["TypeScript (high)", "Redux (high)", "Jest (medium)", "Node.js (low)"],
            "matched_keywords": ["React (3x Important)", "JavaScript (2x Important)", "frontend (4x)", "backend"]
        }}
        
        Ensure your response is valid JSON that can be parsed by Python's json.loads() function. Do not include any additional text outside of the JSON object.
        """
        return prompt