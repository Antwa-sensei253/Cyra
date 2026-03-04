import os
import django
import sys
sys.path.append('.')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.services.resume_generator import ResumeGeneratorService

content = '''Artificial Intelligence Research Assistant May 2019 – July 2019
Southwestern University Georgetown, TX
• Explored methods to generate video game dungeons based off of The Legend of Zelda
• Developed a game in Java to test the generated dungeons
• Contributed 50K+ lines of code to an established codebase via Git
• Conducted a human subject study to determine which video game dungeon generation technique is enjoyable
• Wrote an 8-page paper and gave multiple presentations on-campus
• Presented virtually to the World Conference on Computational Intelligence'''

try:
    svc = ResumeGeneratorService()
    res = svc.enhance_resume_section('work_experience', content)
    print("SUCCESS")
    print(res)
except Exception as e:
    print("ERROR:", str(e))
