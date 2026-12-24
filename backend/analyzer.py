"""Core resume analysis engine using PyMuPDF and scikit-learn.

Performs deterministic, local NLP analysis without any external AI API:
- PDF text extraction and structural checks via PyMuPDF (fitz)
- Curated multi-category skill extraction with boundary-aware alias matching
- TF-IDF vectorization and cosine similarity via scikit-learn
- High-importance job description keyword extraction and gap detection
- Honest, evidence-based improvement suggestions (never invents experience)
"""

from __future__ import annotations

import re
from typing import Any

import pymupdf
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Maps canonical skill display name -> (category, list of lowercase match patterns)
SKILL_CATALOG: dict[str, tuple[str, list[str]]] = {
    # Programming Languages
    "Python": ("Programming Languages", ["python", "py"]),
    "JavaScript": ("Programming Languages", ["javascript", "ecmascript", "es6"]),
    "TypeScript": ("Programming Languages", ["typescript"]),
    "Java": ("Programming Languages", ["java"]),
    "C++": ("Programming Languages", ["c++", "cpp"]),
    "C#": ("Programming Languages", ["c#", "csharp"]),
    "C": ("Programming Languages", ["c language", "c programming"]),
    "Go": ("Programming Languages", ["golang", "go programming", "go language"]),
    "Rust": ("Programming Languages", ["rust"]),
    "Ruby": ("Programming Languages", ["ruby"]),
    "PHP": ("Programming Languages", ["php"]),
    "Swift": ("Programming Languages", ["swift"]),
    "Kotlin": ("Programming Languages", ["kotlin"]),
    "Scala": ("Programming Languages", ["scala"]),
    "R": ("Programming Languages", ["r programming", "r language", "rstudio"]),
    "SQL": ("Programming Languages", ["sql", "t-sql", "pl/sql"]),
    "Bash": ("Programming Languages", ["bash", "shell scripting", "powershell"]),
    "HTML": ("Programming Languages", ["html", "html5"]),
    "CSS": ("Programming Languages", ["css", "css3"]),
    "Dart": ("Programming Languages", ["dart"]),

    # Frontend & Mobile
    "React": ("Frontend & Mobile", ["react", "reactjs", "react.js"]),
    "Next.js": ("Frontend & Mobile", ["next.js", "nextjs"]),
    "Vue.js": ("Frontend & Mobile", ["vue", "vuejs", "vue.js"]),
    "Angular": ("Frontend & Mobile", ["angular", "angularjs"]),
    "Svelte": ("Frontend & Mobile", ["svelte", "sveltekit"]),
    "Tailwind CSS": ("Frontend & Mobile", ["tailwind", "tailwindcss", "tailwind css"]),
    "Bootstrap": ("Frontend & Mobile", ["bootstrap"]),
    "Redux": ("Frontend & Mobile", ["redux", "redux toolkit"]),
    "React Native": ("Frontend & Mobile", ["react native"]),
    "Flutter": ("Frontend & Mobile", ["flutter"]),
    "Responsive Design": ("Frontend & Mobile", ["responsive design", "mobile-first", "responsive ui"]),
    "Accessibility": ("Frontend & Mobile", ["accessibility", "wcag", "a11y"]),
    "Webpack": ("Frontend & Mobile", ["webpack"]),
    "Vite": ("Frontend & Mobile", ["vite"]),
    "Storybook": ("Frontend & Mobile", ["storybook"]),
    "Framer Motion": ("Frontend & Mobile", ["framer motion"]),

    # Backend & APIs
    "Node.js": ("Backend & APIs", ["node.js", "nodejs"]),
    "Express.js": ("Backend & APIs", ["express", "express.js", "expressjs"]),
    "FastAPI": ("Backend & APIs", ["fastapi"]),
    "Django": ("Backend & APIs", ["django"]),
    "Flask": ("Backend & APIs", ["flask"]),
    "Spring Boot": ("Backend & APIs", ["spring boot", "springboot"]),
    "ASP.NET": ("Backend & APIs", ["asp.net", ".net", "dotnet"]),
    "Ruby on Rails": ("Backend & APIs", ["ruby on rails", "rails"]),
    "GraphQL": ("Backend & APIs", ["graphql"]),
    "REST APIs": ("Backend & APIs", ["rest api", "rest apis", "restful", "rest"]),
    "gRPC": ("Backend & APIs", ["grpc"]),
    "WebSockets": ("Backend & APIs", ["websocket", "websockets"]),
    "Microservices": ("Backend & APIs", ["microservices", "microservice"]),
    "Celery": ("Backend & APIs", ["celery"]),
    "Apache Kafka": ("Backend & APIs", ["kafka", "apache kafka"]),
    "RabbitMQ": ("Backend & APIs", ["rabbitmq"]),
    "Authentication": ("Backend & APIs", ["oauth", "oauth2", "jwt", "saml", "sso"]),

    # Databases & Storage
    "PostgreSQL": ("Databases & Storage", ["postgresql", "postgres"]),
    "MySQL": ("Databases & Storage", ["mysql"]),
    "MongoDB": ("Databases & Storage", ["mongodb", "mongo"]),
    "Redis": ("Databases & Storage", ["redis"]),
    "SQLite": ("Databases & Storage", ["sqlite"]),
    "Oracle": ("Databases & Storage", ["oracle db", "oracle database"]),
    "SQL Server": ("Databases & Storage", ["sql server", "mssql"]),
    "Elasticsearch": ("Databases & Storage", ["elasticsearch", "elastic search"]),
    "DynamoDB": ("Databases & Storage", ["dynamodb"]),
    "Cassandra": ("Databases & Storage", ["cassandra"]),
    "Supabase": ("Databases & Storage", ["supabase"]),
    "Firebase": ("Databases & Storage", ["firebase", "firestore"]),
    "Prisma": ("Databases & Storage", ["prisma"]),
    "SQLAlchemy": ("Databases & Storage", ["sqlalchemy"]),
    "Snowflake": ("Databases & Storage", ["snowflake"]),
    "BigQuery": ("Databases & Storage", ["bigquery"]),

    # Cloud & DevOps
    "AWS": ("Cloud & DevOps", ["aws", "amazon web services"]),
    "Azure": ("Cloud & DevOps", ["azure", "microsoft azure"]),
    "Google Cloud": ("Cloud & DevOps", ["gcp", "google cloud", "google cloud platform"]),
    "Docker": ("Cloud & DevOps", ["docker", "containerization", "containers"]),
    "Kubernetes": ("Cloud & DevOps", ["kubernetes", "k8s"]),
    "Terraform": ("Cloud & DevOps", ["terraform", "infrastructure as code", "iac"]),
    "Ansible": ("Cloud & DevOps", ["ansible"]),
    "CI/CD": ("Cloud & DevOps", ["ci/cd", "cicd", "continuous integration", "continuous deployment"]),
    "GitHub Actions": ("Cloud & DevOps", ["github actions"]),
    "GitLab CI": ("Cloud & DevOps", ["gitlab ci", "gitlab-ci"]),
    "Jenkins": ("Cloud & DevOps", ["jenkins"]),
    "Nginx": ("Cloud & DevOps", ["nginx"]),
    "Linux": ("Cloud & DevOps", ["linux", "ubuntu", "centos", "debian"]),
    "Serverless": ("Cloud & DevOps", ["serverless", "aws lambda", "cloud functions"]),
    "Prometheus": ("Cloud & DevOps", ["prometheus"]),
    "Grafana": ("Cloud & DevOps", ["grafana"]),
    "Datadog": ("Cloud & DevOps", ["datadog"]),
    "Monitoring": ("Cloud & DevOps", ["observability", "monitoring", "logging"]),

    # Data, ML & AI
    "Machine Learning": ("Data & AI", ["machine learning", "ml"]),
    "Deep Learning": ("Data & AI", ["deep learning"]),
    "NLP": ("Data & AI", ["nlp", "natural language processing"]),
    "LLMs": ("Data & AI", ["llm", "llms", "large language models", "large language model"]),
    "RAG": ("Data & AI", ["rag", "retrieval augmented generation", "retrieval-augmented generation"]),
    "scikit-learn": ("Data & AI", ["scikit-learn", "sklearn", "scikit learn"]),
    "TensorFlow": ("Data & AI", ["tensorflow"]),
    "PyTorch": ("Data & AI", ["pytorch"]),
    "Pandas": ("Data & AI", ["pandas"]),
    "NumPy": ("Data & AI", ["numpy"]),
    "Matplotlib": ("Data & AI", ["matplotlib"]),
    "Seaborn": ("Data & AI", ["seaborn"]),
    "PyMuPDF": ("Data & AI", ["pymupdf", "fitz"]),
    "OpenCV": ("Data & AI", ["opencv"]),
    "Hugging Face": ("Data & AI", ["hugging face", "huggingface", "transformers"]),
    "LangChain": ("Data & AI", ["langchain"]),
    "Feature Engineering": ("Data & AI", ["feature engineering"]),
    "Data Analysis": ("Data & AI", ["data analysis", "data analytics", "exploratory data analysis"]),
    "Data Visualization": ("Data & AI", ["data visualization", "tableau", "power bi", "powerbi"]),
    "ETL": ("Data & AI", ["etl", "data pipeline", "data pipelines", "airflow"]),
    "Apache Spark": ("Data & AI", ["spark", "pyspark", "apache spark"]),
    "Statistics": ("Data & AI", ["statistics", "statistical modeling", "a/b testing", "hypothesis testing"]),
    "Computer Vision": ("Data & AI", ["computer vision"]),

    # Testing, Quality & Tools
    "Git": ("Tools & Testing", ["git", "github", "gitlab", "bitbucket"]),
    "Unit Testing": ("Tools & Testing", ["unit testing", "unit tests"]),
    "Pytest": ("Tools & Testing", ["pytest"]),
    "Jest": ("Tools & Testing", ["jest"]),
    "Cypress": ("Tools & Testing", ["cypress"]),
    "Playwright": ("Tools & Testing", ["playwright"]),
    "Selenium": ("Tools & Testing", ["selenium"]),
    "Postman": ("Tools & Testing", ["postman"]),
    "Swagger / OpenAPI": ("Tools & Testing", ["swagger", "openapi"]),
    "Jira": ("Tools & Testing", ["jira", "confluence"]),
    "Figma": ("Tools & Testing", ["figma"]),
    "TDD": ("Tools & Testing", ["tdd", "test-driven development"]),
    "Security": ("Tools & Testing", ["owasp", "cybersecurity", "application security", "appsec", "penetration testing"]),
    "Performance Optimization": ("Tools & Testing", ["performance optimization", "web vitals", "profiling", "caching"]),

    # Professional & Methodologies
    "Agile / Scrum": ("Methodology & Soft Skills", ["agile", "scrum", "kanban"]),
    "System Design": ("Methodology & Soft Skills", ["system design", "software architecture", "distributed systems"]),
    "Problem Solving": ("Methodology & Soft Skills", ["problem solving", "problem-solving"]),
    "Communication": ("Methodology & Soft Skills", ["communication", "stakeholder management"]),
    "Leadership": ("Methodology & Soft Skills", ["leadership", "mentoring", "mentorship", "tech lead"]),
    "Cross-Functional Collaboration": ("Methodology & Soft Skills", ["cross-functional", "collaboration", "teamwork"]),
    "Code Review": ("Methodology & Soft Skills", ["code review", "code reviews", "peer review"]),
    "Technical Writing": ("Methodology & Soft Skills", ["technical writing", "documentation"]),
    "Project Management": ("Methodology & Soft Skills", ["project management", "roadmap"]),
    "Product Sense": ("Methodology & Soft Skills", ["product thinking", "product sense", "user-centered"]),
}

