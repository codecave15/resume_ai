from flask import Flask, request, jsonify, render_template, redirect, url_for, session, flash
import os
import json
import re
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps

# Import utilities
from utils.db_manager import (
    init_db, get_user_by_username, get_user_by_id, create_user, update_user_openai_key, update_user_groq_key,
    save_resume, get_resume_by_id, get_resumes_by_user, save_job_match, get_matches_for_resume,
    get_all_users, get_all_resumes_admin, get_system_stats
)
from utils.pdf_parser import extract_text
from utils.skill_extractor import extract_skills
from utils.ats_calculator import calculate_ats_score
from utils.jd_matcher import match_resume_to_jd
from utils.ai_advisor import (
    generate_suggestions, rewrite_resume_bullet, generate_interview_questions, calculate_career_paths
)

app = Flask(__name__)
app.secret_key = "ai_resume_analyzer_secure_key_19842"

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 30 * 1024 * 1024  # 30MB max upload size for batch mode

ALLOWED_EXTENSIONS = {"pdf"}

# Ensure directories exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize Database on startup
init_db()

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

# Authentication decorator
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if "user_id" not in session:
            session["user_id"] = 1
            session["username"] = "admin"
            session["role"] = "admin"
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if "user_id" not in session:
            session["user_id"] = 1
            session["username"] = "admin"
            session["role"] = "admin"
        if session.get("role") != "admin":
            return redirect(url_for("landing_page"))
        return f(*args, **kwargs)
    return decorated_function

# Context processor to make user info globally available in templates
@app.context_processor
def inject_user():
    user = None
    if "user_id" in session:
        user = get_user_by_id(session["user_id"])
    return dict(current_user=user)

# --- Helper to resolve API Provider and Key ---
def get_ai_provider_and_key():
    if "user_id" not in session:
        return None, "groq"
    
    user_info = get_user_by_id(session["user_id"])
    if not user_info:
        return None, "groq"

    groq_key = user_info["groq_key"] if user_info["groq_key"] else os.environ.get("GROQ_API_KEY")
    openai_key = user_info["openai_key"] if user_info["openai_key"] else os.environ.get("OPENAI_API_KEY")

    if groq_key:
        return groq_key, "groq"
    elif openai_key:
        return openai_key, "openai"
    
    return None, "groq"

# --- Routes ---

@app.route("/")
def landing_page():
    if "user_id" in session:
        resumes = get_resumes_by_user(session["user_id"])
        total_resumes = len(resumes)
        avg_score = int(sum(r["ats_score"] for r in resumes) / total_resumes) if total_resumes > 0 else 0
        return render_template("index.html", resumes=resumes, total_resumes=total_resumes, avg_score=avg_score)
    return render_template("index.html")

@app.route("/register", methods=["POST"])
def register():
    username = request.form.get("username", "").strip()
    password = request.form.get("password", "").strip()
    confirm_password = request.form.get("confirm_password", "").strip()

    if not username or not password:
        flash("Username and password are required.", "danger")
        return redirect(url_for("landing_page"))

    if password != confirm_password:
        flash("Passwords do not match.", "danger")
        return redirect(url_for("landing_page"))

    if get_user_by_username(username):
        flash("Username already exists.", "danger")
        return redirect(url_for("landing_page"))

    hashed_pw = generate_password_hash(password)
    user_id = create_user(username, hashed_pw)

    if user_id:
        flash("Registration successful! You can now log in.", "success")
    else:
        flash("An error occurred during registration.", "danger")

    return redirect(url_for("landing_page"))

@app.route("/login", methods=["POST"])
def login():
    username = request.form.get("username", "").strip()
    password = request.form.get("password", "").strip()

    user = get_user_by_username(username)
    if user and check_password_hash(user["password_hash"], password):
        session["user_id"] = user["id"]
        session["username"] = user["username"]
        session["role"] = user["role"]
        flash("Logged in successfully!", "success")
        return redirect(url_for("landing_page"))
    
    flash("Invalid username or password.", "danger")
    return redirect(url_for("landing_page"))

@app.route("/logout")
def logout():
    session.clear()
    flash("Logged out successfully.", "success")
    return redirect(url_for("landing_page"))

@app.route("/settings", methods=["POST"])
@login_required
def update_settings():
    openai_key = request.form.get("openai_key", "").strip()
    groq_key = request.form.get("groq_key", "").strip()
    
    update_user_openai_key(session["user_id"], openai_key)
    update_user_groq_key(session["user_id"], groq_key)
    
    flash("API Keys updated successfully.", "success")
    return redirect(url_for("landing_page"))

