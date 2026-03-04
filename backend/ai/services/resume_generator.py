#ai/services/resume_generator.py
import json
import re
from .llm_service import LLMService

class ResumeGeneratorService:
    """Service for AI-assisted resume generation and enhancement"""
    
    # Define expected sections and their types
    SECTION_STRUCTURES = {
        "professional_summary": "string",
        "work_experience": "list_of_dicts",
        "education": "list_of_dicts",
        "skills": "list_of_strings",
        "achievements": "list_of_dicts",
        "certificates": "list_of_dicts"
    }
    
    # Define structures for sections that are lists of dictionaries
    DICT_STRUCTURES = {
        "work_experience": {
            "title": "string",
            "company": "string",
            "duration": "string",
            "bullet_points": "list_of_strings"
        },
        "education": {
            "degree": "string",
            "name": "string",
            "duration": "string",
            "description": "string"
        },
        "achievements": {
            "title": "string",
            "description": "string",
            "date": "string"
        },
        "certificates": {
            "name": "string",
            "issuer": "string",
            "date": "string",
            "description": "string"
        }
    }
    
    def __init__(self):
        self.llm_service = LLMService()
    
    def generate_resume_content(self, user_profile_data):
        """Generate resume content based on user profile data"""
        
        prompt = self._create_resume_generation_prompt(user_profile_data)
        system_prompt = self._create_system_prompt()
        
        response = self.llm_service.call_llm_api(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=0.7
        )
        
        # Extract JSON from response
        try:
            # First try direct parsing
            parsed_response = json.loads(response, strict=False)
            
            # Validate the response structure
            self._validate_resume_structure(parsed_response)
            
            return parsed_response
        except json.JSONDecodeError as e:
            # If that fails, try to extract and fix JSON using regex
            try:
                json_pattern = r'(\{[\s\S]*\})'
                match = re.search(json_pattern, response)
                if match:
                    json_str = match.group(1)
                    # Try to balance brackets if needed
                    json_str = self._balance_json_brackets(json_str)
                    parsed_data = json.loads(json_str, strict=False)
                    
                    # Validate the structure
                    self._validate_resume_structure(parsed_data)
                    
                    return parsed_data
                else:
                    return {"error": "Failed to parse AI response: No valid JSON could be extracted from the response", "raw_response": response}
            except Exception as e:
                return {"error": f"Failed to parse AI response: {str(e)}", "raw_response": response}
    
    def _create_system_prompt(self):
        """Create a dynamic system prompt based on SECTION_STRUCTURES"""
        json_structure = {}
        for section, structure_type in self.SECTION_STRUCTURES.items():
            json_structure[section] = self._create_sample_structure(structure_type, section)
        
        return f"""You are an expert resume writer. Generate a compelling resume in valid JSON format.
Follow this exact structure and ensure all objects and arrays are properly closed:
{json.dumps(json_structure, indent=4)}
Return only the JSON object, no explanatory text. Dynamically handle any additional sections provided in the input, maintaining consistent formatting."""
    
    def _create_sample_structure(self, structure_type, section=None):
        """Generate a sample structure for the system prompt"""
        if structure_type == "string":
            return "..."
        elif structure_type == "list_of_strings":
            return ["...", "...", "..."]
        elif structure_type == "list_of_dicts":
            if section in self.DICT_STRUCTURES:
                sample_dict = {k: self._create_sample_structure(v) for k, v in self.DICT_STRUCTURES[section].items()}
                return [sample_dict]
            else:
                return [{"...": "..."}]
        else:
            return "..."
    
    def _validate_resume_structure(self, data):
        """Validates the structure of the resume data"""
        for section, structure_type in self.SECTION_STRUCTURES.items():
            if section not in data:
                if structure_type == "string":
                    data[section] = ""
                elif structure_type in ["list_of_strings", "list_of_dicts"]:
                    data[section] = []
            if structure_type == "list_of_dicts" and section in self.DICT_STRUCTURES:
                for item in data.get(section, []):
                    for field, field_type in self.DICT_STRUCTURES[section].items():
                        if field not in item:
                            if field_type == "string":
                                item[field] = ""
                            elif field_type == "list_of_strings":
                                item[field] = []
        
        return data
    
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
            json_str += ']' * (open_square - close_square)
        
        return json_str
    
    def enhance_resume_section(self, section_type, original_content):
        """Enhance specific resume section content"""
        
        prompt = self._create_enhancement_prompt(section_type, original_content)
        
        system_prompt = """You are an expert resume writer. 
            Return enhanced content in valid JSON format only.
            Format: {"enhanced": "your_enhanced_content"}
            Do not include any explanations or additional text."""
        
        response = self.llm_service.call_llm_api(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=0.7
        )
        
        # Try to parse the JSON response
        try:
            parsed_response = json.loads(response, strict=False)
            result = {
                "original": original_content,
                "enhanced": parsed_response.get("enhanced", response)
            }
            for k in ["title", "company", "start_date", "end_date"]:
                if k in parsed_response:
                    result[k] = parsed_response[k]
            return result
        except json.JSONDecodeError:
            # If parsing fails, try to extract the main strings using regex
            try:
                result = {
                    "original": original_content,
                    "enhanced": response # default fallback
                }
                
                # Extract "enhanced" content ignoring broken JSON structure
                enhanced_match = re.search(r'"enhanced"\s*:\s*"(.*?)"(?:\s*\}?\s*$|"\s*,\s*")', response, re.DOTALL)
                if enhanced_match:
                    result["enhanced"] = enhanced_match.group(1).replace('\\n', '\n')
                
                # Extract optional fields
                for k in ["title", "company", "start_date", "end_date"]:
                    k_match = re.search(rf'"{k}"\s*:\s*"(.*?)"', response, re.DOTALL)
                    if k_match:
                        result[k] = k_match.group(1)
                        
                # Ensure we didn't just get an empty string if the regex failed, otherwise return raw response
                if result["enhanced"] == "" and not enhanced_match:
                     result["enhanced"] = response
                
                return result
                
            except Exception:
                return {
                    "original": original_content,
                    "enhanced": response
                }
    
    def _create_resume_generation_prompt(self, user_profile_data):
        """Create a prompt including all sections from user_profile_data"""
        prompt_parts = []
        
        for section, data in user_profile_data.items():
            if isinstance(data, list):
                section_text = f"\n{section.upper()}:\n"
                for item in data:
                    if isinstance(item, dict):
                        section_text += "\n".join(f"{k}: {v}" for k, v in item.items()) + "\n"
                    else:
                        section_text += str(item) + "\n"
                prompt_parts.append(section_text)
            elif isinstance(data, str):
                prompt_parts.append(f"\n{section.upper()}:\n{data}\n")
        
        prompt = f"""Based on the following information about a job seeker, generate professional and 
compelling resume content with optimized wording:
{''.join(prompt_parts)}
For list-based sections, create 3-5 bullet points per entry using action verbs and quantifiable results where possible.
Format the output as JSON matching the structure provided in the system prompt.
Return only the JSON object with no additional text."""
        
        return prompt
    
    def _create_enhancement_prompt(self, section_type, original_content):
        """Create an enhancement prompt with specific instructions for each section"""
        base_instructions = "Improve the following resume content to be more impactful, professional, and ATS-friendly. Use strong action verbs, focus on achievements, and incorporate relevant keywords."
        
        instructions = {
            "professional_summary": "Create a concise yet compelling professional summary that highlights the candidate's core strengths, experience level, and career goals in about 3-4 sentences.",
            "work_experience": "Transform these work experience descriptions into achievement-oriented bullet points that quantify results when possible. Format the output elegantly as bullet points separated by newlines (do not combine into a single block). Also, extract the job title, company, start date, and end date if they are present in the text.",
            "skills": "Organize these skills into logical categories and prioritize the most relevant ones for the candidate's target role. Add any complementary skills that would strengthen their profile.",
            "achievements": "Enhance descriptions to emphasize impact and relevance.",
            "certificates": "Refine to highlight credibility and relevance of certifications."
        }
        
        json_format = """{
    "enhanced": "your enhanced content here (bullet points separated by newlines)"
}"""
        
        if section_type == "work_experience":
            json_format = """{
    "title": "extracted job title or empty string",
    "company": "extracted company or empty string",
    "start_date": "extracted start date or empty string",
    "end_date": "extracted end date or empty string",
    "enhanced": "your enhanced content here (bullet points separated by newlines)"
}"""

        specific_instructions = instructions.get(section_type, "Improve this content to be more effective and professional.")
        
        prompt = f"""
{base_instructions}
{specific_instructions}

ORIGINAL CONTENT:
{original_content}

Return the enhanced content in valid JSON format exactly like this:
{json_format}
        
Important: Provide ONLY the valid JSON with no explanations or additional commentary.
"""
        return prompt