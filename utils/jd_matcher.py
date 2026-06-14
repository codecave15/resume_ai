from utils.skill_extractor import extract_skills
import re

def match_resume_to_jd(resume_skills_dict, jd_text):
    """
    Compares resume skills against the job description text.
    1. Extracts skills from the Job Description text.
    2. Identifies matching skills.
    3. Identifies missing skills (skills in JD but not in Resume).
    4. Calculates a match score based on matching skills.
    
    Returns a dict with match_score, matched_skills, missing_skills, and recommendations.
    """
    # Flatten resume skills to a simple list of lowercase strings for matching
    resume_skills_flat = []
    for skills in resume_skills_dict.values():
        for skill in skills:
            resume_skills_flat.append(skill.lower())
    
    # Extract skills from Job Description
    jd_skills_dict = extract_skills(jd_text)
    
    # Flatten JD skills
    jd_skills_flat = []
    jd_skills_original_map = {} # maps lowercase to standardized format
    for category, skills in jd_skills_dict.items():
        for skill in skills:
            jd_skills_flat.append(skill.lower())
            jd_skills_original_map[skill.lower()] = skill

    # Find intersection and difference
    resume_set = set(resume_skills_flat)
    jd_set = set(jd_skills_flat)
    
    matched_set = resume_set & jd_set
    missing_set = jd_set - resume_set
    
    # Convert back to standard display format
    matched_skills = [jd_skills_original_map[s] for s in matched_set]
    missing_skills = [jd_skills_original_map[s] for s in missing_set]
    
    # Sort for consistent display
    matched_skills.sort()
    missing_skills.sort()
    
    # Calculate match score
    if len(jd_set) > 0:
        match_score = int((len(matched_set) / len(jd_set)) * 100)
    else:
        # If no specific skills could be extracted from the JD, perform a basic keyword search
        # or return a default of 0% if the JD is too short.
        if len(jd_text.strip()) > 20:
            # Try to match any of the resume skills directly as keywords in the JD text
            found = 0
            for skill in resume_skills_flat:
                if re.search(rf"\b{re.escape(skill)}\b", jd_text.lower()):
                    found += 1
            if len(resume_skills_flat) > 0:
                match_score = int((found / len(resume_skills_flat)) * 100)
                # Cap it at 90% since JD was unstructured
                match_score = min(match_score, 90)
            else:
                match_score = 0
        else:
            match_score = 0

    # Ensure match score is between 0 and 100
    match_score = max(0, min(100, match_score))

    return {
        "match_score": match_score,
        "jd_skills": [jd_skills_original_map[s] for s in jd_skills_flat],
        "matched_skills": matched_skills,
        "missing_skills": missing_skills
    }
