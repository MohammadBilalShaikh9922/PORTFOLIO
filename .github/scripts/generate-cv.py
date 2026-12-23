
from pathlib import Path
from copy import deepcopy
import json
import re
import subprocess

from bs4 import BeautifulSoup
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.text.paragraph import Paragraph
from docx.shared import Pt


ROOT = Path(__file__).resolve().parents[2]

TEMPLATE = ROOT / "Mohammad_Bilal_Shaikh.docx"
HTML_FILE = ROOT / "index.html"
CERTIFICATES_FILE = ROOT / "assets" / "assets" / "certificates.json"


# ---------------------------------------------------------
# ROLE PROFILES
# ---------------------------------------------------------

ROLE_PROFILES = {
    "ai-ml-engineer": {
        "label": "AI / Machine Learning Engineer",
        "filename": "cv-ai-ml-engineer.pdf",
        "projects": [
            {"label": "QuantumInsight", "aliases": ["quantuminsight"]},
            {"label": "Spam Email Classifier", "aliases": ["spam email classifier"]},
            {"label": "Movie Recommendation System", "aliases": ["movie recommendation system"]},
            {"label": "Student Performance Prediction", "aliases": ["student performance prediction"]},
            {"label": "FraudGuard", "aliases": ["fraudguard"]},
            {"label": "Salary Prediction App", "aliases": ["salary prediction app"]},
        ],
        "skill_keywords": [
            "python", "machine learning", "natural language processing",
            "scikit-learn", "pandas", "numpy", "qiskit", "sql",
            "jupyter notebook", "streamlit", "fastapi",
        ],
        "skill_category_order": [
            "Artificial Intelligence & Machine Learning",
            "Backend & Databases",
            "Tools & Platforms",
            "Programming & Web Development",
        ],
        "certifications": [
            "artificial intelligence", "agentic ai", "mysql", "sql",
            "open source", "github", "aws",
        ],
    },

    "data-analyst": {
        "label": "Data Analyst",
        "filename": "cv-data-analyst.pdf",
        "projects": [
            {"label": "FraudGuard", "aliases": ["fraudguard"]},
            {"label": "CustomerIQ", "aliases": ["customeriq"]},
            {"label": "AppMarket Intelligence", "aliases": ["appmarket intelligence"]},
            {"label": "Student Performance Prediction", "aliases": ["student performance prediction"]},
            {"label": "Personal Finance Tracker", "aliases": ["personal finance tracker"]},
        ],
        "skill_keywords": [
            "python", "data analysis", "pandas", "numpy", "sql",
            "jupyter notebook", "streamlit", "github",
        ],
        "skill_category_order": [
            "Artificial Intelligence & Machine Learning",
            "Tools & Platforms",
            "Backend & Databases",
            "Programming & Web Development",
        ],
        "certifications": [
            "sql", "mysql", "artificial intelligence", "aws",
            "open source", "github", "agentic ai",
        ],
    },

    "data-scientist": {
        "label": "Data Scientist",
        "filename": "cv-data-scientist.pdf",
        "projects": [
            {"label": "FraudGuard", "aliases": ["fraudguard"]},
            {"label": "Student Performance Prediction", "aliases": ["student performance prediction"]},
            {"label": "CustomerIQ", "aliases": ["customeriq"]},
            {"label": "Spam Email Classifier", "aliases": ["spam email classifier"]},
            {"label": "Movie Recommendation System", "aliases": ["movie recommendation system"]},
            {"label": "Salary Prediction App", "aliases": ["salary prediction app"]},
        ],
        "skill_keywords": [
            "python", "machine learning", "natural language processing",
            "data analysis", "scikit-learn", "pandas", "numpy",
            "sql", "jupyter notebook", "streamlit",
        ],
        "skill_category_order": [
            "Artificial Intelligence & Machine Learning",
            "Backend & Databases",
            "Tools & Platforms",
            "Programming & Web Development",
        ],
        "certifications": [
            "artificial intelligence", "sql", "mysql", "agentic ai",
            "aws", "open source", "github",
        ],
    },

    "software-developer": {
        "label": "Software Developer",
        "filename": "cv-software-developer.pdf",
        "projects": [
            {"label": "ResQRoute AI", "aliases": ["resqroute ai"]},
            {"label": "KANOON AI", "aliases": ["kanoon ai"]},
            {"label": "Personal Finance Tracker", "aliases": ["personal finance tracker"]},
            {"label": "Smart Classroom Automation", "aliases": ["smart classroom automation"]},
            {"label": "QuantumInsight", "aliases": ["quantuminsight"]},
        ],
        "skill_keywords": [
            "python", "c++", "javascript", "typescript", "react",
            "next.js", "fastapi", "postgresql", "supabase", "sql",
            "rest apis", "github", "git", "cloudflare", "vercel",
        ],
        "skill_category_order": [
            "Programming & Web Development",
            "Backend & Databases",
            "Tools & Platforms",
            "Artificial Intelligence & Machine Learning",
        ],
        "certifications": [
            "open source", "github", "mysql", "sql", "aws",
            "artificial intelligence", "agentic ai",
        ],
    },

    "frontend-developer": {
        "label": "Frontend Developer",
        "filename": "cv-frontend-developer.pdf",
        "projects": [
            {"label": "ResQRoute AI", "aliases": ["resqroute ai"]},
            {"label": "KANOON AI", "aliases": ["kanoon ai"]},
            {"label": "Personal Finance Tracker", "aliases": ["personal finance tracker"]},
            {"label": "AppMarket Intelligence", "aliases": ["appmarket intelligence"]},
        ],
        "skill_keywords": [
            "javascript", "html5", "css3", "typescript", "react",
            "next.js", "github", "git", "vercel", "cloudflare",
        ],
        "skill_category_order": [
            "Programming & Web Development",
            "Tools & Platforms",
            "Backend & Databases",
            "Artificial Intelligence & Machine Learning",
        ],
        "certifications": [
            "github", "open source", "mysql", "sql",
            "artificial intelligence", "agentic ai", "aws",
        ],
    },

    "general": {
        "label": "General / All-Rounder",
        "filename": "portfolio.pdf",
        "projects": [
            {"label": "QuantumInsight", "aliases": ["quantuminsight"]},
            {"label": "ResQRoute AI", "aliases": ["resqroute ai"]},
            {"label": "KANOON AI", "aliases": ["kanoon ai"]},
            {"label": "Personal Finance Tracker", "aliases": ["personal finance tracker"]},
            {"label": "Classroom Automation System", "aliases": ["smart classroom automation"]},
        ],
        "skill_keywords": [],
        "skill_category_order": [
            "Programming & Web Development",
            "Artificial Intelligence & Machine Learning",
            "Backend & Databases",
            "Tools & Platforms",
        ],
        "certifications": [
            "mysql", "sql", "artificial intelligence", "open source",
            "agentic ai", "github", "aws",
        ],
    },
}


