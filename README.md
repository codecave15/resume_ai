# AI Resume Analyzer & ATS Checker (ATSAudit)

An enterprise-grade SaaS web application that helps candidates optimize their resumes for Applicant Tracking Systems (ATS) and lets recruiters batch analyze and rank candidates.

## Features

- **Resume Dashboard**: Deep inspection of parsed resume text, ATS scoring metrics, section-by-section breakdown, and extracted technical/soft skills.
- **Job Matching Overlap**: Paste a target job description to compute overlap scores, list matching skills, identify missing gaps, and get tailored AI instructions.
- **AI Bullet Point Rewriter**: Transform passive achievements into action-oriented, metrics-driven bullet points using the Groq Llama-3 API.
- **Interview Prep Q&A**: Instantly compile a mock interview prep checklist containing Technical, HR, and Project/Architecture questions.
- **Career Pathways**: Compare current resume skills against target roles to map readiness scores and required skill gaps.
- **Version comparison**: Audit delta scores (+16%) and added/removed skills list between resume iterations.
- **Recruiter Batch Portal**: Simultaneously parse up to 50 resumes, review ranked candidate tables, select candidates to shortlist, and export listings as a CSV file.

## Tech Stack

- **Frontend**: React, Tailwind CSS, Framer Motion, Recharts, Lucide Icons
- **Backend**: Python, Flask, SQLite Database
- **AI Engine**: Groq API (Llama-3 model) / OpenAI API (Fallback)

## Getting Started

1. **Backend Setup**:
   ```bash
   pip install -r requirements.txt
   python app.py
   ```
2. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
