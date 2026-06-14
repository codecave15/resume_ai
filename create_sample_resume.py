import sys
import subprocess

# Ensure reportlab is installed
try:
    from reportlab.lib.pagesizes import letter
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
except ImportError:
    print("Installing reportlab...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "reportlab"])
    from reportlab.lib.pagesizes import letter
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_pdf(filename):
    doc = SimpleDocTemplate(filename, pagesize=letter,
                            rightMargin=54, leftMargin=54, topMargin=54, bottomMargin=54)
    story = []
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor='#1e293b',
        spaceAfter=6
    )
    
    subtitle_style = ParagraphStyle(
        'SubtitleStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor='#475569',
        spaceAfter=15
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor='#4f46e5',
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor='#334155',
        spaceAfter=4
    )

    # Content
    story.append(Paragraph("Alex Mercer", title_style))
    story.append(Paragraph("alex.mercer@email.com  |  (555) 019-2834  |  github.com/alexmercer  |  linkedin.com/in/alexmercer", subtitle_style))
    
    story.append(Paragraph("Professional Summary", section_heading))
    story.append(Paragraph("Dedicated Full-Stack Software Engineer with 3+ years of experience designing, building, and deploying web applications. Specializes in Python backend architectures, microservices, and front-end Javascript frameworks.", body_style))
    
    story.append(Paragraph("Skills", section_heading))
    story.append(Paragraph("<b>Programming Languages:</b> Python, JavaScript, TypeScript, SQL, HTML, CSS", body_style))
    story.append(Paragraph("<b>Frameworks & Libraries:</b> Flask, React, Node.js, Next.js, Tailwind CSS", body_style))
    story.append(Paragraph("<b>Databases & Tools:</b> PostgreSQL, MongoDB, Git, GitHub, Docker, Postman", body_style))
    story.append(Paragraph("<b>Cloud & Infrastructure:</b> AWS (Amazon Web Services), Linux, Vercel", body_style))
    
    story.append(Paragraph("Professional Experience", section_heading))
    story.append(Paragraph("<b>Software Engineer</b> - CloudTech Solutions (2023 - Present)", body_style))
    story.append(Paragraph("- Designed and developed REST APIs using Python and Flask to support high-traffic dashboards.", body_style))
    story.append(Paragraph("- Managed MongoDB databases and integrated Postgres SQL query optimization models.", body_style))
    story.append(Paragraph("- Built and packaged microservices inside Docker containers for deployment in GCP.", body_style))
    story.append(Paragraph("- Utilized Git and GitHub CI/CD workflows to manage deployment cycles.", body_style))
    
    story.append(Paragraph("<b>Junior Developer</b> - WebStart Innovations (2022 - 2023)", body_style))
    story.append(Paragraph("- Engineered front-end features in React and Next.js, improving load time metrics by 25%.", body_style))
    story.append(Paragraph("- Styled responsive user interfaces using CSS and Tailwind CSS.", body_style))
    story.append(Paragraph("- Wrote robust unit testing routines for code reliability.", body_style))
    
    story.append(Paragraph("Projects", section_heading))
    story.append(Paragraph("<b>Portfolio Hub:</b> Created a personal showcase site using React, Tailwind CSS, and Netlify.", body_style))
    story.append(Paragraph("<b>Task Manager:</b> Developed a task management API utilizing Flask, SQLite, and JSON web tokens.", body_style))
    
    story.append(Paragraph("Education", section_heading))
    story.append(Paragraph("<b>Bachelor of Science in Computer Science</b> - State Tech University, 2022", body_style))
    
    doc.build(story)
    print(f"Sample PDF resume successfully generated: {filename}")

if __name__ == "__main__":
    generate_pdf("sample_resume.pdf")