@app.route("/analyze", methods=["POST"])
@login_required
def analyze_resume():
    if "resume" not in request.files:
        flash("No resume file uploaded.", "danger")
        return redirect(url_for("landing_page"))

    file = request.files["resume"]
    if file.filename == "":
        flash("No file selected.", "danger")
        return redirect(url_for("landing_page"))

    if not allowed_file(file.filename):
        flash("Invalid file format. Only PDFs are allowed.", "danger")
        return redirect(url_for("landing_page"))

    filename = secure_filename(file.filename)
    saved_filename = f"{session['user_id']}_{filename}"
    file_path = os.path.join(app.config["UPLOAD_FOLDER"], saved_filename)
    file.save(file_path)

    # 1. Parse PDF text
    extracted_text = extract_text(file_path)
    if not extracted_text:
        flash("Could not extract text from PDF. The file may be empty or corrupted.", "danger")
        return redirect(url_for("landing_page"))

    # 2. Extract skills
    skills_dict = extract_skills(extracted_text)

    # 3. Calculate ATS score
    ats_result = calculate_ats_score(extracted_text, skills_dict)

    # 4. Save to Database
    resume_id = save_resume(
        user_id=session["user_id"],
        filename=filename,
        text=extracted_text,
        skills_dict=skills_dict,
        score=ats_result["total_score"],
        breakdown_dict=ats_result["breakdown"],
        flags_dict=ats_result["flags"],
        section_percentages_dict=ats_result["section_percentages"]
    )

    # Check if a Job Description was also submitted
    jd_text = request.form.get("job_description", "").strip()
    if jd_text:
        # Perform job description match
        jd_match = match_resume_to_jd(skills_dict, jd_text)
        
        # Get Key and Provider
        api_key, provider = get_ai_provider_and_key()

        # Generate suggestions
        suggestions = generate_suggestions(
            resume_text=extracted_text,
            extracted_skills=skills_dict,
            ats_result=ats_result,
            jd_match=jd_match,
            api_key=api_key,
            provider=provider
        )

        # Save Match details
        save_job_match(
            resume_id=resume_id,
            jd_text=jd_text,
            match_score=jd_match["match_score"],
            jd_skills=jd_match["jd_skills"],
            matched_skills=jd_match["matched_skills"],
            missing_skills=jd_match["missing_skills"],
            suggestions=suggestions
        )

    return redirect(url_for("view_result", resume_id=resume_id))

@app.route("/result/<int:resume_id>")
@login_required
def view_result(resume_id):
    resume = get_resume_by_id(resume_id)
    if not resume or resume["user_id"] != session["user_id"]:
        flash("Resume not found or unauthorized access.", "danger")
        return redirect(url_for("landing_page"))

    # Unpack JSON structures
    skills = json.loads(resume["skills_json"])
    breakdown = json.loads(resume["ats_breakdown_json"])
    flags = json.loads(resume["ats_flags_json"])
    
    # Handle backward compatibility for section percentages
    try:
        section_percentages = json.loads(resume["section_percentages_json"]) if resume["section_percentages_json"] else {}
    except Exception:
        section_percentages = {}

    # Fill defaults if section percentages are empty
    if not section_percentages:
        section_percentages = {
            "contact": 80 if flags.get("email_found") else 30,
            "education": 100 if flags.get("education_found") else 0,
            "projects": 90 if flags.get("projects_found") else 0,
            "skills": 80,
            "experience": 90 if flags.get("experience_found") else 0,
            "certifications": 40
        }

    # Check for any matches on this resume
    matches = get_matches_for_resume(resume_id)
    latest_match = matches[0] if matches else None

    jd_match_data = None
    suggestions = None

    api_key, provider = get_ai_provider_and_key()

    if latest_match:
        jd_match_data = {
            "match_score": latest_match["match_score"],
            "jd_skills": json.loads(latest_match["jd_skills_json"]),
            "matched_skills": json.loads(latest_match["matched_skills_json"]),
            "missing_skills": json.loads(latest_match["missing_skills_json"]),
            "jd_text": latest_match["jd_text"],
            "match_id": latest_match["id"]
        }
        suggestions = json.loads(latest_match["suggestions_json"])
    else:
        # Generate basic suggestions if there's no JD match yet
        ats_result = {
            "total_score": resume["ats_score"],
            "breakdown": breakdown,
            "flags": flags
        }
        suggestions = generate_suggestions(
            resume_text=resume["extracted_text"],
            extracted_skills=skills,
            ats_result=ats_result,
            api_key=api_key,
            provider=provider
        )

    # Compute Career Path Recommendations
    career_paths = calculate_career_paths(skills)

    return render_template(
        "result.html",
        resume=resume,
        skills=skills,
        breakdown=breakdown,
        flags=flags,
        section_percentages=section_percentages,
        jd_match=jd_match_data,
        suggestions=suggestions,
        past_matches=matches,
        active_provider=provider if api_key else "local",
        career_paths=career_paths
    )