# Generic job-posting boilerplate words excluded from keyword gap rankings
BOILERPLATE_WORDS = {
    "ability", "able", "across", "also", "apply", "applying", "area", "areas",
    "background", "based", "benefit", "benefits", "best", "build", "building",
    "candidate", "candidates", "collaborate", "comfortable", "company", "competitive",
    "complex", "core", "create", "creating", "culture", "current", "day", "deep",
    "deliver", "delivering", "demonstrated", "depend", "design", "develop", "developer",
    "developing", "development", "different", "disability", "diverse", "diversity",
    "drive", "driven", "duty", "duties", "effective", "effectively", "employee",
    "employer", "employment", "end", "engineer", "engineering", "ensure", "environment",
    "equal", "etc", "excellent", "exciting", "experience", "experienced", "familiar",
    "familiarity", "fast", "field", "following", "full", "gender", "general", "global",
    "good", "great", "grow", "growing", "growth", "hands", "help", "high", "highly",
    "hiring", "ideal", "impact", "implement", "including", "individual", "industry",
    "innovative", "internal", "job", "join", "key", "knowledge", "large", "level",
    "life", "like", "location", "long", "looking", "maintain", "make", "making",
    "manage", "managing", "member", "minimum", "mission", "modern", "multiple",
    "must", "national", "need", "needs", "new", "nice", "non", "number", "offer",
    "office", "one", "open", "opportunity", "opportunities", "organization", "origin",
    "paced", "part", "passion", "passionate", "people", "per", "perform", "person",
    "play", "please", "plus", "position", "preferred", "prior", "problem", "process",
    "product", "products", "professional", "proficiency", "proficient", "proven",
    "provide", "providing", "qualification", "qualifications", "quality", "race",
    "range", "related", "religion", "remote", "require", "required", "requirement",
    "requirements", "responsibility", "responsibilities", "results", "right", "role",
    "salary", "scale", "seeking", "senior", "sets", "sexual", "share", "skill",
    "skills", "solid", "solution", "solutions", "someone", "status", "strong",
    "success", "successful", "support", "system", "systems", "take", "task", "tasks",
    "team", "teams", "tech", "technical", "technology", "technologies", "term",
    "things", "time", "tools", "track", "type", "understanding", "use", "used",
    "using", "value", "values", "various", "veteran", "well", "within", "work",
    "working", "world", "write", "writing", "written", "year", "years", "hybrid",
    "bachelor", "master", "degree", "equivalent", "computer", "science", "field",
}

