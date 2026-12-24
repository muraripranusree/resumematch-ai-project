"""Generate a realistic sample resume PDF and test the /analyze API thoroughly."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pymupdf
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from main import app  # noqa: E402

SAMPLE_RESUME_TEXT = """ALEX MORGAN
alex.morgan@example.com | +1 (555) 234-5678 | github.com/alexmorgan | linkedin.com/in/alexmorgan
Austin, TX

PROFESSIONAL SUMMARY
Full-Stack Software Engineer with 4+ years of experience building scalable web applications using Python, TypeScript, React, and FastAPI. Focused on clean API design, automated testing, and measurable product performance.

TECHNICAL SKILLS
Languages: Python, TypeScript, JavaScript, SQL, HTML, CSS
Frontend: React, Tailwind CSS, Vite, Responsive Design
Backend: FastAPI, Node.js, REST APIs, PostgreSQL, Redis
Cloud & DevOps: Docker, Git, GitHub Actions, Linux, CI/CD
Testing & Practices: Pytest, Jest, Unit Testing, Agile / Scrum, Code Review

EXPERIENCE
Software Engineer | Northstar Analytics (2022 - Present)
- Built REST APIs with FastAPI and PostgreSQL serving 120,000+ monthly active users with 99.9% uptime.
- Developed responsive analytics dashboards in React, TypeScript, and Tailwind CSS, reducing page load time by 38%.
- Containerized backend services with Docker and automated CI/CD checks using GitHub Actions and Pytest.
- Collaborated closely with product and design teams in Agile sprints and led weekly code reviews.

Junior Software Developer | Brightline Systems (2020 - 2022)
- Implemented customer reporting features in Python, SQL, and React, cutting manual report prep by 12 hours per week.
- Added Redis caching for high-traffic endpoints, lowering average API latency by 45%.
- Wrote automated unit tests with Jest and Pytest to raise test coverage from 52% to 84%.

PROJECTS
Resume Insight CLI (Python, scikit-learn, PyMuPDF)
- Created an open-source script that extracts PDF text and calculates TF-IDF similarity against job descriptions.

EDUCATION
B.S. in Computer Science | University of Texas at Austin (2016 - 2020)
"""

SAMPLE_JD = """Senior Full-Stack Engineer - Cloud & AI Platform

We are looking for a Senior Full-Stack Engineer to build and scale customer-facing analytics tools and AI-assisted workflows.

Responsibilities:
- Design and maintain high-reliability backend services using Python, FastAPI, and PostgreSQL.
- Build intuitive, responsive frontends in React, TypeScript, and Tailwind CSS.
- Deploy and monitor containerized workloads on AWS using Docker, Kubernetes, and Terraform.
- Implement asynchronous processing pipelines with Redis and Apache Kafka.
- Integrate machine learning workflows using scikit-learn, LLMs, and RAG pipelines.
- Write clean, well-tested code using Pytest, Jest, Playwright, and CI/CD pipelines.
- Lead system design discussions, mentor junior engineers, and perform code reviews in an Agile environment.

Requirements:
- Strong proficiency in Python, TypeScript, React, SQL, and REST APIs.
- Experience with PostgreSQL, Redis, Docker, and GitHub Actions.
- Experience with AWS, Kubernetes, Terraform, and observability tools such as Datadog or Grafana.
- Familiarity with GraphQL, Elasticsearch, or Apache Kafka is a strong plus.
- Strong communication skills and a track record of shipping measurable impact.
"""

UNRELATED_JD = """Registered Pediatric Nurse - Hospital Care

Responsibilities:
- Provide compassionate bedside clinical care to pediatric patients and families.
- Administer prescribed medications, monitor vital signs, and update electronic health records.
- Coordinate discharge planning with physicians, respiratory therapists, and social workers.
- Educate parents on post-hospital recovery, nutrition, and symptom tracking.