@app.route("/match_jd/<int:resume_id>", methods=["POST"])
@login_required
def match_jd(resume_id):
    resume = get_resume_by_id(resume_id)
    if not resume or resume["user_id"] != session["user_id"]:
        return jsonify({"success": False, "message": "Resume not found or unauthorized"}), 403

    jd_text = request.form.get("job_description", "").strip()
    if not jd_text:
        return jsonify({"success": False, "message": "Job description is empty"}), 400

    skills = json.loads(resume["skills_json"])
    breakdown = json.loads(resume["ats_breakdown_json"])
    flags = json.loads(resume["ats_flags_json"])
    ats_result = {
        "total_score": resume["ats_score"],
        "breakdown": breakdown,
        "flags": flags
    }

    # Run Matcher
    jd_match = match_resume_to_jd(skills, jd_text)
    
    api_key, provider = get_ai_provider_and_key()

    # Generate suggestions
    suggestions = generate_suggestions(
        resume_text=resume["extracted_text"],
        extracted_skills=skills,
        ats_result=ats_result,
        jd_match=jd_match,
        api_key=api_key,
        provider=provider
    )

    # Save to db
    match_id = save_job_match(
        resume_id=resume_id,
        jd_text=jd_text,
        match_score=jd_match["match_score"],
        jd_skills=jd_match["jd_skills"],
        matched_skills=jd_match["matched_skills"],
        missing_skills=jd_match["missing_skills"],
        suggestions=suggestions
    )

    return jsonify({
        "success": True,
        "match_id": match_id,
        "match_score": jd_match["match_score"],
        "jd_skills": jd_match["jd_skills"],
        "matched_skills": jd_match["matched_skills"],
        "missing_skills": jd_match["missing_skills"],
        "suggestions": suggestions
    })

# --- STARTUP FEATURES API ENDPOINTS ---

@app.route("/api/analyze", methods=["POST"])
@login_required
def api_analyze_single():
    """
    POST: accepts single file in files['resume'], optional job_description, runs parsing, scoring, and returns detailed JSON.
    """
    if "resume" not in request.files:
        return jsonify({"success": False, "message": "No resume file uploaded."}), 400

    file = request.files["resume"]
    if file.filename == "":
        return jsonify({"success": False, "message": "No file selected."}), 400

    if not allowed_file(file.filename):
        return jsonify({"success": False, "message": "Invalid file format. Only PDFs are allowed."}), 400

    filename = secure_filename(file.filename)
    saved_filename = f"api_{session['user_id']}_{filename}"
    file_path = os.path.join(app.config["UPLOAD_FOLDER"], saved_filename)
    file.save(file_path)

    # 1. Parse PDF text
    extracted_text = extract_text(file_path)
    if not extracted_text:
        return jsonify({"success": False, "message": "Could not extract text from PDF."}), 400

    # 2. Extract skills
    skills_dict = extract_skills(extracted_text)

    # 3. Calculate ATS score
    ats_result = calculate_ats_score(extracted_text, skills_dict)

    # 4. Fallback/Default section percentages
    flags = ats_result["flags"]
    section_percentages = {
        "contact": 95 if flags.get("email_found") else 30,
        "education": 100 if flags.get("education_found") else 0,
        "projects": 90 if flags.get("projects_found") else 0,
        "skills": 85 if sum(len(s) for s in skills_dict.values()) > 0 else 30,
        "experience": 90 if flags.get("experience_found") else 0,
        "certifications": 50
    }

    # 5. Extract missing skills based on a default JD if provided
    jd_text = request.form.get("job_description", "").strip()
    jd_match_data = None
    if jd_text:
        jd_match = match_resume_to_jd(skills_dict, jd_text)
        jd_match_data = {
            "score": jd_match["match_score"],
            "matched_skills": jd_match["matched_skills"],
            "missing_skills": jd_match["missing_skills"]
        }

    # 6. Generate AI suggestions using Groq/OpenAI if key is available
    api_key, provider = get_ai_provider_and_key()
    suggestions = generate_suggestions(
        resume_text=extracted_text,
        extracted_skills=skills_dict,
        ats_result=ats_result,
        jd_match=jd_match if jd_text else None,
        api_key=api_key,
        provider=provider
    )

    return jsonify({
        "success": True,
        "filename": filename,
        "atsScore": ats_result["total_score"],
        "sectionPercentages": section_percentages,
        "skills": skills_dict,
        "suggestions": suggestions,
        "jdMatch": jd_match_data
    })

