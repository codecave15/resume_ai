import os
import re
import json

def generate_suggestions(resume_text, extracted_skills, ats_result, jd_match=None, api_key=None, provider="groq"):
    """
    Generates Strengths, Weaknesses, and Recommendations for the resume.
    Supports 'groq' and 'openai' providers, with a fallback to local heuristics.
    """
    if api_key:
        try:
            skills_flat = []
            for cat, list_s in extracted_skills.items():
                skills_flat.extend(list_s)
            skills_str = ", ".join(skills_flat)

            jd_part = ""
            if jd_match and jd_match.get("jd_skills"):
                jd_part = f"""
                Job Description Match Score: {jd_match.get('match_score')}%
                Missing Skills: {', '.join(jd_match.get('missing_skills', []))}
                Matched Skills: {', '.join(jd_match.get('matched_skills', []))}
                """

            prompt = f"""
            You are an expert HR Manager and ATS Resume optimization consultant. 
            Analyze the following resume details and provide detailed suggestions.

            Resume Text (Snippet or Full):
            \"\"\"{resume_text[:4000]}\"\"\"

            Extracted Skills: {skills_str}
            ATS Score Breakdown: {ats_result.get('breakdown')}
            {jd_part}

            Provide a response in strict JSON format with the following keys. Do not include markdown code block syntax (like ```json) in your raw response, just the JSON string:
            {{
                "strengths": ["list of 3-4 key strengths based on projects, skills, structure"],
                "weaknesses": ["list of 2-3 key weaknesses or gaps"],
                "ats_improvements": ["3-4 highly actionable recommendations to improve ATS compatibility and readability"],
                "jd_suggestions": ["2-3 specific suggestions on how to incorporate missing skills or tailor the resume for the job description"]
            }}
            """

            if provider == "groq":
                from groq import Groq
                client = Groq(api_key=api_key)
                response = client.chat.completions.create(
                    model="llama3-8b-8192",
                    messages=[
                        {"role": "system", "content": "You are a helpful ATS resume analyzer that outputs strict JSON."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    max_tokens=800
                )
            else:
                from openai import OpenAI
                client = OpenAI(api_key=api_key)
                response = client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are a helpful ATS resume analyzer that outputs strict JSON."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    max_tokens=800
                )

            content = response.choices[0].message.content.strip()
            if content.startswith("```"):
                content = re.sub(r"^```(?:json)?\n", "", content)
                content = re.sub(r"\n```$", "", content)
            
            return json.loads(content)
            
        except Exception as e:
            print(f"{provider.upper()} API analysis failed, falling back to local analyzer: {e}")
            pass

    return generate_local_suggestions(resume_text, extracted_skills, ats_result, jd_match)


def generate_local_suggestions(resume_text, extracted_skills, ats_result, jd_match=None):
    """
    Local heuristic rules engine to analyze resumes and give helpful suggestions.
    """
    strengths = []
    weaknesses = []
    ats_improvements = []
    jd_suggestions = []

    flags = ats_result.get("flags", {})
    total_skills = sum(len(skills) for skills in extracted_skills.values())
    
    if total_skills >= 8:
        strengths.append(f"Strong skill presence: identified {total_skills} key technical and soft skills.")
    elif total_skills >= 4:
        strengths.append(f"Good technical core with {total_skills} skills successfully mapped.")
        
    if flags.get("experience_found"):
        strengths.append("Professional experience section is clearly structured and identifiable.")
    if flags.get("education_found"):
        strengths.append("Academic background and education details are well-documented.")
    if flags.get("projects_found"):
        strengths.append("Practical experience demonstrated through a dedicated projects section.")
    if flags.get("formatting_good"):
        strengths.append("Excellent layout structure using lists/bullet points, which enhances readability for ATS scanners.")
        
    if not strengths:
        strengths.append("Resume text extracted successfully. Structure contains basic sections.")

    if not flags.get("experience_found"):
        weaknesses.append("Missing or unidentifiable Work Experience section.")
    if not flags.get("education_found"):
        weaknesses.append("Missing Education history or qualifications details.")
    if not flags.get("projects_found"):
        weaknesses.append("No independent projects or portfolios mentioned, limiting hands-on proof.")
    if not flags.get("email_found"):
        weaknesses.append("No email address detected. HR contacts cannot reach you easily.")
    if not flags.get("phone_found"):
        weaknesses.append("No phone contact number identified.")
    if not flags.get("link_found"):
        weaknesses.append("No external links (LinkedIn/GitHub/Portfolio) provided to showcase your work.")
    if total_skills < 5:
        weaknesses.append("Low keyword density: very few technical keywords or frameworks matched.")

    if not weaknesses:
        weaknesses.append("No major missing structural sections found.")

    if not flags.get("experience_found"):
        ats_improvements.append("Create a dedicated 'Professional Experience' or 'Work History' section and list jobs in reverse chronological order.")
    else:
        ats_improvements.append("Use active, high-impact action verbs (e.g., 'Implemented', 'Optimized', 'Led') to start experience bullet points.")

    if not flags.get("projects_found"):
        ats_improvements.append("Add a 'Projects' section describing 2-3 technical projects. Include the tech stack used for each.")
    
    if not flags.get("formatting_good"):
        ats_improvements.append("Convert blocks of text into bulleted lists. Avoid tables, text boxes, and complex graphics that jam ATS software.")

    if not flags.get("link_found"):
        ats_improvements.append("Incorporate professional links such as your GitHub profile and LinkedIn page in your contact section.")

    if total_skills < 8:
        ats_improvements.append("Expand your skills list. Explicitly list tools, databases, and secondary programming languages.")

    if jd_match:
        missing_skills = jd_match.get("missing_skills", [])
        match_score = jd_match.get("match_score", 0)
        
        if match_score == 100:
            jd_suggestions.append("Excellent! Your resume matches all extracted key skills from the job description.")
        elif missing_skills:
            top_missing = missing_skills[:4]
            jd_suggestions.append(f"Tailor your resume by incorporating these missing skills: {', '.join(top_missing)}.")
            jd_suggestions.append("Ensure that where you have experience in these missing skills, you illustrate how they were applied in your 'Projects' or 'Experience' sections rather than just listing them.")
        else:
            jd_suggestions.append("The job description contains very few specific technical skills. Try adding contextual keywords related to the industry.")
    else:
        jd_suggestions.append("Upload/Paste a Job Description next to your resume to get tailormade match suggestions and missing skill reports.")

    return {
        "strengths": strengths[:4],
        "weaknesses": weaknesses[:3] if weaknesses else ["None identified!"],
        "ats_improvements": ats_improvements[:4],
        "jd_suggestions": jd_suggestions
    }


def rewrite_resume_bullet(bullet, role="Software Engineer", api_key=None, provider="groq"):
    """
    Rewrites a simple resume bullet point into quantified, outcome-oriented startup phrases.
    """
    if api_key:
        try:
            prompt = f"""
            You are a professional resume writer. Rewrite this resume bullet point to make it highly professional, action-oriented, and quantified (include metrics and numbers like 40% reduction, $15k saved, 20% latency decrease).
            
            Original Bullet: "{bullet}"
            Role: {role}

            Provide exactly 3 strong, distinct alternative rewrites. Output format must be a raw JSON list of strings, for example:
            [
                "Alternative rewrite 1 incorporating metrics and outcomes",
                "Alternative rewrite 2 focusing on technologies and team influence",
                "Alternative rewrite 3 emphasizing architecture and business scale"
            ]
            Do not include markdown code block syntax (like ```json), just return the raw JSON list string.
            """

            if provider == "groq":
                from groq import Groq
                client = Groq(api_key=api_key)
                response = client.chat.completions.create(
                    model="llama3-8b-8192",
                    messages=[
                        {"role": "system", "content": "You are a helpful assistant that outputs strict JSON lists."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    max_tokens=300
                )
            else:
                from openai import OpenAI
                client = OpenAI(api_key=api_key)
                response = client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are a helpful assistant that outputs strict JSON lists."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    max_tokens=300
                )

            content = response.choices[0].message.content.strip()
            if content.startswith("```"):
                content = re.sub(r"^```(?:json)?\n", "", content)
                content = re.sub(r"\n```$", "", content)
            return json.loads(content)
        except Exception as e:
            print(f"Failed to rewrite bullet via AI: {e}")
            pass

    # Local fallback suggestions based on general templates
    return [
        f"Developed and optimized a responsive {role} platform using standard web frameworks, reducing load times by 40% and increasing engagement.",
        f"Collaborated with cross-functional teams to engineer high-performance backend modules, boosting data processing speed by 25%.",
        f"Re-architected core software features, improving service scalability and eliminating 15% of legacy operational inefficiencies."
    ]


def generate_interview_questions(skills_list, role="Software Engineer", api_key=None, provider="groq"):
    """
    Generates Technical, HR, and Project questions based on candidate's skills.
    """
    skills_str = ", ".join(skills_list) if isinstance(skills_list, list) else str(skills_list)
    
    if api_key:
        try:
            prompt = f"""
            You are a technical interviewer recruiting a {role}. Generate tailored interview questions based on these skills: {skills_str}.
            
            Provide:
            1. Technical Questions (3 questions testing theoretical and practical command of the tech stack)
            2. HR/Behavioral Questions (3 questions evaluating collaboration, problem solving, and attitude)
            3. Project/Architecture Questions (3 questions exploring design decisions and execution)

            Output format must be strict JSON with these exact keys:
            {{
                "technical": ["question 1", "question 2", "question 3"],
                "hr": ["question 1", "question 2", "question 3"],
                "project": ["question 1", "question 2", "question 3"]
            }}
            Do not include markdown code block syntax, just return the JSON string.
            """

            if provider == "groq":
                from groq import Groq
                client = Groq(api_key=api_key)
                response = client.chat.completions.create(
                    model="llama3-8b-8192",
                    messages=[
                        {"role": "system", "content": "You are a technical recruiter that outputs strict JSON."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    max_tokens=500
                )
            else:
                from openai import OpenAI
                client = OpenAI(api_key=api_key)
                response = client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are a technical recruiter that outputs strict JSON."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    max_tokens=500
                )

            content = response.choices[0].message.content.strip()
            if content.startswith("```"):
                content = re.sub(r"^```(?:json)?\n", "", content)
                content = re.sub(r"\n```$", "", content)
            return json.loads(content)
        except Exception as e:
            print(f"Failed to generate questions via AI: {e}")
            pass

    # Local Fallback Questions
    tech_qs = []
    if any(s in skills_str.lower() for s in ["python", "flask"]):
        tech_qs.extend([
            "Explain the difference between Flask's application context and request context.",
            "How does Python manage memory, and what is the role of the Global Interpreter Lock (GIL)?"
        ])
    if "react" in skills_str.lower():
        tech_qs.extend([
            "What is the Virtual DOM, and how does React optimize rendering with fiber reconcilers?",
            "Explain how the useEffect cleanup function works and how to avoid memory leaks."
        ])
    if "sql" in skills_str.lower() or "postgres" in skills_str.lower():
        tech_qs.extend([
            "What is index tuning, and how would you optimize a query containing multiple JOINs?"
        ])
    
    # Fill defaults if short
    while len(tech_qs) < 3:
        tech_qs.append(f"Describe the system lifecycle of a web request in your typical {role} tech stack.")

    return {
        "technical": tech_qs[:3],
        "hr": [
            "Describe a situation where you had a major disagreement with a team member. How did you resolve it?",
            "How do you prioritize deliverables when managing multiple high-priority tickets simultaneously?",
            "Tell me about a time you failed to meet a deadline. What did you learn and how did you communicate it?"
        ],
        "project": [
            "If you were to re-architect your most recent project, what database/hosting trade-offs would you make?",
            "How do you ensure service reliability, testing coverage, and smooth rollbacks in production?",
            "Describe a complex technical bottleneck you faced in a project and the steps you took to diagnose and resolve it."
        ]
    }


def calculate_career_paths(extracted_skills):
    """
    Computes a readiness match percentage for standard tech roles based on parsed resume skills.
    """
    # Flatten skills list
    flat_skills = []
    for category, list_s in extracted_skills.items():
        for skill in list_s:
            flat_skills.append(skill.lower())
    
    skills_set = set(flat_skills)

    career_profiles = {
        "Backend Developer": {
            "core": ["python", "flask", "django", "fastapi", "golang", "java", "nodejs", "node", "express", "sql", "postgresql", "mysql", "mongodb", "redis", "apis", "rest api"],
            "weight": 0.4
        },
        "Full Stack Developer": {
            "core": ["javascript", "typescript", "react", "angular", "vue", "next.js", "nextjs", "html", "css", "nodejs", "node", "flask", "sql", "rest api", "tailwind css", "bootstrap"],
            "weight": 0.4
        },
        "Python Developer": {
            "core": ["python", "flask", "django", "fastapi", "sql", "postgresql", "pandas", "numpy", "git", "docker"],
            "weight": 0.5
        },
        "AI / Data Engineer": {
            "core": ["python", "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch", "keras", "spacy", "nltk", "machine learning", "deep learning", "nlp", "computer vision", "sql"],
            "weight": 0.35
        },
        "DevOps Engineer": {
            "core": ["docker", "kubernetes", "k8s", "git", "jenkins", "ci/cd", "aws", "gcp", "azure", "linux", "terraform", "ansible", "nginx"],
            "weight": 0.3
        }
    }

    recommendations = []
    for role, profile in career_profiles.items():
        role_set = set(profile["core"])
        matched = skills_set & role_set
        
        # Calculate score: matched / (total role items * weight factor)
        if len(role_set) > 0:
            raw_match = len(matched) / (len(role_set) * profile["weight"])
            match_percentage = min(100, max(10, int(raw_match * 100)))
        else:
            match_percentage = 10
            
        recommendations.append({
            "role": role,
            "readiness": match_percentage,
            "matched_keys": sorted(list(matched))
        })
        
    # Sort by readiness descending
    recommendations.sort(key=lambda x: x["readiness"], reverse=True)
    return recommendations
