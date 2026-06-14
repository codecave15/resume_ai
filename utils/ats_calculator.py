import re

def calculate_ats_score(text, extracted_skills):
    """
    Calculates an ATS score (out of 100) and section percentages for:
    - Contact Information (Max 100%)
    - Education (Max 100%)
    - Projects (Max 100%)
    - Skills (Max 100%)
    - Experience (Max 100%)
    - Certifications (Max 100%)
    """
    score_breakdown = {
        "skills": 0,
        "education": 0,
        "experience": 0,
        "projects": 0,
        "contact": 0
    }
    
    section_flags = {
        "education_found": False,
        "experience_found": False,
        "projects_found": False,
        "email_found": False,
        "phone_found": False,
        "link_found": False,
        "formatting_good": False,
        "certifications_found": False
    }

    section_percentages = {
        "contact": 0,
        "education": 0,
        "projects": 0,
        "skills": 0,
        "experience": 0,
        "certifications": 0
    }

    if not text:
        return {
            "total_score": 0,
            "breakdown": score_breakdown,
            "flags": section_flags,
            "section_percentages": section_percentages
        }

    text_lower = text.lower()

    # 1. Skills Scoring & Percentage (Max 30 marks backend, Max 100% section)
    total_skills_count = sum(len(skills) for skills in extracted_skills.values())
    if total_skills_count >= 8:
        score_breakdown["skills"] = 30
    elif total_skills_count >= 5:
        score_breakdown["skills"] = 20
    elif total_skills_count >= 2:
        score_breakdown["skills"] = 10
    elif total_skills_count >= 1:
        score_breakdown["skills"] = 5
    
    # Calculate percentage for display
    # 8+ skills = 100%, 6 = 85%, 4 = 70%, 2 = 50%, etc.
    section_percentages["skills"] = min(100, max(0, int((total_skills_count / 8) * 100)))

    # 2. Education Section Scoring & Percentage (Max 20 marks backend, Max 100% section)
    edu_keywords = ["education", "university", "college", "degree", "bachelor", "master", 
                    "phd", "btech", "mtech", "b.tech", "m.tech", "b.sc", "m.sc", 
                    "undergraduate", "postgraduate", "academic background", "qualification"]
    for kw in edu_keywords:
        if re.search(rf"\b{re.escape(kw)}\b", text_lower):
            score_breakdown["education"] = 20
            section_flags["education_found"] = True
            section_percentages["education"] = 100
            break
            
    # Add minor deduction if keyword is found but details are too short
    if section_flags["education_found"] and len(text_lower) < 500:
        section_percentages["education"] = 70

    # 3. Experience Section Scoring & Percentage (Max 20 marks backend, Max 100% section)
    exp_keywords = ["experience", "employment", "work history", "professional background", 
                    "internship", "intern", "work experience", "job history", "professional experience"]
    for kw in exp_keywords:
        if re.search(rf"\b{re.escape(kw)}\b", text_lower):
            score_breakdown["experience"] = 20
            section_flags["experience_found"] = True
            section_percentages["experience"] = 100
            break
            
    # Give a rating if they have very few action verbs or short descriptions
    if section_flags["experience_found"]:
        action_verbs = ["developed", "implemented", "optimized", "managed", "designed", "led", "created", "built"]
        found_verbs = sum(1 for verb in action_verbs if verb in text_lower)
        if found_verbs >= 4:
            section_percentages["experience"] = 95
        elif found_verbs >= 2:
            section_percentages["experience"] = 75
        else:
            section_percentages["experience"] = 60
    else:
        section_percentages["experience"] = 0

    # 4. Projects Section Scoring & Percentage (Max 20 marks backend, Max 100% section)
    proj_keywords = ["project", "projects", "personal project", "academic project", 
                     "portfolio project", "key projects", "open source contribution"]
    for kw in proj_keywords:
        if re.search(rf"\b{re.escape(kw)}\b", text_lower):
            score_breakdown["projects"] = 20
            section_flags["projects_found"] = True
            section_percentages["projects"] = 90
            break
            
    # Deduct projects score slightly if no github or external link is found
    if section_flags["projects_found"]:
        if "github" not in text_lower and "git" not in text_lower:
            section_percentages["projects"] = 70

    # 5. Contact Info Scoring & Percentage (Max 10 marks backend, Max 100% section)
    contact_score = 0
    # Email
    email_pattern = r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+"
    if re.search(email_pattern, text):
        score_breakdown["contact"] += 4
        section_flags["email_found"] = True
        contact_score += 40

    # Phone number
    phone_pattern = r"(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}"
    if re.search(phone_pattern, text):
        score_breakdown["contact"] += 3
        section_flags["phone_found"] = True
        contact_score += 30

    # Links
    link_keywords = ["linkedin.com", "github.com", "portfolio", "http", "www", "git.io"]
    for kw in link_keywords:
        if kw in text_lower:
            score_breakdown["contact"] += 3
            section_flags["link_found"] = True
            contact_score += 30
            break

    score_breakdown["contact"] = min(score_breakdown["contact"], 10)
    section_percentages["contact"] = min(contact_score, 100)

    # 6. Certifications Percentage (Max 100% section - separate display item)
    cert_keywords = ["certification", "certifications", "certified", "license", "credentials", "coursework"]
    for kw in cert_keywords:
        if kw in text_lower:
            section_flags["certifications_found"] = True
            section_percentages["certifications"] = 100
            break
            
    if not section_flags["certifications_found"]:
        # check if they have AWS / Docker / Scrum keywords to award partial credit
        partial_keywords = ["aws", "gcp", "azure", "docker", "kubernetes", "scrum", "agile"]
        matched_partials = sum(1 for p in partial_keywords if p in text_lower)
        if matched_partials >= 2:
            section_percentages["certifications"] = 40
        else:
            section_percentages["certifications"] = 20

    # 7. Formatting check
    list_bullets = ["•", "▪", "◦", "●", "■", "-", "*", "✔"]
    has_bullets = any(bullet in text for bullet in list_bullets)
    if has_bullets:
        section_flags["formatting_good"] = True

    # Total Score
    total_score = sum(score_breakdown.values())
    
    return {
        "total_score": total_score,
        "breakdown": score_breakdown,
        "flags": section_flags,
        "section_percentages": section_percentages
    }