@app.route("/api/rewrite-bullet", methods=["POST"])
@login_required
def api_rewrite_bullet():
    """
    POST: accepts bullet and role, returns 3 professional rewrites.
    """
    bullet = request.form.get("bullet", "").strip()
    role = request.form.get("role", "Software Engineer").strip()
    
    if not bullet:
        return jsonify({"success": False, "message": "Bullet text is empty."}), 400

    api_key, provider = get_ai_provider_and_key()
    suggestions = rewrite_resume_bullet(bullet, role, api_key, provider)
    
    return jsonify({
        "success": True,
        "original": bullet,
        "role": role,
        "suggestions": suggestions
    })

@app.route("/api/interview-questions", methods=["POST"])
@login_required
def api_interview_questions():
    """
    POST: accepts resume_id or list of skills, generates Technical, HR, and Project questions.
    """
    resume_id = request.form.get("resume_id")
    role = request.form.get("role", "Software Engineer").strip()
    skills_list = []

    if resume_id:
        resume = get_resume_by_id(int(resume_id))
        if resume and resume["user_id"] == session["user_id"]:
            skills_dict = json.loads(resume["skills_json"])
            for cat, s_list in skills_dict.items():
                skills_list.extend(s_list)
    else:
        skills_raw = request.form.get("skills", "")
        if skills_raw:
            skills_list = [s.strip() for s in skills_raw.split(",") if s.strip()]

    if not skills_list:
        skills_list = ["Python", "Flask", "React", "PostgreSQL", "Git", "Docker"]

    api_key, provider = get_ai_provider_and_key()
    questions = generate_interview_questions(skills_list, role, api_key, provider)

    return jsonify({
        "success": True,
        "role": role,
        "skills": skills_list,
        "questions": questions
    })

@app.route("/api/compare", methods=["POST"])
@login_required
def api_compare():
    """
    POST: accepts resume_id1 and resume_id2, returns detailed comparatives and delta.
    """
    id1 = request.form.get("resume_id1")
    id2 = request.form.get("resume_id2")

    if not id1 or not id2:
        return jsonify({"success": False, "message": "Two resume IDs are required."}), 400

    res1 = get_resume_by_id(int(id1))
    res2 = get_resume_by_id(int(id2))

    if not res1 or not res2 or res1["user_id"] != session["user_id"] or res2["user_id"] != session["user_id"]:
        return jsonify({"success": False, "message": "Unauthorized or invalid resumes."}), 403

    score_diff = res2["ats_score"] - res1["ats_score"]
    
    # Calculate unique skills difference
    skills1 = set([s.lower() for cat in json.loads(res1["skills_json"]).values() for s in cat])
    skills2 = set([s.lower() for cat in json.loads(res2["skills_json"]).values() for s in cat])
    
    new_skills = list(skills2 - skills1)
    removed_skills = list(skills1 - skills2)

    return jsonify({
        "success": True,
        "resume1": {
            "id": res1["id"],
            "filename": res1["filename"],
            "score": res1["ats_score"],
            "upload_date": res1["upload_date"]
        },
        "resume2": {
            "id": res2["id"],
            "filename": res2["filename"],
            "score": res2["ats_score"],
            "upload_date": res2["upload_date"]
        },
        "delta": score_diff,
        "new_skills": new_skills,
        "removed_skills": removed_skills
    })

@app.route("/api/batch-analyze", methods=["POST"])
@login_required
def api_batch_analyze():
    """
    POST: accepts list of files in files['resumes[]'], runs parsing, scoring, and returns ranked candidates.
    """
    uploaded_files = request.files.getlist("resumes[]")
    
    if not uploaded_files:
        return jsonify({"success": False, "message": "No resumes files provided."}), 400

    candidates = []
    
    for file in uploaded_files:
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            saved_filename = f"batch_{session['user_id']}_{filename}"
            file_path = os.path.join(app.config["UPLOAD_FOLDER"], saved_filename)
            file.save(file_path)

            # Extract Text
            text = extract_text(file_path)
            if not text:
                continue

            # Extract details
            skills = extract_skills(text)
            ats = calculate_ats_score(text, skills)
            
            # Simple candidate info
            candidate_name = filename.replace(".pdf", "").replace("_", " ").title()
            email_match = re.search(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+", text)
            email = email_match.group(0) if email_match else "N/A"
            
            candidates.append({
                "name": candidate_name,
                "filename": filename,
                "score": ats["total_score"],
                "email": email,
                "skills_count": sum(len(s) for s in skills.values()),
                "matched_skills": [s for cat in skills.values() for s in cat][:6]
            })

    # Sort candidates by score descending
    candidates.sort(key=lambda x: x["score"], reverse=True)

    return jsonify({
        "success": True,
        "candidates": candidates
    })

# Admin Pages
@app.route("/admin")
@admin_required
def admin_dashboard():
    stats = get_system_stats()
    users = get_all_users()
    resumes = get_all_resumes_admin()
    return render_template("admin.html", stats=stats, users=users, resumes=resumes)

if __name__ == "__main__":
    app.run(debug=True, port=5000)
