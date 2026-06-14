import sqlite3
import os
from werkzeug.security import generate_password_hash
import json

DB_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "database")
DB_PATH = os.path.join(DB_DIR, "resume.db")

def get_db_connection():
    """
    Returns a connection to the SQLite database.
    Enables row factory for dictionary-like access.
    """
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    """
    Initializes database tables and performs column migrations for schema updates.
    """
    if not os.path.exists(DB_DIR):
        os.makedirs(DB_DIR)

    conn = get_db_connection()
    cursor = conn.cursor()

    # Create users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        openai_key TEXT
    )
    """)

    # Migration: Add groq_key column if it does not exist
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN groq_key TEXT")
    except sqlite3.OperationalError:
        pass

    # Create resumes table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS resumes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        filename TEXT NOT NULL,
        upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        extracted_text TEXT,
        skills_json TEXT,
        ats_score INTEGER,
        ats_breakdown_json TEXT,
        ats_flags_json TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """)

    # Migration: Add section_percentages_json column if it does not exist
    try:
        cursor.execute("ALTER TABLE resumes ADD COLUMN section_percentages_json TEXT")
        print("Migrated database: added section_percentages_json column to resumes table.")
    except sqlite3.OperationalError:
        pass

    # Create job_matches table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS job_matches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        resume_id INTEGER,
        jd_text TEXT NOT NULL,
        match_score INTEGER,
        jd_skills_json TEXT,
        matched_skills_json TEXT,
        missing_skills_json TEXT,
        suggestions_json TEXT,
        match_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
    """)

    # Check if a default admin exists
    cursor.execute("SELECT * FROM users WHERE role = 'admin'")
    admin = cursor.fetchone()
    if not admin:
        admin_pass = generate_password_hash("admin123")
        try:
            cursor.execute(
                "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
                ("admin", admin_pass, "admin")
            )
            print("Default admin user created: admin / admin123")
        except sqlite3.IntegrityError:
            pass

    conn.commit()
    conn.close()
    print("Database initialized successfully.")

# Helper queries for users
def get_user_by_username(username):
    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
    conn.close()
    return user

def get_user_by_id(user_id):
    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    conn.close()
    return user

def create_user(username, password_hash, role='user'):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
            (username, password_hash, role)
        )
        conn.commit()
        user_id = cursor.lastrowid
        return user_id
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def update_user_openai_key(user_id, api_key):
    conn = get_db_connection()
    conn.execute("UPDATE users SET openai_key = ? WHERE id = ?", (api_key, user_id))
    conn.commit()
    conn.close()

def update_user_groq_key(user_id, api_key):
    conn = get_db_connection()
    conn.execute("UPDATE users SET groq_key = ? WHERE id = ?", (api_key, user_id))
    conn.commit()
    conn.close()

# Helper queries for Resumes
def save_resume(user_id, filename, text, skills_dict, score, breakdown_dict, flags_dict, section_percentages_dict=None):
    if section_percentages_dict is None:
        section_percentages_dict = {}
        
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO resumes (user_id, filename, extracted_text, skills_json, ats_score, ats_breakdown_json, ats_flags_json, section_percentages_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            filename,
            text,
            json.dumps(skills_dict),
            score,
            json.dumps(breakdown_dict),
            json.dumps(flags_dict),
            json.dumps(section_percentages_dict)
        )
    )
    conn.commit()
    resume_id = cursor.lastrowid
    conn.close()
    return resume_id

def get_resume_by_id(resume_id):
    conn = get_db_connection()
    resume = conn.execute("SELECT * FROM resumes WHERE id = ?", (resume_id,)).fetchone()
    conn.close()
    return resume

def get_resumes_by_user(user_id):
    conn = get_db_connection()
    resumes = conn.execute("SELECT * FROM resumes WHERE user_id = ? ORDER BY upload_date DESC", (user_id,)).fetchall()
    conn.close()
    return resumes

# Helper queries for Job Matches
def save_job_match(resume_id, jd_text, match_score, jd_skills, matched_skills, missing_skills, suggestions):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO job_matches (resume_id, jd_text, match_score, jd_skills_json, matched_skills_json, missing_skills_json, suggestions_json)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            resume_id,
            jd_text,
            match_score,
            json.dumps(jd_skills),
            json.dumps(matched_skills),
            json.dumps(missing_skills),
            json.dumps(suggestions)
        )
    )
    conn.commit()
    match_id = cursor.lastrowid
    conn.close()
    return match_id

def get_matches_for_resume(resume_id):
    conn = get_db_connection()
    matches = conn.execute("SELECT * FROM job_matches WHERE resume_id = ? ORDER BY match_date DESC", (resume_id,)).fetchall()
    conn.close()
    return matches

# Admin helper queries
def get_all_users():
    conn = get_db_connection()
    users = conn.execute("SELECT id, username, role, openai_key IS NOT NULL as has_key, groq_key IS NOT NULL as has_groq_key FROM users").fetchall()
    conn.close()
    return users

def get_all_resumes_admin():
    conn = get_db_connection()
    resumes = conn.execute("""
        SELECT r.id, r.filename, r.upload_date, r.ats_score, u.username 
        FROM resumes r 
        JOIN users u ON r.user_id = u.id 
        ORDER BY r.upload_date DESC
    """).fetchall()
    conn.close()
    return resumes

def get_system_stats():
    conn = get_db_connection()
    total_users = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    total_resumes = conn.execute("SELECT COUNT(*) FROM resumes").fetchone()[0]
    total_matches = conn.execute("SELECT COUNT(*) FROM job_matches").fetchone()[0]
    avg_ats = conn.execute("SELECT AVG(ats_score) FROM resumes").fetchone()[0] or 0
    conn.close()
    return {
        "total_users": total_users,
        "total_resumes": total_resumes,
        "total_matches": total_matches,
        "avg_ats": round(avg_ats, 1)
    }
