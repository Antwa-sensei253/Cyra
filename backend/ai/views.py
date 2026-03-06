# backend/ai/views.py
import os
import uuid
import tempfile
import re
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
import json
from django.core.files.uploadedfile import InMemoryUploadedFile
from django.conf import settings

from .services.resume_generator import ResumeGeneratorService
from .services.job_matcher import JobMatcherService
from .services.ats_service import ATSService
from .services.Courses import ds_course, web_course, android_course, ios_course, uiux_course
from rest_framework.parsers import MultiPartParser, FormParser
from api.models import Resume, JobMatchReport
from rest_framework.throttling import ScopedRateThrottle


def flatten_resume_json(json_str):
    try:
        content_json = json.loads(json_str)
        parts = []
        if content_json.get('personal'):
            p = content_json['personal']
            parts.append(f"{p.get('name', '')}\n{p.get('email', '')} | {p.get('phone', '')}")
        if content_json.get('summary'):
            parts.append(f"Professional Summary\n{content_json['summary']}")
        if content_json.get('experiences'):
            parts.append("Work Experience")
            for exp in content_json['experiences']:
                parts.append(f"{exp.get('title', '')} at {exp.get('company', '')}\n{exp.get('description', '')}")
        if content_json.get('educations'):
            parts.append("Education")
            for ed in content_json['educations']:
                parts.append(f"{ed.get('degree', '')} from {ed.get('school', '')}")
        if content_json.get('skills'):
            parts.append("Skills\n" + ", ".join(content_json['skills']))
        
        flattened = "\n\n".join(parts)
        if flattened.strip():
            return flattened
    except Exception:
        pass
    return json_str