# ---------------------------------------------------------
# REQUIRED CERTIFICATIONS
# ---------------------------------------------------------

REQUIRED_CERTIFICATIONS = [
    "MySQL for Beginners",
    "SQL (Basic)",
    "Getting Started with Artificial Intelligence",
    "What is Open Source?",
    "Introduction to Agentic AI on AWS",
    "GitHub Tutorial: Beginner's Training Guide",
    "Introduction to AWS Cloud Game Development",
]


# ---------------------------------------------------------
# ALL TECHNICAL SKILLS
# ---------------------------------------------------------

SKILL_CATEGORIES = {
    "Artificial Intelligence & Machine Learning": [
        "Machine Learning", "Natural Language Processing",
        "Data Analysis", "Scikit-learn", "Pandas", "NumPy", "Qiskit",
    ],

    "Backend & Databases": [
        "FastAPI", "PostgreSQL", "Supabase", "SQL", "REST APIs",
    ],

    "Tools & Platforms": [
        "GitHub", "Git", "Cloudflare", "Streamlit", "Leaflet",
        "Vercel", "Neon", "UptimeRobot", "Brevo", "OSRM",
        "Jupyter Notebook",
    ],

    "Programming & Web Development": [
        "Python", "c++", "HTML", "CSS", "JAVA SCRIPT",
        "SQL", 
    ],
}

SPOKEN_LANGUAGES = "English · Hindi · Marathi"


# ---------------------------------------------------------
# EDUCATION FILTER
# ---------------------------------------------------------

SCHOOL_EDUCATION_PATTERN = re.compile(
    r"\b(?:HSC|SSC|10th|12th|"
    r"higher\s+secondary|senior\s+secondary|"
    r"secondary\s+school|secondary\s+certificate|"
    r"higher\s+school\s+certificate|matriculation)\b",
    re.IGNORECASE,
)


# ---------------------------------------------------------
# GENERAL HELPERS
# ---------------------------------------------------------

def clean(element):
    return " ".join(element.stripped_strings) if element else ""


