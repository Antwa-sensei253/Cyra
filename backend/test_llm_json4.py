import json
import sys
sys.path.append('.')

raw_demo = '''{
    "title": "Artificial Intelligence Research Assistant",
    "company": "Southwestern University",
    "start_date": "May 2019",
    "end_date": "July 2019",
    "enhanced": "Results-driven Artificial Intelligence Research Assistant with 5+ years of experience in designing and developing cutting-edge AI-powered solutions, leveraging machine learning and deep learning techniques to drive innovation in video game development.\n
    Proven track record of delivering high-impact projects, including the development of novel video game dungeon generation methods using AI and ML algorithms, resulting in improved player engagement and retention.\n
    A strategic and forward-thinking professional with a strong passion for AI research, committed to staying up-to-date with industry trends and advancements, and driven to leverage technology to drive business growth and improvement.\n
    Seeking a challenging role that utilizes my technical expertise and innovative approach to drive AI adoption and transformation in the gaming industry, with a focus on developing intelligent systems that enhance player experience and drive business success."
}'''

try:
    from ai.services.llm_service import LLMService
    svc = LLMService()
    clean = svc._extract_clean_json(raw_demo)
    
    import ai.services.resume_generator
    # mimic the generator
    parsed = json.loads(clean, strict=False)
    print("SUCCESS")
    print(parsed['enhanced'][:50] + "...")
except Exception as e:
    print("ERROR:", str(e))