COMBINED_STOP_WORDS = list(ENGLISH_STOP_WORDS.union(BOILERPLATE_WORDS))

SECTION_PATTERNS: dict[str, str] = {
    "Summary": r"\b(summary|objective|profile|about me|professional summary)\b",
    "Experience": r"\b(experience|employment|work history|career history|professional experience)\b",
    "Skills": r"\b(skills|technical skills|core competencies|technologies|proficiencies)\b",
    "Education": r"\b(education|academic background|qualifications|university|bachelor|master)\b",
    "Projects": r"\b(projects|selected projects|personal projects|portfolio)\b",
    "Certifications": r"\b(certifications|certificates|licenses|credentials)\b",
}


class ResumeExtractionError(ValueError):
    """Raised when a PDF cannot be validated or extracted cleanly."""


def _compile_pattern(alias: str) -> re.Pattern[str]:
    """Compile a boundary-aware regex pattern that safely handles symbols like +, #, ."""
    escaped = re.escape(alias)
    prefix = r"(?<![a-zA-Z0-9])"
    suffix = r"(?![a-zA-Z0-9])"
    return re.compile(f"{prefix}{escaped}{suffix}", re.IGNORECASE)


COMPILED_SKILLS: list[tuple[str, str, list[re.Pattern[str]]]] = [
    (name, category, [_compile_pattern(alias) for alias in aliases])
    for name, (category, aliases) in SKILL_CATALOG.items()
]