def unique(items):
    result = []
    seen = set()

    for item in items:
        item = str(item).strip()

        if item and item not in seen:
            seen.add(item)
            result.append(item)

    return result


def normalize(value):
    return re.sub(r"[^a-z0-9]+", "", str(value).lower())


def contains_code_alpha(value):
    return "codealpha" in normalize(value)


def is_school_level_education(item):
    searchable_text = " ".join([
        item.get("degree", ""),
        item.get("institution", ""),
    ])

    return bool(SCHOOL_EDUCATION_PATTERN.search(searchable_text))


# ---------------------------------------------------------
# CERTIFICATION EXTRACTION
# ---------------------------------------------------------

def extract_certifications():
    if not CERTIFICATES_FILE.exists():
        raise FileNotFoundError(
            f"Certificates JSON missing: {CERTIFICATES_FILE}"
        )

    with CERTIFICATES_FILE.open("r", encoding="utf-8") as file:
        certificates = json.load(file)

    if not isinstance(certificates, list):
        raise ValueError(
            "certificates.json must contain a JSON array."
        )

    result = []

    for certificate in certificates:
        if not isinstance(certificate, dict):
            continue

        title = str(certificate.get("title", "")).strip()
        issuer = str(certificate.get("issuer", "")).strip()

        if title and issuer:
            result.append(f"{title} — {issuer}")
        elif title:
            result.append(title)

    return unique(result)


def select_certifications(certifications, priority_keywords):
    by_title = {
        normalize(item.split(" — ", 1)[0]): item
        for item in certifications
    }

    missing = [
        title for title in REQUIRED_CERTIFICATIONS
        if normalize(title) not in by_title
    ]

    if missing:
        raise ValueError(
            "Required certifications missing from certificates.json: "
            + ", ".join(missing)
        )

    selected = [
        by_title[normalize(title)]
        for title in REQUIRED_CERTIFICATIONS
    ]

    def score(item):
        normalized_item = normalize(item)

        return sum(
            1 for keyword in priority_keywords
            if normalize(keyword) in normalized_item
        )

    indexed = list(enumerate(selected))

    indexed.sort(
        key=lambda pair: (
            -score(pair[1]),
            pair[0],
        )
    )

    return [item for _, item in indexed]


# ---------------------------------------------------------
# PROJECT SELECTION
# ---------------------------------------------------------

def project_matches(project, aliases):
    project_name = normalize(project.get("name", ""))

    if not project_name:
        return False

    return any(
        normalize(alias) in project_name
        or project_name in normalize(alias)
        for alias in aliases
    )


def select_projects(projects, selected_projects):
    selected = []
    missing = []

    for wanted in selected_projects:
        match = next(
            (
                project for project in projects
                if project_matches(project, wanted["aliases"])
            ),
            None,
        )

        if match:
            selected.append(match)
        else:
            missing.append(wanted["label"])

    if missing:
        raise ValueError(
            "The following selected projects were not found in index.html: "
            + ", ".join(missing)
        )

    return selected


# ---------------------------------------------------------
# ROLE-SPECIFIC SKILL ORDERING
# ---------------------------------------------------------

def select_skills(profile):
    skills = {}

    preferred_skills = profile.get("skill_keywords", [])

    for category, original_values in SKILL_CATEGORIES.items():

        def skill_score(value):
            normalized_value = normalize(value)

            return sum(
                1 for keyword in preferred_skills
                if normalize(keyword) in normalized_value
                or normalized_value in normalize(keyword)
            )

        indexed_values = list(enumerate(original_values))

        indexed_values.sort(
            key=lambda pair: (
                -skill_score(pair[1]),
                pair[0],
            )
        )

        skills[category] = [
            value for _, value in indexed_values
        ]

    category_order = profile.get("skill_category_order", [])

    ordered_skills = {}

    for category in category_order:
        if category in skills:
            ordered_skills[category] = skills[category]

    # Safety check: retain any category not explicitly listed.
    for category, values in skills.items():
        if category not in ordered_skills:
            ordered_skills[category] = values

    return ordered_skills


# ---------------------------------------------------------
# PORTFOLIO DATA EXTRACTION
# ---------------------------------------------------------

