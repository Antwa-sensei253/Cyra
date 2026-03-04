import requests
import json
url = 'http://localhost:8000/api/ai/enhance-content/'
data = {
    'section_type': 'work_experience',
    'content': '''Artificial Intelligence Research Assistant May 2019 – July 2019
Southwestern University Georgetown, TX
• Explored methods to generate video game dungeons based off of The Legend of Zelda
• Developed a game in Java to test the generated dungeons
• Contributed 50K+ lines of code to an established codebase via Git
• Conducted a human subject study to determine which video game dungeon generation technique is enjoyable
• Wrote an 8-page paper and gave multiple presentations on-campus
• Presented virtually to the World Conference on Computational Intelligence'''
}
res = requests.post(url, json=data)
print(f"Status: {res.status_code}")
print(f"Response: {res.text}")
