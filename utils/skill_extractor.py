import re

# Comprehensive list of skills organized by categories
SKILL_DATABASE = {
    "Programming Languages": [
        "python", "javascript", "typescript", "java", "c++", "c#", "c", "ruby", 
        "php", "go", "golang", "rust", "swift", "kotlin", "r", "matlab", "scala", 
        "perl", "sql", "html", "css", "solidity", "dart"
    ],
    "Frameworks & Libraries": [
        "flask", "django", "fastapi", "spring boot", "spring", "react", "react native", 
        "angular", "vue", "nodejs", "node", "express", "svelte", "nextjs", "next.js", 
        "bootstrap", "tailwindcss", "tailwind", "jquery", "hibernate", ".net", "dotnet", 
        "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch", "keras", "spacy", 
        "nltk", "opencv", "redux", "express.js"
    ],
    "Databases & Tools": [
        "mysql", "postgresql", "postgres", "sqlite", "mongodb", "redis", "oracle", 
        "firebase", "dynamodb", "elasticsearch", "docker", "kubernetes", "k8s", "git", 
        "github", "gitlab", "jenkins", "ansible", "terraform", "maven", "gradle", "npm", 
        "pip", "yarn", "webpack", "vite", "postman"
    ],
    "Cloud & Infrastructure": [
        "aws", "amazon web services", "azure", "google cloud", "gcp", "heroku", 
        "netlify", "vercel", "digitalocean", "linux", "unix", "nginx", "apache", "cloudflare"
    ],
    "Methodologies & Concepts": [
        "agile", "scrum", "rest api", "restful api", "graphql", "microservices", 
        "system design", "data structures", "algorithms", "oop", "mvc", "ci/cd", 
        "continuous integration", "tdd", "unit testing", "machine learning", "deep learning", 
        "data science", "natural language processing", "nlp", "computer vision", "web scraping"
    ],
    "Soft Skills & Business": [
        "communication", "teamwork", "leadership", "problem solving", "critical thinking", 
        "time management", "project management", "product management", "collaboration", 
        "presentation", "negotiation", "creativity", "adaptability", "decision making"
    ]
}

def extract_skills(text):
    """
    Extracts matches from the SKILL_DATABASE list in the text.
    Handles boundaries for both word characters and special symbols like C++, C#, .NET.
    Returns a dictionary of matched skills categorized by skill type.
    """
    if not text:
        return {}

    text_lower = text.lower()
    extracted = {}

    for category, skills in SKILL_DATABASE.items():
        matched_in_category = []
        for skill in skills:
            # Escape skill for safe regex usage
            # Special case for languages/frameworks containing special characters: c++, c#, .net
            escaped_skill = re.escape(skill)
            
            # Create regex boundary rules depending on characters
            if skill in ["c++", "c#", ".net"]:
                # For special characters, match them as-is but ensure they aren't part of a larger word
                pattern = rf"(?:^|\s|\b){escaped_skill}(?:\s|\b|$)"
            else:
                # Standard word boundary matching
                pattern = rf"\b{escaped_skill}\b"
            
            if re.search(pattern, text_lower):
                # Standardize capitalization based on database casing
                # (Capitalize first letter or use preset proper capitalization)
                standardized = skill
                if skill == "c++": standardized = "C++"
                elif skill == "c#": standardized = "C#"
                elif skill == ".net": standardized = ".NET"
                elif skill == "nodejs" or skill == "node": standardized = "Node.js"
                elif skill == "nextjs" or skill == "next.js": standardized = "Next.js"
                elif skill == "javascript": standardized = "JavaScript"
                elif skill == "typescript": standardized = "TypeScript"
                elif skill == "postgresql" or skill == "postgres": standardized = "PostgreSQL"
                elif skill == "mongodb": standardized = "MongoDB"
                elif skill == "mysql": standardized = "MySQL"
                elif skill == "sqlite": standardized = "SQLite"
                elif skill == "rest api" or skill == "restful api": standardized = "REST API"
                elif skill == "ci/cd": standardized = "CI/CD"
                elif skill == "aws": standardized = "AWS"
                elif skill == "gcp": standardized = "GCP"
                elif skill == "oop": standardized = "OOP"
                elif skill == "mvc": standardized = "MVC"
                elif skill == "nlp": standardized = "NLP"
                elif skill == "tdd": standardized = "TDD"
                elif skill == "k8s": standardized = "Kubernetes"
                elif skill == "html": standardized = "HTML"
                elif skill == "css": standardized = "CSS"
                elif skill == "sql": standardized = "SQL"
                elif skill == "git": standardized = "Git"
                elif skill == "github": standardized = "GitHub"
                elif skill == "gitlab": standardized = "GitLab"
                elif skill == "api": standardized = "API"
                else:
                    # Title case others
                    standardized = skill.title()
                
                # Deduplicate naming aliases (e.g. dotnet -> .NET, node -> Node.js, postgres -> PostgreSQL)
                if standardized == "Dotnet": standardized = ".NET"
                if standardized == "Node": standardized = "Node.js"
                if standardized == "Postgres": standardized = "PostgreSQL"
                if standardized == "Golang": standardized = "Go"
                if standardized == "Tailwindcss": standardized = "Tailwind CSS"
                if standardized == "Tailwind": standardized = "Tailwind CSS"
                if standardized == "Amazon Web Services": standardized = "AWS"
                
                if standardized not in matched_in_category:
                    matched_in_category.append(standardized)
        
        if matched_in_category:
            extracted[category] = sorted(matched_in_category)

    return extracted