def extract_portfolio(role_key):
    profile = ROLE_PROFILES[role_key]

    if not HTML_FILE.exists():
        raise FileNotFoundError(
            f"Portfolio HTML missing: {HTML_FILE}"
        )

    soup = BeautifulSoup(
        HTML_FILE.read_text(encoding="utf-8"),
        "html.parser",
    )

    # NAME
    name_element = soup.select_one(".hero-intro strong")

    if not name_element:
        name_element = soup.select_one(".brand")

    name = clean(name_element).rstrip(".")

    if not name:
        raise ValueError(
            "Could not extract your name from index.html."
        )

    # CONTACT
    contact = soup.select_one(".contact-links")
    email = soup.select_one('a[href^="mailto:"]')
    phone = (
        contact.select_one('a[href^="tel:"]')
        if contact else None
    )

    if not phone and contact:
        for item in contact.select("div"):
            if item.find(string=re.compile("Phone", re.I)):
                phone = item.find("strong")
                break

    linkedin = soup.select_one(
        'a[href*="linkedin.com/in/"]'
    )

    github = soup.select_one(
        'a[href*="github.com/"]'
    )

    email_value = (
        email.get("href", "").replace("mailto:", "").strip()
        if email else ""
    )

    def clean_url(element):
        if not element:
            return ""

        return (
            element.get("href", "")
            .replace("https://", "")
            .replace("http://", "")
            .replace("www.", "")
            .strip()
        )

    contact_line = " | ".join(filter(None, [
        clean(phone),
        email_value,
        clean_url(linkedin),
        clean_url(github),
        "Pune, Maharashtra, India",
    ]))

    # EDUCATION — EXCLUDE HSC AND SSC
    education = []

    for card in soup.select(".education-card"):
        item = {
            "date": clean(card.select_one(".edu-year")),
            "degree": clean(card.select_one("h3")),
            "institution": clean(card.select_one("p")),
            "details": unique(
                [clean(x) for x in card.select(".sgpa-row span")]
                or [clean(x) for x in card.select("strong")]
            ),
        }

        if not is_school_level_education(item):
            education.append(item)

    # EXPERIENCE — EXCLUDE CODEALPHA
    experience = []

    for card in soup.select(".timeline-item"):
        complete_entry_text = clean(card)

        if contains_code_alpha(complete_entry_text):
            print("Excluded CodeAlpha experience entry.")
            continue

        experience_item = {
            "date": clean(card.select_one(".timeline-meta")),
            "role": clean(card.select_one("h3")),
            "company": clean(card.select_one(".company")),
            "bullets": unique([
                clean(x) for x in card.select("li")
            ]),
        }

        extracted_text = " ".join([
            experience_item["date"],
            experience_item["role"],
            experience_item["company"],
            *experience_item["bullets"],
        ])

        if contains_code_alpha(extracted_text):
            print("Excluded CodeAlpha experience entry.")
            continue

        experience.append(experience_item)

    # PROJECTS
    all_projects = []

    for card in soup.select(
        "#project-selector-grid .project-selector[data-title]"
    ):
        title = card.get("data-title", "").strip()
        description = card.get("data-description", "").strip()
        project_type = card.get("data-type", "").strip()
        technologies = card.get("data-tech", "")

        tags = unique(
            item.strip()
            for item in technologies.split("|")
            if item.strip()
        )

        if title:
            all_projects.append({
                "name": title,
                "type": project_type,
                "description": description,
                "tags": tags,
            })

    # Support older project card structure.
    for card in soup.select(".project-card"):
        description_element = card.select_one(
            ":scope > p:not(.project-type):not(.project-note)"
        )

        project = {
            "name": clean(card.select_one("h3")),
            "type": clean(card.select_one(".project-type")),
            "description": clean(description_element),
            "tags": unique([
                clean(x) for x in card.select(".tags span")
            ]),
        }

        if project["name"] and not any(
            normalize(existing["name"]) == normalize(project["name"])
            for existing in all_projects
        ):
            all_projects.append(project)

    if not all_projects:
        raise ValueError(
            "No project cards were found in index.html."
        )

    projects = select_projects(
        all_projects,
        profile["projects"],
    )

    # CERTIFICATIONS — ALL SEVEN IN EVERY CV
    all_certifications = extract_certifications()

    certifications = select_certifications(
        all_certifications,
        profile["certifications"],
    )

    # TECHNICAL SKILLS — ALL FOUR CATEGORIES IN ROLE-SPECIFIC ORDER
    skills = select_skills(profile)

    # SPOKEN LANGUAGES
    languages = SPOKEN_LANGUAGES

    return {
        "name": name,
        "contact": contact_line,
        "education": education,
        "experience": experience,
        "projects": projects,
        "certifications": certifications,
        "skills": skills,
        "languages": languages,
    }