def _normalize_whitespace(text: str) -> str:
    text = text.replace("\x00", " ").replace("\u00a0", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def extract_text_from_pdf(pdf_bytes: bytes) -> dict[str, Any]:
    """Extract plain text and basic metadata from PDF bytes using PyMuPDF."""
    if not pdf_bytes:
        raise ResumeExtractionError("Uploaded PDF file is empty.")

    if not pdf_bytes.lstrip()[:5].startswith(b"%PDF-"):
        raise ResumeExtractionError(
            "Invalid file format. Please upload a valid PDF document."
        )

    try:
        doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    except Exception as exc:
        raise ResumeExtractionError(
            "Unable to open this PDF file. It may be corrupted or malformed."
        ) from exc

    try:
        if doc.needs_pass:
            raise ResumeExtractionError(
                "This PDF is password-protected. Please upload an unlocked PDF."
            )

        page_count = doc.page_count
        if page_count == 0:
            raise ResumeExtractionError("This PDF contains no pages.")

        pages_text: list[str] = []
        for page in doc:
            pages_text.append(page.get_text("text"))

        raw_text = "\n\n".join(pages_text)
        clean_text = _normalize_whitespace(raw_text)
    finally:
        doc.close()

    if len(clean_text) < 30:
        raise ResumeExtractionError(
            "Could not extract readable text from this PDF. "
            "It appears to be scanned/image-only or nearly empty. "
            "Please upload a text-based PDF resume."
        )

    words = re.findall(r"[a-zA-Z0-9+#.-]+", clean_text)
    return {
        "text": clean_text,
        "page_count": page_count,
        "word_count": len(words),
        "char_count": len(clean_text),
    }


def extract_skills(text: str) -> dict[str, str]:
    """Return a dict mapping canonical skill name -> category found in text."""
    # Avoid matching single-letter C/R/Go ambiguously; patterns already restrict them
    # Guard "py" standalone unless clearly paired or python; remove overly noisy short hit
    found: dict[str, str] = {}
    for skill_name, category, patterns in COMPILED_SKILLS:
        for pattern in patterns:
            # Skip bare "py" alias matching file extensions like .py in random text?
            # Actually only match if pattern matches cleanly.
            if skill_name == "Python" and pattern.pattern.endswith(r"py(?![a-zA-Z0-9])"):
                continue
            if skill_name == "REST APIs" and pattern.pattern == r"(?<![a-zA-Z0-9])rest(?![a-zA-Z0-9])":
                # Avoid matching English word "rest" (e.g., "rest of the team")
                if not re.search(r"\bREST\b", text):
                    continue
            if pattern.search(text):
                found[skill_name] = category
                break
    return found


def compute_tfidf_similarity(resume_text: str, job_description: str) -> float:
    """Compute exact TF-IDF cosine similarity (0.0 to 100.0) between resume and JD."""
    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        sublinear_tf=True,
        token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z0-9+#./-]*\b",
        min_df=1,
    )
    matrix = vectorizer.fit_transform([resume_text, job_description])
    score = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0])
    return round(max(0.0, min(1.0, score)) * 100.0, 1)