class AnalyzeResumeView(APIView):
    """View for analyzing resumes with ATS scoring"""
    parser_classes = (MultiPartParser, FormParser)
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'ai_requests'
    
    @swagger_auto_schema(
        operation_description="Analyze a resume for ATS compatibility and scoring",
        manual_parameters=[
            openapi.Parameter(
                name="resume_file",
                in_=openapi.IN_FORM,
                type=openapi.TYPE_FILE,
                required=True,
                description="Resume PDF file (max 5MB)"
            ),
            openapi.Parameter(
                name="verbose",
                in_=openapi.IN_QUERY,
                type=openapi.TYPE_BOOLEAN,
                required=False,
                default=True,
                description="Whether to provide detailed analysis"
            ),
            openapi.Parameter(
                name="analysis_type",
                in_=openapi.IN_QUERY,
                type=openapi.TYPE_STRING,
                required=False,
                default="normal",
                enum=["normal", "enhanced"],
                description="Type of analysis: 'normal' (heuristic-based) or 'enhanced' (LLM-based)"
            )
        ],
        responses={
            200: openapi.Response(
                description="Resume analysis completed",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        'name': openapi.Schema(type=openapi.TYPE_STRING, description="Candidate's name"),
                        'experience_level': openapi.Schema(type=openapi.TYPE_STRING, description="Experience level (e.g., Fresher, Intermediate, Experienced)"),
                        'skills': openapi.Schema(
                            type=openapi.TYPE_ARRAY,
                            items=openapi.Schema(type=openapi.TYPE_STRING),
                            description="List of extracted skills"
                        ),
                        'predicted_field': openapi.Schema(type=openapi.TYPE_STRING, description="Predicted job field"),
                        'recommended_skills': openapi.Schema(
                            type=openapi.TYPE_ARRAY,
                            items=openapi.Schema(type=openapi.TYPE_STRING),
                            description="Recommended skills to add"
                        ),
                        'ats_score': openapi.Schema(type=openapi.TYPE_INTEGER, description="ATS compatibility score (0-100)"),
                        'rating_level': openapi.Schema(type=openapi.TYPE_STRING, description="Rating level (Poor, Fair, Good, Excellent)"),
                        'general_feedback': openapi.Schema(type=openapi.TYPE_STRING, description="General feedback statement"),
                        'section_scores': openapi.Schema(
                            type=openapi.TYPE_OBJECT,
                            properties={
                                'structure': openapi.Schema(type=openapi.TYPE_INTEGER, description="Structure score (0-100)"),
                                'keywords': openapi.Schema(type=openapi.TYPE_INTEGER, description="Keywords score (0-100)"),
                                'formatting': openapi.Schema(type=openapi.TYPE_INTEGER, description="Formatting score (0-100)"),
                                'content': openapi.Schema(type=openapi.TYPE_INTEGER, description="Content score (0-100)")
                            },
                            description="Scores for each resume section"
                        ),
                        'issues_found': openapi.Schema(
                            type=openapi.TYPE_OBJECT,
                            properties={
                                'structure': openapi.Schema(
                                    type=openapi.TYPE_ARRAY,
                                    items=openapi.Schema(
                                        type=openapi.TYPE_OBJECT,
                                        properties={
                                            'severity': openapi.Schema(type=openapi.TYPE_STRING, enum=["warning", "error", "info"]),
                                            'message': openapi.Schema(type=openapi.TYPE_STRING)
                                        }
                                    )
                                ),
                                'keywords': openapi.Schema(
                                    type=openapi.TYPE_ARRAY,
                                    items=openapi.Schema(
                                        type=openapi.TYPE_OBJECT,
                                        properties={
                                            'severity': openapi.Schema(type=openapi.TYPE_STRING, enum=["warning", "error", "info"]),
                                            'message': openapi.Schema(type=openapi.TYPE_STRING)
                                        }
                                    )
                                ),
                                'formatting': openapi.Schema(
                                    type=openapi.TYPE_ARRAY,
                                    items=openapi.Schema(
                                        type=openapi.TYPE_OBJECT,
                                        properties={
                                            'severity': openapi.Schema(type=openapi.TYPE_STRING, enum=["warning", "error", "info"]),
                                            'message': openapi.Schema(type=openapi.TYPE_STRING)
                                        }
                                    )
                                ),
                                'content': openapi.Schema(
                                    type=openapi.TYPE_ARRAY,
                                    items=openapi.Schema(
                                        type=openapi.TYPE_OBJECT,
                                        properties={
                                            'severity': openapi.Schema(type=openapi.TYPE_STRING, enum=["warning", "error", "info"]),
                                            'message': openapi.Schema(type=openapi.TYPE_STRING)
                                        }
                                    )
                                )
                            },
                            description="Issues found categorized by section"
                        ),
                        'improvement_suggestions': openapi.Schema(
                            type=openapi.TYPE_ARRAY,
                            items=openapi.Schema(
                                type=openapi.TYPE_OBJECT,
                                properties={
                                    'priority': openapi.Schema(type=openapi.TYPE_STRING, enum=["high", "medium", "low"]),
                                    'message': openapi.Schema(type=openapi.TYPE_STRING),
                                    'section': openapi.Schema(type=openapi.TYPE_STRING)
                                }
                            ),
                            description="Suggestions to improve ATS compatibility"
                        ),
                        'resources': openapi.Schema(
                            type=openapi.TYPE_OBJECT,
                            properties={
                                'resume_videos': openapi.Schema(
                                    type=openapi.TYPE_ARRAY,
                                    items=openapi.Schema(type=openapi.TYPE_STRING),
                                    description="Recommended resume video links"
                                ),
                                'interview_videos': openapi.Schema(
                                    type=openapi.TYPE_ARRAY,
                                    items=openapi.Schema(type=openapi.TYPE_STRING),
                                    description="Recommended interview video links"
                                ),
                                'courses': openapi.Schema(
                                    type=openapi.TYPE_ARRAY,
                                    items=openapi.Schema(type=openapi.TYPE_STRING),
                                    description="Recommended courses"
                                )
                            },
                            description="Additional resources"
                        )
                    }
                )
            ),
            400: "Bad request",
            413: "File too large",
            500: "Internal server error"
        }
    )
    def post(self, request):
        try:
            # Get the uploaded file and query parameters
            resume_file = request.FILES.get('resume_file')
            verbose = request.query_params.get('verbose', 'true').lower() == 'true'
            analysis_type = request.query_params.get('analysis_type', 'enhanced').lower()

            # Validate analysis_type
            if analysis_type not in ['normal', 'enhanced']:
                return Response(
                    {"error": "Invalid analysis_type. Must be 'normal' or 'enhanced'"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            resume_content = None
            resume_id = request.data.get('resume_id')
            
            if resume_id:
                try:
                    resume = Resume.objects.get(id=resume_id, user=request.user)
                    resume_content = flatten_resume_json(resume.content)
                except Resume.DoesNotExist:
                    pass
            
            if not resume_content and not resume_file:
                return Response(
                    {"error": "Resume file or valid resume_id is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
                
            if resume_file:
                # Check file extension and content type
                if not resume_file.name.lower().endswith('.pdf') or resume_file.content_type != 'application/pdf':
                    return Response(
                        {"error": "Only PDF files are supported"},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                # Check file size (max 5MB)
                max_size = 5 * 1024 * 1024  # 5MB in bytes
                if resume_file.size > max_size:
                    return Response(
                        {"error": "File size exceeds 5MB limit"},
                        status=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE
                    )
            
            ats_service = ATSService()
            temp_file_path = None
            if resume_file:
                # Save file to temporary directory
                temp_dir = tempfile.gettempdir()
                temp_file_path = os.path.join(temp_dir, f"{uuid.uuid4()}.pdf")
                
                with open(temp_file_path, 'wb+') as destination:
                    for chunk in resume_file.chunks():
                        destination.write(chunk)
                resume_content = ats_service.pdf_reader(temp_file_path)
            
            # Analyze resume (we updated analyze_resume logic or we can just pass the parsed text directly instead of the path, but the existing API of analyze_resume expects a path. Wait, we need to modify ATSService.analyze_resume to accept parsed text directly as a keyword argument or alternative method. Let's do that in a separate replacement chunk for ats_service.py)
            analysis_result = ats_service.analyze_resume_text(
                resume_content,
                analysis_type=analysis_type,
                extract_skills=True,
                verbose=verbose
            )
            
            # Check for errors in analysis_result
            if "error" in analysis_result:
                if temp_file_path:
                    try:
                        os.remove(temp_file_path)
                    except:
                        pass
                return Response(
                    analysis_result,
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            
            # Clean up temporary file
            if temp_file_path:
                try:
                    os.remove(temp_file_path)
                except Exception as e:
                    print(f"Failed to clean up temporary file: {e}")
            
            # Save the ATS score to the resume if it exists
            if resume_id and 'ats_score' in analysis_result:
                try:
                    resume_to_update = Resume.objects.get(id=resume_id, user=request.user)
                    resume_to_update.ats_score = analysis_result['ats_score']
                    resume_to_update.save(update_fields=['ats_score'])
                except Resume.DoesNotExist:
                    print(f"Failed to save ATS score: Resume {resume_id} not found")
                except Exception as e:
                    print(f"Failed to save ATS score: {e}")

            return Response(analysis_result, status=status.HTTP_200_OK)
            
        except Exception as e:
            # Ensure temporary file is cleaned up on error
            if 'temp_file_path' in locals():
                try:
                    os.remove(temp_file_path)
                except:
                    pass
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class ParseResumeView(APIView):
    """View for parsing raw text into a structured JSON dict using an LLM"""
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'ai_requests'

    @swagger_auto_schema(
        operation_description="Parse raw text into a structured JSON format",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={
                'raw_text': openapi.Schema(type=openapi.TYPE_STRING, description="Raw extracted text to be structured")
            }
        ),
        responses={
            200: openapi.Response(
                description="Parsed resume content",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    description="Structured resume representation"
                )
            ),
            400: "Bad request",
            500: "Internal server error"
        }
    )
    def post(self, request):
        try:
            raw_text = request.data.get('raw_text')
            
            if not raw_text or len(raw_text.strip()) == 0:
                return Response(
                    {"error": "Raw text is required for parsing"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Using the existing LLM Service
            from .services.llm_service import LLMService
            llm_service = LLMService()

            prompt = f"""
            You are an expert resume parser. I have the raw text extracted from a PDF resume.
            I need you to categorize this text into the following JSON structure. If you are unsure of a field, extract it as realistically as possible. Do not hallucinate or add any details not present in the text.
            If a section is completely missing, return an empty array or empty string. Keep the formatting of bullet points.

            FORMAT:
            {{
                "personal": {{"name": "", "email": "", "phone": "", "location": "", "linkedin": "", "website": ""}},
                "summary": "Full professional summary block",
                "experiences": [{{"title": "Job Title", "company": "Company Name", "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD", "current": false, "description": "Bullet points"}}],
                "educations": [{{"degree": "Degree Earned", "school": "University Name", "gradDate": "YYYY-MM-DD", "gpa": ""}}],
                "skills": ["Skill 1", "Skill 2"]
            }}

            EXTRACTED TEXT START:
            {raw_text}
            EXTRACTED TEXT END:
            """

            system_prompt = "You are a specialized JSON parser. Output ONLY valid JSON containing the specified keys. Never add a chat introduction or markdown block syntax (like ```json), just output the raw JSON string starting with { and ending with }."
            
            response = llm_service.call_llm_api(
                prompt=prompt,
                system_prompt=system_prompt,
                temperature=0.7
            )

            # Sanitize json if LLM happens to add markdown blocks
            clean_res = response.strip()
            if clean_res.startswith("```json"):
                clean_res = clean_res[7:]
            if clean_res.startswith("```"):
                clean_res = clean_res[3:]
            if clean_res.endswith("```"):
                clean_res = clean_res[:-3]

            parsed_json = json.loads(clean_res.strip())

            return Response(parsed_json, status=status.HTTP_200_OK)

        except json.JSONDecodeError as e:
            return Response(
                {"error": "Failed to decode the JSON text from the LLM.", "raw": response},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
class CourseRecommendationView(APIView):
    """View for getting course recommendations based on field"""
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'ai_requests'
    
    @swagger_auto_schema(
        operation_description="Get course recommendations for a specific field",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=['field'],
            properties={
                'field': openapi.Schema(
                    type=openapi.TYPE_STRING,
                    description="Field for course recommendations",
                    enum=["Data Science", "Web Development", "Android Development", 
                          "IOS Development", "UI-UX Development"]
                ),
                'limit': openapi.Schema(
                    type=openapi.TYPE_INTEGER,
                    description="Maximum number of course recommendations to return"
                ),
            },
        ),
        responses={
            200: openapi.Response(
                description="Course recommendations retrieved",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        'field': openapi.Schema(type=openapi.TYPE_STRING),
                        'courses': openapi.Schema(
                            type=openapi.TYPE_ARRAY,
                            items=openapi.Schema(
                                type=openapi.TYPE_OBJECT,
                                properties={
                                    'title': openapi.Schema(type=openapi.TYPE_STRING),
                                    'url': openapi.Schema(type=openapi.TYPE_STRING),
                                }
                            )
                        ),
                    }
                )
            ),
            400: "Bad request",
            404: "Field not found",
            500: "Internal server error"
        }
    )
    def post(self, request):
        try:
            field = request.data.get("field")
            limit = int(request.data.get("limit", 5))
            
            if not field:
                return Response(
                    {"error": "Field is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Get courses based on field
            courses = []
            if field == "Data Science":
                courses = ds_course
            elif field == "Web Development":
                courses = web_course
            elif field == "Android Development":
                courses = android_course
            elif field == "IOS Development":
                courses = ios_course
            elif field == "UI-UX Development":
                courses = uiux_course
            else:
                return Response(
                    {"error": f"Unknown field: {field}"},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            # Format response
            formatted_courses = []
            for course in courses[:limit]:
                formatted_courses.append({
                    "title": course[0],
                    "url": course[1]
                })
            
            response_data = {
                "field": field,
                "courses": formatted_courses
            }
            
            return Response(response_data, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class GenerateResumeContentView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'ai_requests'

    @swagger_auto_schema(
        operation_description="Generate resume content based on user profile data",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={
                'work_experience': openapi.Schema(
                    type=openapi.TYPE_ARRAY,
                    items=openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'title': openapi.Schema(type=openapi.TYPE_STRING),
                            'company': openapi.Schema(type=openapi.TYPE_STRING),
                            'start_date': openapi.Schema(type=openapi.TYPE_STRING),
                            'end_date': openapi.Schema(type=openapi.TYPE_STRING),
                            'responsibilities': openapi.Schema(type=openapi.TYPE_STRING),
                        }
                    )
                ),
                'education': openapi.Schema(
                    type=openapi.TYPE_ARRAY,
                    items=openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'degree': openapi.Schema(type=openapi.TYPE_STRING),
                            'institution': openapi.Schema(type=openapi.TYPE_STRING),
                            'start_date': openapi.Schema(type=openapi.TYPE_STRING),
                            'end_date': openapi.Schema(type=openapi.TYPE_STRING),
                            'description': openapi.Schema(type=openapi.TYPE_STRING),
                        }
                    )
                ),
                'skills': openapi.Schema(
                    type=openapi.TYPE_ARRAY,
                    items=openapi.Schema(type=openapi.TYPE_STRING),
                ),
            },
        ),
        responses={
            200: openapi.Response(
                description="Resume content generated successfully",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        'professional_summary': openapi.Schema(type=openapi.TYPE_STRING),
                        'work_experience': openapi.Schema(
                            type=openapi.TYPE_ARRAY,
                            items=openapi.Schema(
                                type=openapi.TYPE_OBJECT,
                                properties={
                                    'title': openapi.Schema(type=openapi.TYPE_STRING),
                                    'company': openapi.Schema(type=openapi.TYPE_STRING),
                                    'start_date': openapi.Schema(type=openapi.TYPE_STRING),
                                    'end_date': openapi.Schema(type=openapi.TYPE_STRING),
                                    'responsibilities': openapi.Schema(type=openapi.TYPE_STRING),
                                }
                            )
                        ),
                        'education': openapi.Schema(
                            type=openapi.TYPE_ARRAY,
                            items=openapi.Schema(
                                type=openapi.TYPE_OBJECT,
                                properties={
                                    'degree': openapi.Schema(type=openapi.TYPE_STRING),
                                    'institution': openapi.Schema(type=openapi.TYPE_STRING),
                                    'start_date': openapi.Schema(type=openapi.TYPE_STRING),
                                    'end_date': openapi.Schema(type=openapi.TYPE_STRING),
                                    'description': openapi.Schema(type=openapi.TYPE_STRING),
                                }
                            )
                        ),
                        'skills': openapi.Schema(
                            type=openapi.TYPE_ARRAY,
                            items=openapi.Schema(type=openapi.TYPE_STRING),
                        ),
                     # Add missing comma
                    }
                )
            ),
            400: "Bad request",
            500: "Internal server error"
        }
    )
    def post(self, request):
        try:
            user_profile_data = request.data

            resume_generator = ResumeGeneratorService()
            generated_content = resume_generator.generate_resume_content(user_profile_data)

            return Response(generated_content, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class EnhanceContentView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'ai_requests'

    @swagger_auto_schema(
        operation_description="Enhance specific resume section content",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=['section_type', 'content'],
            properties={
                'section_type': openapi.Schema(
                    type=openapi.TYPE_STRING,
                    description="Type of section to enhance (professional_summary, work_experience, skills, etc.)"
                ),
                'content': openapi.Schema(
                    type=openapi.TYPE_STRING,
                    description="Original content to enhance"
                ),
            },
        ),
        responses={
            200: openapi.Response(
                description="Content enhanced successfully",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        'original': openapi.Schema(type=openapi.TYPE_STRING),
                        'enhanced': openapi.Schema(type=openapi.TYPE_STRING),
                    }
                )
            ),
            400: "Bad request",
            500: "Internal server error"
        }
    )
    def post(self, request):
        def _strip_noise(response_text):
            """Clean up LLM response from unwanted formatting"""
            # Remove markdown and JSON wrapper text
            cleaned = re.sub(r'(^```json\s*|\s*```$|^{\s*"enhanced":\s*|}$)', '', response_text, flags=re.IGNORECASE)
            return cleaned.strip(' "\n')

        try:
            section_type = request.data.get("section_type")
            original_content = request.data.get("content")
            resume_id = request.data.get("resume_id") # Optional

            if not section_type or not original_content:
                return Response(
                    {"error": "Section type and content are required"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            resume_generator = ResumeGeneratorService()
            enhanced_content = resume_generator.enhance_resume_section(section_type, original_content)
            
            # Clean the enhanced content
            if 'enhanced' in enhanced_content:
                enhanced_content['enhanced'] = _strip_noise(enhanced_content['enhanced'])
                
                # If resume_id is provided, save the enhanced content into the resume
                if resume_id and getattr(request, 'user', None) and request.user.is_authenticated:
                    try:
                        resume = Resume.objects.get(id=resume_id, user=request.user)
                        if resume.content:
                            resume.content = resume.content.replace(original_content, enhanced_content['enhanced'])
                            resume.save()
                    except Resume.DoesNotExist:
                        pass # Ignore gracefully if not found
            
            return Response(enhanced_content, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class JobMatchAnalysisView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'ai_requests'

    @swagger_auto_schema(
        operation_description="Analyze match between resume PDF and job description",
        manual_parameters=[
            openapi.Parameter(
                name="resume_file",
                in_=openapi.IN_FORM,
                type=openapi.TYPE_FILE,
                required=True,
                description="Resume PDF file (max 5MB)"
            ),
            openapi.Parameter(
                name="job_description",
                in_=openapi.IN_FORM,
                type=openapi.TYPE_STRING,
                required=True,
                description="Job description to match against"
            )
        ],
        responses={
            # Keep previous response schema
        }
    )
    def post(self, request):
        try:
            resume_file = request.FILES.get('resume_file')
            job_description = request.data.get('job_description')
            
            # Validate inputs
            resume_id = request.data.get('resume_id')
            resume_content = None
            if resume_id:
                try:
                    resume = Resume.objects.get(id=resume_id, user=request.user)
                    resume_content = flatten_resume_json(resume.content)
                except Resume.DoesNotExist:
                    pass
                    
            if not resume_content and not resume_file:
                return Response(
                    {"error": "Resume file or valid resume_id is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            if not job_description:
                return Response(
                    {"error": "Job description is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            temp_file_path = None
            if resume_file:
                # Check file extension and content type
                if not resume_file.name.lower().endswith('.pdf') or resume_file.content_type != 'application/pdf':
                    return Response(
                        {"error": "Only PDF files are supported"},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Save file to temporary directory
                temp_dir = tempfile.gettempdir()
                temp_file_path = os.path.join(temp_dir, f"{uuid.uuid4()}.pdf")
                
                with open(temp_file_path, 'wb+') as destination:
                    for chunk in resume_file.chunks():
                        destination.write(chunk)
                
                # Extract Text from PDF
                ats_service = ATSService()
                resume_content = ats_service.pdf_reader(temp_file_path)
            if temp_file_path:
                try:
                    os.remove(temp_file_path)
                except Exception as e:
                    print(f"Failed to clean up temporary file: {e}")
            
            # Perform job match analysis
            job_matcher = JobMatcherService()
            match_analysis = job_matcher.analyze_job_match(resume_content, job_description)
            
            if "error" in match_analysis:
                return Response(
                    {"error": match_analysis["error"]},
                    status=status.HTTP_400_BAD_REQUEST
                )
                
            match_analysis["extracted_text"] = resume_content
                
            return Response(match_analysis, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
# Additional improvements suggested:
# 1. Add logging for debugging and monitoring
# 2. Implement rate limiting to prevent abuse
# 3. Add input sanitization for security
# 4. Consider using Django's FileSystemStorage for temporary files
# 5. Add unit tests for each view
# 6. Implement CSRF protection properly (currently using X-CSRFToken header)
# 7. Add validation for course data structure in CourseRecommendationView
# 8. Consider adding authentication/permission classes for secure access