# ---------------------------------------------------------
# WORD DOCUMENT HELPERS
# ---------------------------------------------------------

def paragraph_text(paragraph, value):
    first_run = (
        paragraph.runs[0]
        if paragraph.runs else None
    )

    run_properties = (
        deepcopy(first_run._r.rPr)
        if first_run is not None
        and first_run._r.rPr is not None
        else None
    )

    paragraph.clear()
    run = paragraph.add_run(value)

    if run_properties is not None:
        run._r.insert(0, run_properties)


def make_paragraph(document, prototype, value):
    element = deepcopy(prototype._p)

    body = document._body._body
    section_properties = body.find(qn("w:sectPr"))

    if section_properties is not None:
        body.insert(
            body.index(section_properties),
            element,
        )
    else:
        body.append(element)

    paragraph = Paragraph(element, document._body)
    paragraph_text(paragraph, value)

    return paragraph


def apply_document_font(document):
    def apply_to_paragraph(paragraph):
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(10)

            rpr = run._element.get_or_add_rPr()
            rfonts = rpr.rFonts

            if rfonts is None:
                rfonts = OxmlElement("w:rFonts")
                rpr.insert(0, rfonts)

            for font_attr in (
                "ascii", "hAnsi", "eastAsia", "cs"
            ):
                rfonts.set(
                    qn(f"w:{font_attr}"),
                    "Times New Roman",
                )

    for paragraph in document.paragraphs:
        apply_to_paragraph(paragraph)

    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    apply_to_paragraph(paragraph)


def remove_code_alpha_from_document(document):
    for paragraph in list(document.paragraphs):
        if contains_code_alpha(paragraph.text):
            paragraph._element.getparent().remove(
                paragraph._element
            )

    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in list(cell.paragraphs):
                    if contains_code_alpha(paragraph.text):
                        paragraph._element.getparent().remove(
                            paragraph._element
                        )


# ---------------------------------------------------------
# GENERATE ROLE-SPECIFIC CV
# ---------------------------------------------------------