Requirements:
- Active Registered Nurse license and Basic Life Support certification.
- Experience in inpatient pediatrics, triage assessment, and IV therapy.
"""


def build_pdf_bytes(text: str) -> bytes:
    doc = pymupdf.open()
    page = doc.new_page()
    rect = pymupdf.Rect(48, 48, 564, 744)
    page.insert_textbox(rect, text, fontsize=10, fontname="helv")
    data = doc.tobytes()
    doc.close()
    return data


def main() -> None:
    pdf_bytes = build_pdf_bytes(SAMPLE_RESUME_TEXT)

    # Save sample_resume.pdf at repo root for easy manual testing
    sample_pdf_path = Path(__file__).resolve().parent.parent.parent / "sample_resume.pdf"
    sample_pdf_path.write_bytes(pdf_bytes)
    print(f"Saved sample PDF to {sample_pdf_path} ({len(pdf_bytes)} bytes)")

    client = TestClient(app)

    # 1. Health check
    r = client.get("/health")
    assert r.status_code == 200, r.text
    print("[PASS] GET /health ->", r.json())

    # 2. Matching JD analysis
    r_match = client.post(
        "/analyze",
        files={"resume": ("alex_morgan_resume.pdf", pdf_bytes, "application/pdf")},
        data={"job_description": SAMPLE_JD},
    )
    assert r_match.status_code == 200, r_match.text
    data_match = r_match.json()
    print(
        f"[PASS] Matching JD score={data_match['overall_score']}% "
        f"(label={data_match['fit_label']}, "
        f"tfidf={data_match['scores']['tfidf_similarity']}%, "
        f"skills={data_match['scores']['skill_match_score']}%, "
        f"keywords={data_match['scores']['keyword_match_score']}%)"
    )
    print("  Matched skills:", len(data_match["matched_skills"]), [s["skill"] for s in data_match["matched_skills"][:6]])
    print("  Missing skills:", len(data_match["missing_skills"]), [s["skill"] for s in data_match["missing_skills"][:6]])
    print("  Missing keywords:", [k["keyword"] for k in data_match["missing_keywords"][:6]])
    print("  Suggestions:", len(data_match["suggestions"]))

    # 3. Unrelated JD should score dramatically lower (proves no hardcoded scores!)
    r_low = client.post(
        "/analyze",
        files={"resume": ("alex_morgan_resume.pdf", pdf_bytes, "application/pdf")},
        data={"job_description": UNRELATED_JD},
    )
    assert r_low.status_code == 200, r_low.text
    data_low = r_low.json()
    print(
        f"[PASS] Unrelated JD score={data_low['overall_score']}% "
        f"(tfidf={data_low['scores']['tfidf_similarity']}%)"
    )
    assert data_match["overall_score"] > data_low["overall_score"] + 20, (
        "Expected matching JD to score significantly higher than unrelated JD!"
    )

    # 4. Invalid file type
    r_bad_type = client.post(
        "/analyze",
        files={"resume": ("notes.txt", b"hello world", "text/plain")},
        data={"job_description": SAMPLE_JD},
    )
    assert r_bad_type.status_code == 400, r_bad_type.text
    print("[PASS] Invalid file type rejected:", r_bad_type.json()["detail"])

    # 5. Fake PDF bytes with .pdf extension
    r_fake_pdf = client.post(
        "/analyze",
        files={"resume": ("fake.pdf", b"not actually a pdf", "application/pdf")},
        data={"job_description": SAMPLE_JD},
    )
    assert r_fake_pdf.status_code == 400, r_fake_pdf.text
    print("[PASS] Corrupted/fake PDF rejected:", r_fake_pdf.json()["detail"])

    # 6. Empty job description
    r_empty_jd = client.post(
        "/analyze",
        files={"resume": ("alex_morgan_resume.pdf", pdf_bytes, "application/pdf")},
        data={"job_description": "   "},
    )
    assert r_empty_jd.status_code == 400, r_empty_jd.text
    print("[PASS] Empty job description rejected:", r_empty_jd.json()["detail"])

    # 7. Blank PDF page (no readable text)
    blank_doc = pymupdf.open()
    blank_doc.new_page()
    blank_bytes = blank_doc.tobytes()
    blank_doc.close()
    r_blank = client.post(
        "/analyze",
        files={"resume": ("blank.pdf", blank_bytes, "application/pdf")},
        data={"job_description": SAMPLE_JD},
    )
    assert r_blank.status_code == 400, r_blank.text
    print("[PASS] Blank/image-only PDF rejected:", r_blank.json()["detail"])

    print("\nALL BACKEND TESTS PASSED!")


if __name__ == "__main__":
    main()
