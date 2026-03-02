import reportlab
from reportlab.pdfgen import canvas

def create_resume():
    c = canvas.Canvas("test_resume.pdf")
    c.drawString(100, 750, "John Doe")
    c.drawString(100, 730, "Software Engineer")
    c.drawString(100, 710, "Skills: React, TypeScript, Node.js, Python, Django, PostgreSQL")
    c.drawString(100, 690, "Experience: 5 years of web development experience building scalable applications.")
    c.drawString(100, 670, "Education: Bachelor of Science in Computer Science, University of Technology")
    c.save()

if __name__ == "__main__":
    create_resume()