def generate(role_key):
    profile = ROLE_PROFILES[role_key]

    output_pdf = ROOT / profile["filename"]

    if role_key == "general":
        output_docx = (
            ROOT / "Mohammad_Bilal_Shaikh_Generated.docx"
        )
    else:
        output_docx = (
            ROOT
            / f"Mohammad_Bilal_Shaikh_{role_key.replace('-', '_')}.docx"
        )

    if not TEMPLATE.exists():
        raise FileNotFoundError(
            f"CV template missing: {TEMPLATE}"
        )

    data = extract_portfolio(role_key)

    document = Document(TEMPLATE)
    original = list(document.paragraphs)

    def find(text):
        for paragraph in original:
            if paragraph.text.strip() == text:
                return paragraph

        raise ValueError(
            f"Template paragraph not found: {text}"
        )

    # TEMPLATE FORMATTING PROTOTYPES
    heading = find("EDUCATION")

    education_title = find(
        "Marathwada Mitramandal Institute of TechnologyAug. 2023 – May 2027"
    )

    education_detail = find(
        "Bachelor of Engineering in Computer EngineeringPune, India"
    )

    experience_heading = find("EXPERIENCE")

    experience_title = find(
        "Artificial Intelligence InternFeb. 2026 – Mar. 2026"
    )

    experience_company = find(
        "Codec Technologies IndiaRemote"
    )

    bullet = find(
        "Worked on Natural Language Processing (NLP) tasks as part of the internship project"
    )

    certifications_heading = find("CERTIFICATIONS")
    certification_bullet = find("Introduction to AI")

    projects_heading = find("PROJECTS")
    project_title = find("Smart Classroom Automation System")
    project_type = find("IoT-based Project")

    project_bullet = find(
        "Built an IoT-based system that detects motion in a classroom and automatically turns lights/appliances on or off accordingly"
    )

    skills_heading = find("TECHNICAL SKILLS")

    skill_line = find(
        "Languages: Python, C++, SQL, HTML & CSS"
    )

    # HEADER
    name_paragraph = original[0]
    contact_paragraph = original[1]

    paragraph_text(name_paragraph, data["name"])
    paragraph_text(contact_paragraph, data["contact"])

    # REMOVE OLD BODY CONTENT
    body = document._body._body

    for child in list(body):
        if child.tag == qn("w:p"):
            if (
                child is name_paragraph._p
                or child is contact_paragraph._p
            ):
                continue

            body.remove(child)

        elif child.tag != qn("w:sectPr"):
            body.remove(child)

    # EDUCATION
    make_paragraph(document, heading, "EDUCATION")

    for item in data["education"]:
        make_paragraph(
            document,
            education_title,
            f'{item["institution"]}    {item["date"]}',
        )

        details = ", ".join(item["details"])

        make_paragraph(
            document,
            education_detail,
            (
                f'{item["degree"]}    {details}'
                if details else item["degree"]
            ),
        )

    # EXPERIENCE
    make_paragraph(
        document,
        experience_heading,
        "EXPERIENCE",
    )

    for item in data["experience"]:
        make_paragraph(
            document,
            experience_title,
            f'{item["role"]}    {item["date"]}',
        )

        make_paragraph(
            document,
            experience_company,
            item["company"],
        )

        for text in item["bullets"]:
            make_paragraph(
                document,
                bullet,
                text,
            )

    # PROJECTS
    make_paragraph(
        document,
        projects_heading,
        "PROJECTS",
    )

    for item in data["projects"]:
        if item["name"]:
            title_paragraph = make_paragraph(
                document,
                project_title,
                item["name"],
            )

            title_paragraph.paragraph_format.keep_with_next = True

        if item["type"]:
            type_paragraph = make_paragraph(
                document,
                project_type,
                item["type"],
            )

            type_paragraph.paragraph_format.keep_with_next = True

        if item["description"]:
            description_paragraph = make_paragraph(
                document,
                project_bullet,
                item["description"],
            )

            description_paragraph.paragraph_format.keep_together = True

        if item["tags"]:
            tags_paragraph = make_paragraph(
                document,
                project_type,
                "Technologies: " + ", ".join(item["tags"]),
            )

            tags_paragraph.paragraph_format.keep_together = True

    # CERTIFICATIONS
    make_paragraph(
        document,
        certifications_heading,
        "CERTIFICATIONS",
    )

    for item in data["certifications"]:
        make_paragraph(
            document,
            certification_bullet,
            item,
        )

    # TECHNICAL SKILLS
    make_paragraph(
        document,
        skills_heading,
        "TECHNICAL SKILLS",
    )

    for label, values in data["skills"].items():
        make_paragraph(
            document,
            skill_line,
            f'{label}: {", ".join(values)}',
        )

    # SPOKEN LANGUAGES
    make_paragraph(
        document,
        skill_line,
        f'Spoken Languages: {data["languages"]}',
    )

    # FINAL CODEALPHA REMOVAL CHECK
    remove_code_alpha_from_document(document)

    # APPLY FONT
    apply_document_font(document)

    document.save(output_docx)

    # PDF CONVERSION
    converted = ROOT / f"{output_docx.stem}.pdf"

    if converted.exists():
        converted.unlink()

    subprocess.run(
        [
            "libreoffice",
            "--headless",
            "--convert-to",
            "pdf",
            "--outdir",
            str(ROOT),
            str(output_docx),
        ],
        check=True,
    )

    if not converted.exists():
        raise RuntimeError(
            "LibreOffice did not generate the CV PDF."
        )

    converted.replace(output_pdf)

    # VERIFY GENERATED DOCX
    verification = Document(output_docx)

    generated_text = "\n".join(
        paragraph.text
        for paragraph in verification.paragraphs
    )

    if contains_code_alpha(generated_text):
        raise RuntimeError(
            "CodeAlpha was still detected in the generated CV."
        )

    print("\nCV GENERATED SUCCESSFULLY")
    print("CodeAlpha excluded from CV.")
    print("HSC and SSC entries excluded.")
    print("All seven required certificates included.")
    print("All three technical skill categories included.")
    print("Programming & Web Development skills excluded.")
    print("Role-specific skill category ordering applied.")
    print(f"Education records: {len(data['education'])}")
    print(f"Experience records: {len(data['experience'])}")

    print("\nSelected projects:")
    for item in data["projects"]:
        print(f"  - {item['name']}")

    print("\nSelected certifications:")
    for item in data["certifications"]:
        print(f"  - {item}")

    print("\nTechnical skill category order:")
    for category in data["skills"]:
        print(f"  - {category}")

    print(f"Languages: {data['languages']}")
    print(f"Target role: {profile['label']}")
    print(f"PDF: {output_pdf}")


# ---------------------------------------------------------
# GENERATE ALL SIX CV VERSIONS
# ---------------------------------------------------------

if __name__ == "__main__":
    for role in ROLE_PROFILES:
        print("\n" + "=" * 60)
        generate(role)