def _count_phrase(text_lower: str, phrase: str) -> int:
    pattern = _compile_pattern(phrase)
    return len(pattern.findall(text_lower))


def extract_jd_keywords(
    resume_text: str, job_description: str, max_keywords: int = 20
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Identify the most important JD keywords via TF-IDF weights and check resume presence."""
    vectorizer = TfidfVectorizer(
        stop_words=COMBINED_STOP_WORDS,
        ngram_range=(1, 2),
        sublinear_tf=True,
        token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z0-9+#./-]{1,}\b",
        max_features=250,
    )

    try:
        tfidf_jd = vectorizer.fit_transform([job_description])
    except ValueError:
        return [], []

    feature_names = vectorizer.get_feature_names_out()
    weights = tfidf_jd.toarray()[0]
    jd_lower = job_description.lower()
    resume_lower = resume_text.lower()

    # Build candidates sorted by importance (TF-IDF weight * small boost for meaningful bigrams & repeats)
    candidates: list[tuple[str, float, int]] = []
    for term, weight in zip(feature_names, weights):
        if weight <= 0:
            continue
        if len(term) < 2 or term.isdigit():
            continue
        parts = term.split()
        # Filter noisy single-char parts or boilerplate bigrams
        if any(len(p) < 2 for p in parts):
            continue
        if all(p in BOILERPLATE_WORDS for p in parts):
            continue
        jd_count = _count_phrase(jd_lower, term)
        if jd_count == 0:
            continue
        # Slight boost for terms appearing multiple times in the JD
        adjusted = float(weight) * (1.0 + 0.08 * min(jd_count - 1, 5))
        candidates.append((term, adjusted, jd_count))

    candidates.sort(key=lambda item: item[1], reverse=True)

    # Collect all bigram token coverage first so unigrams fully covered by a selected bigram are skipped
    top_bigrams: dict[str, int] = {}
    for term, _, jd_count in candidates[: max_keywords * 3]:
        parts = term.split()
        if len(parts) == 2:
            for p in parts:
                top_bigrams[p] = max(top_bigrams.get(p, 0), jd_count)

    # Deduplicate unigrams subsumed by higher-ranked bigrams when redundant
    selected: list[tuple[str, float, int]] = []
    for term, score, jd_count in candidates:
        if len(selected) >= max_keywords:
            break
        parts = term.split()
        if len(parts) == 1 and top_bigrams.get(term, 0) >= jd_count:
            continue
        if len(parts) == 2:
            # Skip redundant reversed/overlapping bigrams with same tokens
            if any(set(parts) == set(prev.split()) for prev, _, _ in selected):
                continue
        selected.append((term, score, jd_count))

    if not selected:
        return [], []

    max_score = max(item[1] for item in selected) or 1.0
    present: list[dict[str, Any]] = []
    missing: list[dict[str, Any]] = []

    for term, score, jd_count in selected:
        resume_count = _count_phrase(resume_lower, term)
        entry = {
            "keyword": term,
            "importance": round((score / max_score) * 100.0, 1),
            "jd_count": jd_count,
            "resume_count": resume_count,
        }
        if resume_count > 0:
            present.append(entry)
        else:
            missing.append(entry)

    return present, missing


def detect_sections(resume_text: str) -> list[dict[str, Any]]:
    """Detect presence of standard resume sections."""
    results: list[dict[str, Any]] = []
    for section, pattern in SECTION_PATTERNS.items():
        found = bool(re.search(pattern, resume_text, re.IGNORECASE))
        results.append({"section": section, "present": found})
    return results


def detect_contact_and_metrics(resume_text: str) -> dict[str, Any]:
    """Check contact details and quantified impact indicators in resume text."""
    has_email = bool(re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", resume_text))
    has_phone = bool(re.search(r"(?:\+?\d[\d\s\-().]{7,}\d)", resume_text))
    has_links = bool(
        re.search(r"(linkedin\.com|github\.com|gitlab\.com|portfolio|https?://)", resume_text, re.IGNORECASE)
    )
    quantified_matches = re.findall(
        r"\b\d+(?:\.\d+)?%|\$\s?\d[\d,.]*[kKmMbB]?|\b\d{2,}\+?\s*(?:users|customers|clients|requests|ms|seconds|hours|days|projects|engineers|teams|percent)\b",
        resume_text,
        re.IGNORECASE,
    )
    return {
        "has_email": has_email,
        "has_phone": has_phone,
        "has_links": has_links,
        "quantified_metrics_count": len(quantified_matches),
    }


def build_suggestions(
    overall_score: float,
    missing_skills: list[dict[str, str]],
    missing_keywords: list[dict[str, Any]],
    sections: list[dict[str, Any]],
    signals: dict[str, Any],
    word_count: int,
    page_count: int,
) -> list[dict[str, str]]:
    """Generate honest, actionable recommendations strictly from observed gaps."""
    suggestions: list[dict[str, str]] = []

    if missing_skills:
        by_cat: dict[str, list[str]] = {}
        for item in missing_skills:
            by_cat.setdefault(item["category"], []).append(item["skill"])

        top_skills = [item["skill"] for item in missing_skills[:6]]
        skill_list_str = ", ".join(top_skills)
        suggestions.append(
            {
                "priority": "high",
                "category": "Skills Gap",
                "title": "Review missing job-description skills",
                "description": (
                    f"The job description references {len(missing_skills)} skill(s) not detected in your resume, "
                    f"including {skill_list_str}. If you genuinely have hands-on experience with any of these, "
                    "add them to your Skills section and show where you used them. Do not list skills you do not have."
                ),
            }
        )

        # Surface the largest missing category if there are multiple skills in it
        top_cat, cat_skills = max(by_cat.items(), key=lambda kv: len(kv[1]))
        if len(cat_skills) >= 2:
            suggestions.append(
                {
                    "priority": "medium",
                    "category": top_cat,
                    "title": f"Address gaps in {top_cat}",
                    "description": (
                        f"Multiple {top_cat} terms from the posting are absent ({', '.join(cat_skills[:5])}). "
                        "Consider checking whether equivalent tools or coursework you already completed match these requirements."
                    ),
                }
            )

    if missing_keywords:
        top_kw = [k["keyword"] for k in missing_keywords[:6]]
        suggestions.append(
            {
                "priority": "high" if len(missing_keywords) >= 5 else "medium",
                "category": "ATS Keywords",
                "title": "Align wording with key posting terminology",
                "description": (
                    f"Important terms from the job description did not appear in your resume: {', '.join(top_kw)}. "
                    "Where accurate to your real background, mirror the posting's exact terminology in your experience bullets or summary."
                ),
            }
        )

    if signals["quantified_metrics_count"] < 2:
        suggestions.append(
            {
                "priority": "medium",
                "category": "Impact",
                "title": "Quantify real outcomes where possible",
                "description": (
                    f"Only {signals['quantified_metrics_count']} measurable metric(s) (percentages, dollar values, or scale figures) "
                    "were detected. Strengthening existing bullets with real, verifiable numbers (e.g., latency reduced, users served, time saved) makes impact clearer."
                ),
            }
        )

    missing_sections = [s["section"] for s in sections if not s["present"] and s["section"] != "Certifications"]
    if missing_sections:
        suggestions.append(
            {
                "priority": "medium",
                "category": "Structure",
                "title": "Ensure standard ATS-friendly section headers",
                "description": (
                    f"We did not detect clear section headers for: {', '.join(missing_sections)}. "
                    "Using standard headings helps recruiters and applicant tracking systems parse your resume accurately."
                ),
            }
        )

    if not signals["has_email"] or not signals["has_links"]:
        missing_contact = []
        if not signals["has_email"]:
            missing_contact.append("email address")
        if not signals["has_phone"]:
            missing_contact.append("phone number")
        if not signals["has_links"]:
            missing_contact.append("LinkedIn/GitHub/portfolio link")
        if missing_contact:
            suggestions.append(
                {
                    "priority": "low",
                    "category": "Contact Info",
                    "title": "Verify contact details are readable text",
                    "description": (
                        f"Could not detect: {', '.join(missing_contact)}. "
                        "Make sure these are included as selectable text (not icons or images) in your PDF header."
                    ),
                }
            )

    if word_count < 180:
        suggestions.append(
            {
                "priority": "medium",
                "category": "Content Depth",
                "title": "Consider adding more relevant project or role detail",
                "description": (
                    f"Your resume contains {word_count} extracted words, which is fairly brief. "
                    "Adding concise context about responsibilities, technologies actually used, and outcomes can improve relevance matching."
                ),
            }
        )
    elif word_count > 1200 or page_count > 2:
        suggestions.append(
            {
                "priority": "low",
                "category": "Readability",
                "title": "Tighten length for faster scanning",
                "description": (
                    f"Your resume spans {page_count} page(s) and {word_count} words. "
                    "Trimming older or less relevant bullets helps hiring managers focus on your strongest fit for this role."
                ),
            }
        )

    if overall_score >= 75 and not suggestions:
        suggestions.append(
            {
                "priority": "low",
                "category": "Polish",
                "title": "Strong alignment detected — review final polish",
                "description": (
                    "Your resume covers most skills and keywords detected in this posting. "
                    "Double-check dates, formatting, and tailor your top summary lines to mirror the role's primary focus."
                ),
            }
        )
    elif not suggestions:
        suggestions.append(
            {
                "priority": "low",
                "category": "Tailoring",
                "title": "Tailor summary and top bullets to the role",
                "description": (
                    "Prioritize your most relevant real projects and experience near the top of the page so reviewers immediately see your fit."
                ),
            }
        )

    priority_order = {"high": 0, "medium": 1, "low": 2}
    suggestions.sort(key=lambda s: priority_order.get(s["priority"], 3))
    return suggestions


def analyze_resume(pdf_bytes: bytes, job_description: str, filename: str = "resume.pdf") -> dict[str, Any]:
    """Run the complete end-to-end resume vs. job description analysis pipeline."""
    jd_clean = _normalize_whitespace(job_description)
    if len(jd_clean) < 30:
        raise ResumeExtractionError(
            "Please paste a meaningful job description (at least 30 characters)."
        )

    extraction = extract_text_from_pdf(pdf_bytes)
    resume_text = extraction["text"]

    # 1. Exact TF-IDF cosine similarity
    tfidf_similarity = compute_tfidf_similarity(resume_text, jd_clean)

    # 2. Skill extraction and categorization
    resume_skills_map = extract_skills(resume_text)
    jd_skills_map = extract_skills(jd_clean)

    matched_skills = sorted(
        [
            {"skill": skill, "category": cat}
            for skill, cat in jd_skills_map.items()
            if skill in resume_skills_map
        ],
        key=lambda x: (x["category"], x["skill"]),
    )
    missing_skills = sorted(
        [
            {"skill": skill, "category": cat}
            for skill, cat in jd_skills_map.items()
            if skill not in resume_skills_map
        ],
        key=lambda x: (x["category"], x["skill"]),
    )
    additional_skills = sorted(
        [
            {"skill": skill, "category": cat}
            for skill, cat in resume_skills_map.items()
            if skill not in jd_skills_map
        ],
        key=lambda x: (x["category"], x["skill"]),
    )

    # Category match breakdown (based strictly on JD skills)
    cat_totals: dict[str, dict[str, int]] = {}
    for skill, cat in jd_skills_map.items():
        bucket = cat_totals.setdefault(cat, {"matched": 0, "total": 0})
        bucket["total"] += 1
        if skill in resume_skills_map:
            bucket["matched"] += 1

    category_breakdown = sorted(
        [
            {
                "category": cat,
                "matched": vals["matched"],
                "total": vals["total"],
                "percentage": round((vals["matched"] / vals["total"]) * 100.0, 1)
                if vals["total"] > 0
                else 0.0,
            }
            for cat, vals in cat_totals.items()
        ],
        key=lambda x: (-x["total"], -x["percentage"]),
    )

    # 3. Important job-description keywords
    present_keywords, missing_keywords = extract_jd_keywords(resume_text, jd_clean, max_keywords=20)
    total_keywords = len(present_keywords) + len(missing_keywords)
    keyword_match_score = (
        round((len(present_keywords) / total_keywords) * 100.0, 1)
        if total_keywords > 0
        else tfidf_similarity
    )

    # 4. Transparent overall match score
    if jd_skills_map:
        skill_match_score = round((len(matched_skills) / len(jd_skills_map)) * 100.0, 1)
        # Weighted combination: 55% skill match, 25% TF-IDF similarity, 20% keyword coverage
        overall_score = round(
            0.55 * skill_match_score + 0.25 * tfidf_similarity + 0.20 * keyword_match_score,
            1,
        )
        scoring_note = (
            "Weighted blend: 55% Skill Match + 25% TF-IDF Cosine Similarity + 20% Keyword Coverage."
        )
    else:
        skill_match_score = 0.0
        overall_score = round(0.55 * tfidf_similarity + 0.45 * keyword_match_score, 1)
        scoring_note = (
            "No standardized skills from our catalog were detected in the job description; "
            "score uses 55% TF-IDF Cosine Similarity + 45% Keyword Coverage."
        )

    overall_score = max(0.0, min(100.0, overall_score))

    if overall_score >= 75:
        fit_label = "Strong Match"
    elif overall_score >= 55:
        fit_label = "Good Match"
    elif overall_score >= 35:
        fit_label = "Partial Match"
    else:
        fit_label = "Low Match"

    # 5. Structural & contact signals + honest suggestions
    sections = detect_sections(resume_text)
    signals = detect_contact_and_metrics(resume_text)
    suggestions = build_suggestions(
        overall_score=overall_score,
        missing_skills=missing_skills,
        missing_keywords=missing_keywords,
        sections=sections,
        signals=signals,
        word_count=extraction["word_count"],
        page_count=extraction["page_count"],
    )

    preview = resume_text[:600] + ("..." if len(resume_text) > 600 else "")

    return {
        "filename": filename,
        "overall_score": overall_score,
        "fit_label": fit_label,
        "scoring_note": scoring_note,
        "scores": {
            "tfidf_similarity": tfidf_similarity,
            "skill_match_score": skill_match_score,
            "keyword_match_score": keyword_match_score,
        },
        "summary": {
            "resume_word_count": extraction["word_count"],
            "resume_page_count": extraction["page_count"],
            "jd_word_count": len(re.findall(r"[a-zA-Z0-9+#.-]+", jd_clean)),
            "jd_skills_count": len(jd_skills_map),
            "matched_skills_count": len(matched_skills),
            "missing_skills_count": len(missing_skills),
            "present_keywords_count": len(present_keywords),
            "missing_keywords_count": len(missing_keywords),
            "quantified_metrics_count": signals["quantified_metrics_count"],
        },
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "additional_skills": additional_skills,
        "category_breakdown": category_breakdown,
        "present_keywords": present_keywords,
        "missing_keywords": missing_keywords,
        "sections": sections,
        "suggestions": suggestions,
        "resume_preview": preview,
    }
